#!/usr/bin/env python3
"""Mermaid -> native Figma Design diagram (frames, text styles, vector arrows).

Usage
-----
  python3 mermaid2figma.py flow.mmd \
      --file-key <FILE_KEY> --session <USE_FIGMA_SESSION_ID> \
      --section <NODE_ID> [--name "FLOW 1 — Login"] [--x 5400 --y 130] \
      [--dir LR|TB] [--style style.json] [--dry-run] [--replace] [--screenshot]

Notes
-----
* `--session` is the id the Figma desktop bridge gave you (the MCP `use_figma`
  tool needs it). `--section` is the frame/section that will host the diagram.
* The diagram is a board frame + one frame per node + vector edges/arrowheads.
  Everything uses the file's own text styles, so it stays on-DS.
* Re-running with `--replace` deletes the previous board of the same name first.
"""

import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import figma_bridge  # noqa: E402
import mermaid_parse  # noqa: E402
import render  # noqa: E402

MAX_CODE = 44000        # stay under the MCP payload cap (50k)
EDGES_PER_CALL = 18


def load_style(path):
    if not path:
        return {}
    cfg = json.load(open(path))
    merged = json.loads(json.dumps(render.DEFAULTS))
    for key in ("styles", "colors"):
        merged[key].update(cfg.get(key, {}))
    for key in ("nodeW", "nodeH", "decisionW", "decisionH", "gapX", "gapY", "padX", "padY"):
        if key in cfg:
            merged[key] = cfg[key]
    return merged


CLEAR_JS = r"""
async function go() {
  const host = await figma.getNodeByIdAsync(%s);
  const doomed = host.children.filter(function (c) { return c.name === %s; });
  for (const c of doomed) c.remove();
  return { removed: doomed.length };
}
"""

VERIFY_JS = r"""
async function go() {
  const board = await figma.getNodeByIdAsync(%s);
  if (!board) return { error: 'board missing' };
  let nodes = 0, edges = 0, arrows = 0, overflow = 0;
  for (const c of board.children) {
    if (c.name.indexOf('N:') === 0) {
      nodes++;
      const bb = c.absoluteBoundingBox;
      for (const t of c.findAll(function (x) { return x.type === 'TEXT'; })) {
        const tb = t.absoluteBoundingBox;
        if (tb.x + tb.width > bb.x + bb.width + 1) overflow++;
      }
    } else if (c.name === 'edge') edges++;
    else if (c.name === 'arrow') arrows++;
  }
  return { nodes: nodes, edges: edges, arrows: arrows, textOverflow: overflow,
           w: Math.round(board.width), h: Math.round(board.height) };
}
"""


