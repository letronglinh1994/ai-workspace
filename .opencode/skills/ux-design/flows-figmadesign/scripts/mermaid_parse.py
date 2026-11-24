"""Mermaid (subset) -> graph JSON for the flows-figmadesign renderer.

Supported
---------
flowchart / graph : LR, RL, TB/TD, BT
stateDiagram-v2   : A --> B : event  (rendered like a flowchart)
shapes            : A[rect]  A(round)  A([stadium])  A[[subroutine]]
                    A[(cylinder)]  A{decision}  A((circle))
label convention  : A["PK / 01|Sign in"]  -> small code line + title line
edges             : -->  ---  -.->  ==>  --x  --o   (+ |label| or -- label -->)
fan-out           : A & B --> C
subgraph          : subgraph X [Title] ... end   (rendered as a labeled group)

Ignored (with a warning): classDef, class, linkStyle, style, click, direction,
init/config blocks, and any other Mermaid feature. A diagram that leans on those
should be simplified first - see references/flowchart.md.
"""

import json
import re

SHAPES = [
    ("([", "])", "stadium"),
    ("[[", "]]", "subroutine"),
    ("[(", ")]", "cylinder"),
    ("((", "))", "circle"),
    ("{{", "}}", "hexagon"),
    ("[", "]", "rect"),
    ("(", ")", "round"),
    ("{", "}", "decision"),
]

EDGE_RE = re.compile(r"(<?-{2,3}>?|<-{2,3}>?|-\.-+>?|={2,}>?)(?:\|([^|]*)\|)?")


def _split_code(label):
    """'PK / 01|Sign in' -> ('PK / 01', 'Sign in')."""
    if "|" in label:
        code, name = label.split("|", 1)
        return code.strip(), name.strip()
    return "", label.strip()


def _match_shape(body):
    for open_tok, close_tok, shape in SHAPES:
        if body.startswith(open_tok) and body.endswith(close_tok):
            return shape, body[len(open_tok):len(body) - len(close_tok)]
    return None, None


def _parse_node_token(tok, nodes, order):
    """tok like 'A', 'A[Label]' -> (id, shape or None, label or None)."""
    tok = tok.strip()
    m = re.match(r"^([A-Za-z0-9_\-\.]+)\s*(.*)$", tok, re.S)
    if not m:
        return None, None, None
    nid, body = m.group(1), m.group(2).strip()
    if not body:
        return nid, None, None
    shape, label = _match_shape(body)
    if shape is None:
        return nid, None, None
    label = label.strip()
    if (label.startswith('"') and label.endswith('"')) or (label.startswith("'") and label.endswith("'")):
        label = label[1:-1]
    label = label.replace("<br/>", "\n").replace("<br>", "\n")
    if nid not in nodes:
        code, name = _split_code(label)
        nodes[nid] = {"id": nid, "shape": shape, "label": name, "code": code, "order": len(order)}
        order.append(nid)
    else:
        code, name = _split_code(label)
        nodes[nid].update({"shape": shape, "label": name, "code": code})
    return nid, shape, label