def run(args):
    graph = mermaid_parse.parse(open(args.input).read())
    if args.dir:
        graph["direction"] = args.dir
    if not graph["nodes"]:
        raise SystemExit("No nodes parsed - check the Mermaid file.")
    cfg = load_style(args.style)
    lyt = render.layout(graph, cfg)

    name = args.name or os.path.splitext(os.path.basename(args.input))[0]
    x = args.x if args.x is not None else 0
    y = args.y if args.y is not None else 0

    if args.dry_run:
        print(json.dumps({
            "diagram": graph["diagram"], "direction": graph["direction"],
            "nodes": len(graph["nodes"]), "edges": len(graph["edges"]),
            "groups": len(graph["groups"]), "backEdges": len(lyt["back"]),
            "size": {k: round(v) for k, v in lyt["size"].items()},
            "warnings": graph["warnings"],
            "firstNodes": [n["id"] + "=" + n["label"] for n in graph["nodes"][:6]],
        }, indent=2, ensure_ascii=False))
        if args.out_js:
            payload = render.build_payload(graph, lyt, name, x, y)
            open(args.out_js, "w").write(render.build_js(payload))
            print("wrote " + args.out_js)
        return 0

    if not (args.file_key and args.session and args.section):
        raise SystemExit("--file-key, --session and --section are required")

    # auto position: to the right of existing content
    if args.x is None or args.y is None:
        ok, txt = figma_bridge.use_figma(args.session, args.file_key, r"""
async function go() {
  const host = await figma.getNodeByIdAsync('%s');
  if (!host) return { error: 'section missing' };
  let mx = 0, my = 1e9;
  for (const c of host.children) { mx = Math.max(mx, c.x + c.width); my = Math.min(my, c.y); }
  return { x: mx + 80, y: (my === 1e9 ? 0 : my) };
}
""" % args.section, "probe host")
        try:
            probe = json.loads(txt)
        except Exception:
            raise SystemExit("could not probe host section: " + txt[:300])
        x = args.x if args.x is not None else probe.get("x", 0)
        y = args.y if args.y is not None else probe.get("y", 0)

    if args.replace:
        ok, txt = figma_bridge.use_figma(args.session, args.file_key,
                                         CLEAR_JS % (json.dumps(args.section), json.dumps(name)),
                                         "clear previous board")
        print("cleared: " + txt[:120])

    payload = render.build_payload(graph, lyt, name, x, y)
    payload["sectionId"] = args.section
    js = render.build_js(payload)
    if len(js) > MAX_CODE:
        # trim edges out of the first call, they are drawn in chunks below
        payload_nodes = dict(payload)
        payload_nodes["edges"] = []
        js = render.build_js(payload_nodes)
    ok, txt = figma_bridge.use_figma(args.session, args.file_key, js, "build " + name)
    if not ok:
        raise SystemExit("build failed: " + txt[:600])
    try:
        res = json.loads(txt)
    except Exception:
        raise SystemExit("unexpected build output: " + txt[:600])
    if isinstance(res, dict) and res.get("error"):
        raise SystemExit("build error: " + str(res.get("error")) + " | " + str(res.get("stack"))[:200])
    board_id = res.get("boardId")
    if not board_id:
        raise SystemExit("no boardId returned: " + txt[:600])
    print("board " + board_id + " (" + str(res.get("nodes")) + " nodes)")
    for msg in (res.get("log") or [])[:6]:
        print("  ! " + msg)

    edges = payload["edges"]
    if edges:
        for i in range(0, len(edges), EDGES_PER_CALL):
            chunk = edges[i:i + EDGES_PER_CALL]
            js = render.build_js({"boardId": board_id, "colors": payload["colors"],
                                  "styles": payload["styles"], "edges": chunk,
                                  "nodes": payload["nodes"], "size": payload["size"]},
                                 chunk_edges=chunk, edges_only=True)
            ok, txt = figma_bridge.use_figma(args.session, args.file_key, js, "edges %d" % i)
            if not ok or '"error"' in txt:
                raise SystemExit("edge chunk failed: " + txt[:400])
        print("edges drawn: " + str(len(edges)))

    ok, txt = figma_bridge.use_figma(args.session, args.file_key,
                                     VERIFY_JS % json.dumps(board_id), "verify")
    print("verify: " + txt[:400])
    if args.screenshot:
        url = figma_bridge.screenshot(args.session, args.file_key, board_id, args.screenshot)
        print("screenshot: " + (url or "n/a"))
    if graph["warnings"]:
        print("warnings: " + ", ".join(graph["warnings"]))
    return 0


def main():
    p = argparse.ArgumentParser(description="Mermaid -> native Figma Design diagram")
    p.add_argument("input", help="path to .mmd / .mermaid file")
    p.add_argument("--file-key")
    p.add_argument("--session", help="use_figma session id")
    p.add_argument("--section", help="host frame/section node id")
    p.add_argument("--name", help="board frame name / heading")
    p.add_argument("--x", type=float)
    p.add_argument("--y", type=float)
    p.add_argument("--dir", choices=["LR", "RL", "TB", "TD", "BT"])
    p.add_argument("--style", help="style json override")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--out-js", help="write the generated JS (for review)")
    p.add_argument("--replace", action="store_true", help="delete same-named board first")
    p.add_argument("--screenshot", type=float, metavar="SCALE")
    args = p.parse_args()
    sys.exit(run(args))


if __name__ == "__main__":
    main()