def parse(text):
    lines = [l.rstrip() for l in text.splitlines()]
    direction = "LR"
    diagram = "flowchart"
    nodes, order, edges, groups, warnings = {}, [], [], [], []
    group_stack = []

    for raw in lines:
        line = raw.strip()
        if not line or line.startswith("%%"):
            continue
        if re.match(r"^(flowchart|graph)\b", line):
            parts = line.split()
            if len(parts) > 1 and parts[1].upper() in ("LR", "RL", "TB", "TD", "BT"):
                direction = parts[1].upper()
            continue
        if re.match(r"^stateDiagram(-v2)?\b", line):
            diagram = "state"
            continue
        if line.startswith("subgraph"):
            m = re.match(r"subgraph\s+([A-Za-z0-9_\-]+)\s*(?:\[(.*)\])?", line)
            gid = m.group(1) if m else "g%d" % len(groups)
            title = (m.group(2) if m and m.group(2) else gid).strip().strip('"')
            groups.append({"id": gid, "title": title, "members": []})
            group_stack.append(gid)
            continue
        if line == "end" and group_stack:
            group_stack.pop()
            continue
        if re.match(r"^(classDef|class|style|linkStyle|click|direction|accTitle|accDescr|init|config)\b", line):
            warnings.append("ignored directive: " + line.split()[0])
            continue

        # state diagram transition:  A --> B : label
        if diagram == "state" and ":" in line and re.search(r"-{2,}>", line):
            left, label = line.split(":", 1)
            line = left.strip() + "|" + label.strip() + "|"

        # split chain: A[..] --> B[..] --> C
        pos = 0
        prev = None
        pending_label = None
        pending_style = None
        while pos < len(line):
            m = EDGE_RE.search(line, pos)
            if not m:
                tok = line[pos:]
                if tok.strip():
                    nid, _, _ = _parse_node_token(tok, nodes, order)
                    if nid:
                        if prev and prev != nid:
                            edges.append({"src": prev, "dst": nid, "label": pending_label or "",
                                          "style": pending_style or "solid"})
                        prev = nid
                break
            before = line[pos:m.start()].strip()
            op, lbl = m.group(1), m.group(2)
            # 'A & B --> C' fan-out
            srcs = []
            if before:
                for part in before.split("&"):
                    nid, _, _ = _parse_node_token(part, nodes, order)
                    if nid:
                        srcs.append(nid)
            style = "dashed" if "." in (op or "") else ("bold" if "=" in (op or "") else "solid")
            pos = m.end()
            nm = EDGE_RE.search(line, pos)
            nxt_end = nm.start() if nm else len(line)
            nxt = line[pos:nxt_end].strip()
            dst_id, _, _ = _parse_node_token(nxt, nodes, order)
            if dst_id:
                for s in (srcs or ([prev] if prev else [])):
                    edges.append({"src": s, "dst": dst_id, "label": lbl or "", "style": style})
                prev = dst_id
                pending_label = lbl
                pending_style = style
            else:
                pending_label = lbl or ""
                pending_style = style
            if nxt_end >= len(line):
                break
            pos = nxt_end

    for g in groups:
        g["members"] = [nid for nid in order if nodes[nid].get("group") == g["id"]]

    # implicit nodes referenced only by edges
    for e in edges:
        for k in ("src", "dst"):
            if e[k] not in nodes:
                nodes[e[k]] = {"id": e[k], "shape": "rect", "label": e[k], "code": "", "order": len(order)}
                order.append(e[k])

    return {
        "diagram": diagram,
        "direction": direction,
        "nodes": [nodes[n] for n in order],
        "edges": edges,
        "groups": groups,
        "warnings": sorted(set(warnings)),
    }


def ranks(graph):
    """Longest-path layering; returns {node_id: rank}."""
    ids = [n["id"] for n in graph["nodes"]]
    succ = {i: [] for i in ids}
    indeg = {i: 0 for i in ids}
    for e in graph["edges"]:
        if e["src"] == e["dst"]:
            continue
        succ[e["src"]].append(e["dst"])
        indeg[e["dst"]] = indeg.get(e["dst"], 0) + 1
    rank = {i: 0 for i in ids}
    roots = [i for i in ids if indeg[i] == 0] or ids[:1]
    queue = list(roots)
    guard = 0
    while queue and guard < 10000:
        guard += 1
        cur = queue.pop(0)
        for nxt in succ[cur]:
            if rank[nxt] < rank[cur] + 1:
                rank[nxt] = rank[cur] + 1
                queue.append(nxt)
    return rank


if __name__ == "__main__":
    import sys
    print(json.dumps(parse(open(sys.argv[1]).read()), indent=2, ensure_ascii=False))
