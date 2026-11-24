"""Graph JSON -> native Figma Design nodes (no FigJam involved).

Rendering model
---------------
* container frame  : one frame per diagram, auto-layout independent (absolute),
                     named `--name`, placed at (--x, --y) inside --section
* node             : auto-layout frame (VERTICAL, FIXED) with 1-2 text layers
                     - small `code` line (Label Bold) + title (Label Medium)
* decision         : same frame, rounded 42px, amber tint, "◆ " prefix
* group (subgraph) : dashed frame behind its members + title text
* edge             : vector polyline + vector arrowhead, optional label text
* routing          : forward edges elbow at mid-gap, same-rank edges swing
                     right, back edges run in lanes under the diagram
* text styles      : taken from the file by name (Hero New workaround: set
                     characters first, apply textStyleId last)
"""

import json

DEFAULTS = {
    "nodeW": 240,
    "nodeH": 56,
    "decisionW": 200,
    "decisionH": 84,
    "gapX": 88,
    "gapY": 40,
    "padX": 40,
    "padY": 96,
    "fontMaxChars": 30,
    "styles": {
        "code": "Label/Label Bold 2",
        "title": "Label/Label Medium 2",
        "edge": "Label/Label Medium 2",
        "group": "Label/Label Bold 2",
        "heading": "Title text/Title 3 - Bold 18px",
    },
    "colors": {
        "ink": "#111111",
        "muted": "#667085",
        "accent": "#003A8C",
        "card": "#FFFFFF",
        "border": "#D5D7DB",
        "edge": "#8CA0B3",
        "board": "#F8FAFC",
        "boardBorder": "#E4E7EC",
        "decisionBg": "#FFF8E6",
        "decisionBorder": "#FFD591",
        "decisionText": "#8A5A00",
        "groupBorder": "#98A2B3",
    },
}


def _w(node, cfg):
    chars = max(len(node.get("label", "")), len(node.get("code", "")))
    if node.get("shape") == "decision":
        return max(cfg["decisionW"], min(320, 40 + 6.4 * chars))
    return max(160, min(cfg["nodeW"] + 80, 40 + 7.2 * chars))


def _h(node, cfg):
    return cfg["decisionH"] if node.get("shape") == "decision" else cfg["nodeH"]


def layout(graph, cfg=None):
    """Return {positions, ranks, size, back_lanes} in container-local coords."""
    cfg = dict(DEFAULTS, **(cfg or {}))
    rank = {}
    order = [n["id"] for n in graph["nodes"]]
    by_id = {n["id"]: n for n in graph["nodes"]}
    succ = {i: [] for i in order}
    indeg = {i: 0 for i in order}
    for e in graph["edges"]:
        if e["src"] == e["dst"]:
            continue
        succ[e["src"]].append(e["dst"])
        indeg[e["dst"]] = indeg.get(e["dst"], 0) + 1
    # cycle-safe longest-path layering:
    # 1) iterative DFS marks back edges, 2) relax the remaining DAG until stable.
    color = {i: 0 for i in order}
    backE = set()
    for root in order:
        if color[root]:
            continue
        stack = [(root, 0)]
        color[root] = 1
        while stack:
            u, i = stack[-1]
            if i < len(succ[u]):
                stack[-1] = (u, i + 1)
                v = succ[u][i]
                if v == u:
                    continue
                if color[v] == 1:
                    backE.add((u, v))
                elif color[v] == 0:
                    color[v] = 1
                    stack.append((v, 0))
            else:
                color[u] = 2
                stack.pop()
    rank = {i: 0 for i in order}
    fwd = [(u, v) for u in order for v in succ[u] if u != v and (u, v) not in backE]
    for _ in range(len(order) + 2):
        changed = False
        for u, v in fwd:
            if rank[v] < rank[u] + 1:
                rank[v] = rank[u] + 1
                changed = True
        if not changed:
            break

    # widen column gaps so edge labels fit between nodes instead of landing on them
    lbl_w = max([len(e.get("label", "") or "") * 6.4 for e in graph["edges"]] or [0])
    if lbl_w:
        cfg["gapX"] = max(cfg["gapX"], lbl_w + 26)
        cfg["gapY"] = max(cfg["gapY"], 48)

    lr = graph["direction"] in ("LR", "RL")
    cols = {}
    for nid in order:
        cols.setdefault(rank[nid], []).append(nid)

    # barycentre ordering: keep children next to their parents to cut crossings
    preds = {i: [] for i in order}
    for u, v in fwd:
        preds[v].append(u)
    idx = {}
    for r in sorted(cols):
        for k, m in enumerate(cols[r]):
            idx[m] = k
    for _ in range(2):
        for r in sorted(cols):
            if r == min(cols):
                continue
            def key(m, _r=r):
                ps = [idx[p] for p in preds[m] if rank.get(p, 0) < _r]
                return (sum(ps) / len(ps)) if ps else idx[m]
            cols[r] = sorted(cols[r], key=key)
            for k, m in enumerate(cols[r]):
                idx[m] = k

    pos, size = {}, {"w": 0, "h": 0}
    if lr:
        x = cfg["padX"]
        col_h = {}
        for r in sorted(cols):
            members = cols[r]
            width = max(_w(by_id[m], cfg) for m in members)
            height = sum(_h(by_id[m], cfg) for m in members) + cfg["gapY"] * (len(members) - 1)
            col_h[r] = (x, width, height, members)
            x += width + cfg["gapX"]
        total_h = max(v[2] for v in col_h.values())
        for r, (cx, width, height, members) in col_h.items():
            y = cfg["padY"] + (total_h - height) / 2
            for m in members:
                w, h = _w(by_id[m], cfg), _h(by_id[m], cfg)
                pos[m] = {"x": cx + (width - w) / 2, "y": y, "w": w, "h": h, "rank": r}
                y += h + cfg["gapY"]
        size["w"] = x - cfg["gapX"] + cfg["padX"]
        size["h"] = total_h + cfg["padY"] * 2
    else:
        y = cfg["padY"]
        row_w = {}
        for r in sorted(cols):
            members = cols[r]
            height = max(_h(by_id[m], cfg) for m in members)
            width = sum(_w(by_id[m], cfg) for m in members) + cfg["gapX"] * (len(members) - 1)
            row_w[r] = (y, width, height, members)
            y += height + cfg["gapY"]
        total_w = max(v[1] for v in row_w.values())
        for r, (cy, width, height, members) in row_w.items():
            x = cfg["padX"] + (total_w - width) / 2
            for m in members:
                w, h = _w(by_id[m], cfg), _h(by_id[m], cfg)
                pos[m] = {"x": x, "y": cy + (height - h) / 2, "w": w, "h": h, "rank": r}
                x += w + cfg["gapX"]
        size["w"] = total_w + cfg["padX"] * 2
        size["h"] = y - cfg["gapY"] + cfg["padY"]

    back = [e for e in graph["edges"] if pos[e["dst"]]["rank"] <= pos[e["src"]]["rank"]]
    lanes = []
    base = size["h"] + 40
    for i, _ in enumerate(back):
        lanes.append(base + i * 28)
    if back:
        size["h"] = base + len(back) * 28 + 20
    return {"positions": pos, "size": size, "back": back, "lanes": lanes, "lr": lr, "cfg": cfg}


JS_BUILD = r"""
async function go() {
  const DATA = __DATA__;
  const LOG = [];
  const host = await figma.getNodeByIdAsync(DATA.sectionId);
  if (!host) return { error: 'section not found: ' + DATA.sectionId };

  await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
  const TS = {}, TM = {};
  for (const s of await figma.getLocalTextStylesAsync()) { TS[s.name] = s.id; TM[s.name] = { size: s.fontSize, lh: s.lineHeight }; }
  const hx = h => { const n = parseInt(h.replace('#', ''), 16); return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }; };
  const paint = h => [{ type: 'SOLID', color: (typeof h === 'string' ? hx(h) : h) }];
  const C = DATA.colors, S = DATA.styles;

  function T(parent, chars, style, color, o) {
    o = o || {};
    const t = figma.createText();
    parent.appendChild(t);
    t.fontName = { family: 'Inter', style: 'Bold' };
    const m = TM[style];
    if (m && typeof m.size === 'number') {
      t.fontSize = m.size;
      if (m.lh && m.lh.unit === 'PERCENT') t.lineHeight = { unit: 'PERCENT', value: m.lh.value };
    }
    t.characters = chars;
    t.textAlignHorizontal = o.align || 'LEFT';
    if (o.w) { t.textAutoResize = 'HEIGHT'; t.resize(o.w, t.height); }
    else t.textAutoResize = 'WIDTH_AND_HEIGHT';
    t.fills = paint(color || C.ink);
    if (TS[style]) t.textStyleId = TS[style];
    else LOG.push('missing text style ' + style);
    return t;
  }
  function F(parent, name, w, h, fill, stroke, r) {
    const f = figma.createFrame();
    parent.appendChild(f);
    f.name = name;
    f.resize(w, h);
    f.fills = fill ? paint(fill) : [];
    f.strokes = stroke ? paint(stroke) : [];
    if (stroke) { f.strokeWeight = 1; f.strokeAlign = 'INSIDE'; }
    f.cornerRadius = r || 0;
    return f;
  }
  function polyline(parent, pts) {
    let minX = 1e9, minY = 1e9;
    for (const p of pts) { minX = Math.min(minX, p[0]); minY = Math.min(minY, p[1]); }
    let d = 'M ' + (pts[0][0] - minX) + ' ' + (pts[0][1] - minY);
    for (let i = 1; i < pts.length; i++) d += ' L ' + (pts[i][0] - minX) + ' ' + (pts[i][1] - minY);
    const v = figma.createVector();
    parent.appendChild(v);
    v.vectorPaths = [{ windingRule: 'NONE', data: d }];
    v.fills = [];
    v.strokes = paint(C.edge);
    v.strokeWeight = 1.5;
    v.name = 'edge';
    v.x = minX; v.y = minY;
    return v;
  }
  const ROT = { R: 180, B: 270, L: 0, T: 90 };
  function head(parent, pt, side) {
    const v = figma.createVector();
    parent.appendChild(v);
    v.vectorPaths = [{ windingRule: 'NONZERO', data: 'M 0 0 L 11 5.5 L 0 11 Z' }];
    v.fills = paint(C.edge);
    v.strokes = [];
    v.name = 'arrow';
    const r = ROT[side] === undefined ? 0 : ROT[side];
    v.rotation = r;
    const rad = r * Math.PI / 180;
    v.x = pt[0] - (5.5 + 5.5 * Math.cos(rad));
    v.y = pt[1] - (5.5 + 5.5 * Math.sin(rad));
    return v;
  }

  let board;
  if (DATA.boardId) {
    board = await figma.getNodeByIdAsync(DATA.boardId);
  } else {
    board = F(host, DATA.name, DATA.size.w, DATA.size.h, C.board, C.boardBorder, 16);
    board.x = DATA.x; board.y = DATA.y;
    board.clipsContent = true;
    if (DATA.heading) { const t = T(board, DATA.heading, S.heading, C.accent); t.x = 24; t.y = 18; }
  }

  // groups (subgraph frames) behind nodes
  for (const g of DATA.groups) {
    const f = F(board, 'group:' + g.id, g.box.w, g.box.h, null, C.groupBorder, 12);
    f.dashes = [6, 4];
    f.x = g.box.x; f.y = g.box.y;
    f.strokes = paint(C.groupBorder);
    const t = T(f, g.title, S.group, C.muted);
    t.x = 12; t.y = 8;
  }

  // nodes (skip if already built in a previous chunk call)
  if (!DATA.boardId) {
    for (const n of DATA.nodes) {
      const p = n.box;
      const dec = n.shape === 'decision';
      const f = F(board, 'N:' + n.id, p.w, p.h, dec ? C.decisionBg : C.card, dec ? C.decisionBorder : C.border, dec ? 42 : 10);
      f.x = p.x; f.y = p.y;
      f.layoutMode = 'VERTICAL';
      f.primaryAxisAlignItems = 'CENTER';
      f.counterAxisAlignItems = dec ? 'CENTER' : 'MIN';
      f.paddingTop = 6; f.paddingBottom = 6; f.paddingLeft = 12; f.paddingRight = 12;
      if (n.code) T(f, n.code, S.code, C.accent);
      const lbl = T(f, (dec ? '◆ ' : '') + n.label, S.title, dec ? C.decisionText : C.ink, { w: p.w - 24, align: dec ? 'CENTER' : 'LEFT' });
      lbl.layoutSizingHorizontal = 'FILL';
      f.resize(p.w, p.h);
      f.layoutSizingHorizontal = 'FIXED';
      f.layoutSizingVertical = 'FIXED';
      f.resize(p.w, p.h);
    }
  }
  return { boardId: board.id, log: LOG, nodes: DATA.nodes.length };
}
"""

JS_EDGES = r"""
async function go() {
  const DATA = __DATA__;
  const board = await figma.getNodeByIdAsync(DATA.boardId);
  if (!board) return { error: 'board not found' };
  const C = DATA.colors, S = DATA.styles;
  await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
  const TS = {}, TM = {};
  for (const s of await figma.getLocalTextStylesAsync()) { TS[s.name] = s.id; TM[s.name] = { size: s.fontSize, lh: s.lineHeight }; }
  const hx = h => { const n = parseInt(h.replace('#', ''), 16); return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }; };
  const paint = h => [{ type: 'SOLID', color: (typeof h === 'string' ? hx(h) : h) }];
  function T(parent, chars, style, color) {
    const t = figma.createText();
    parent.appendChild(t);
    t.fontName = { family: 'Inter', style: 'Bold' };
    const m = TM[style];
    if (m && typeof m.size === 'number') {
      t.fontSize = m.size;
      if (m.lh && m.lh.unit === 'PERCENT') t.lineHeight = { unit: 'PERCENT', value: m.lh.value };
    }
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
    t.characters = chars;
    t.fills = paint(color || C.muted);
    if (TS[style]) t.textStyleId = TS[style];
    return t;
  }
  function polyline(pts) {
    let minX = 1e9, minY = 1e9;
    for (const p of pts) { minX = Math.min(minX, p[0]); minY = Math.min(minY, p[1]); }
    let d = 'M ' + (pts[0][0] - minX) + ' ' + (pts[0][1] - minY);
    for (let i = 1; i < pts.length; i++) d += ' L ' + (pts[i][0] - minX) + ' ' + (pts[i][1] - minY);
    const v = figma.createVector();
    board.appendChild(v);
    v.vectorPaths = [{ windingRule: 'NONE', data: d }];
    v.fills = [];
    v.strokes = paint(C.edge);
    v.strokeWeight = 1.5;
    v.name = 'edge';
    v.x = minX; v.y = minY;
    return v;
  }
  const ROT = { R: 180, B: 270, L: 0, T: 90 };
  function head(pt, side) {
    const v = figma.createVector();
    board.appendChild(v);
    v.vectorPaths = [{ windingRule: 'NONZERO', data: 'M 0 0 L 11 5.5 L 0 11 Z' }];
    v.fills = paint(C.edge);
    v.strokes = [];
    v.name = 'arrow';
    const r = ROT[side] === undefined ? 0 : ROT[side];
    v.rotation = r;
    const rad = r * Math.PI / 180;
    v.x = pt[0] - (5.5 + 5.5 * Math.cos(rad));
    v.y = pt[1] - (5.5 + 5.5 * Math.sin(rad));
    return v;
  }
  const placed = [];
  let drawn = 0;
  for (const e of DATA.edges) {
    const pts = e.pts;
    polyline(pts);
    head(pts[pts.length - 1], e.side);
    if (e.label) {
      const t = T(board, e.label, S.edge, C.muted);
      const rects = (DATA.nodes || []).map(function (n) {
        const x = n.box ? n.box.x : n.x, y = n.box ? n.box.y : n.y;
        const w = n.box ? n.box.w : n.w, h = n.box ? n.box.h : n.h;
        return [x, y, x + w, y + h];
      });
      const fits = function (x, y, w, h) {
        if (x < 6 || y < 46) return false;
        for (let i = 0; i < rects.length; i++) {
          const r = rects[i];
          if (x < r[2] && x + w > r[0] && y < r[3] && y + h > r[1]) return false;
        }
        for (let i = 0; i < placed.length; i++) {
          const r = placed[i];
          if (x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1]) return false;
        }
        return true;
      };
      const cand = [];
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i], q = pts[i - 1];
        const len = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
        if (len < 28) continue;
        const horiz = Math.abs(p[1] - q[1]) < Math.abs(p[0] - q[0]);
        const x = horiz ? (p[0] + q[0]) / 2 - t.width / 2 : p[0] + 7;
        const y = horiz ? p[1] - t.height - 3 : (p[1] + q[1]) / 2 - t.height / 2;
        cand.push({ i: i, len: len, x: x, y: y, ok: fits(x - 4, y - 1, t.width + 8, t.height + 2) });
      }
      cand.sort(function (a, b) { return (b.ok - a.ok) || (b.len - a.len); });
      let pick = cand.length && cand[0].ok ? cand[0] : null;
      if (!pick) {
        const sr = (DATA.nodes || []).filter(function (n) { return n.id === e.s; })[0];
        const dr = (DATA.nodes || []).filter(function (n) { return n.id === e.d; })[0];
        const lads = [];
        if (sr && sr.box) lads.push([sr.box.x + sr.box.w + 8, sr.box.y - t.height - 6], [sr.box.x, sr.box.y - t.height - 8]);
        if (dr && dr.box) lads.push([dr.box.x, dr.box.y - t.height - 8], [dr.box.x + dr.box.w + 8, dr.box.y], [dr.box.x, dr.box.y + dr.box.h + 6]);
        for (let i = 0; i < lads.length; i++) {
          if (fits(lads[i][0] - 4, lads[i][1] - 1, t.width + 8, t.height + 2)) { pick = { i: 1, x: lads[i][0], y: lads[i][1] }; break; }
        }
        if (!pick) pick = { i: 1, x: lads.length ? lads[0][0] : pts[0][0] + 8, y: lads.length ? lads[0][1] : Math.max(46, pts[0][1] - 24) };
      }
      const bi = Math.min(pick.i, pts.length - 1) || 1;
      const lx = pick.x, ly = pick.y;
      const bg = figma.createRectangle();
      bg.resize(t.width + 8, t.height + 2);
      bg.cornerRadius = 4;
      bg.fills = paint(C.board);
      bg.strokes = [];
      bg.name = 'label-bg';
      board.insertChild(board.children.indexOf(t), bg);
      bg.x = lx - 4; bg.y = ly - 1;
      placed.push([lx - 4, ly - 1, t.width + 8, t.height + 2]);
      t.x = lx; t.y = ly;
    }
    drawn++;
  }
  return { drawn: drawn };
}
"""


def _port(box, side):
    x, y, w, h = box["x"], box["y"], box["w"], box["h"]
    if side == "R":
        return [x + w, y + h / 2]
    if side == "L":
        return [x, y + h / 2]
    if side == "T":
        return [x + w / 2, y]
    return [x + w / 2, y + h]


def _route(src, dst, lr, lane=None):
    """Return (points, entry_side)."""
    sr, dr = src["rank"], dst["rank"]
    if lane is not None:
        p0 = _port(src, "B")
        p1 = _port(dst, "B")
        return [p0, [p0[0], lane], [p1[0], lane], p1], "B"
    if dr > sr:
        p0, p1 = (_port(src, "R"), _port(dst, "L")) if lr else (_port(src, "B"), _port(dst, "T"))
        if abs(p0[1] - p1[1]) < 6 or abs(p0[0] - p1[0]) < 6:
            return [p0, p1], "L" if lr else "T"
        if lr:
            mx = (p0[0] + p1[0]) / 2
            return [p0, [mx, p0[1]], [mx, p1[1]], p1], "L"
        my = (p0[1] + p1[1]) / 2
        return [p0, [p0[0], my], [p1[0], my], p1], "T"
    # same rank -> swing out and back
    p0, p1 = _port(src, "R"), _port(dst, "R")
    mx = max(p0[0], p1[0]) + 36
    return [p0, [mx, p0[1]], [mx, p1[1]], p1], "R"


def build_payload(graph, lyt, name, x, y, board_id=None):
    pos = lyt["positions"]
    nodes = []
    for n in graph["nodes"]:
        box = pos[n["id"]]
        nodes.append({"id": n["id"], "label": n["label"], "code": n["code"],
                      "shape": n["shape"], "box": {k: round(box[k], 2) for k in ("x", "y", "w", "h")}})

    groups = []
    for g in graph["groups"]:
        members = [pos[m] for m in g["members"] if m in pos]
        if not members:
            continue
        gx = min(m["x"] for m in members) - 20
        gy = min(m["y"] for m in members) - 44
        gw = max(m["x"] + m["w"] for m in members) + 20 - gx
        gh = max(m["y"] + m["h"] for m in members) + 20 - gy
        groups.append({"id": g["id"], "title": g["title"],
                       "box": {"x": round(gx, 2), "y": round(gy, 2), "w": round(gw, 2), "h": round(gh, 2)}})

    lane_of = {id(e): lyt["lanes"][i] for i, e in enumerate(lyt["back"])}
    edges = []
    for e in graph["edges"]:
        pts, side = _route(pos[e["src"]], pos[e["dst"]], lyt["lr"], lane_of.get(id(e)))
        edges.append({"label": e.get("label", ""), "s": e["src"], "d": e["dst"], "side": side,
                      "pts": [[round(p[0], 2), round(p[1], 2)] for p in pts]})

    return {
        "name": name,
        "sectionId": None,          # filled by caller
        "boardId": board_id,
        "x": round(x, 2), "y": round(y, 2),
        "size": {"w": round(lyt["size"]["w"], 2), "h": round(lyt["size"]["h"], 2)},
        "heading": name,
        "styles": lyt["cfg"]["styles"],
        "colors": lyt["cfg"]["colors"],
        "nodes": nodes, "groups": groups, "edges": edges,
    }


def build_js(payload, chunk_edges=None, edges_only=False):
    data = dict(payload)
    if edges_only:
        if chunk_edges is not None:
            data["edges"] = chunk_edges
        return JS_EDGES.replace("__DATA__", json.dumps(data, ensure_ascii=False))
    if chunk_edges is not None:
        data["edges"] = chunk_edges
    return JS_BUILD.replace("__DATA__", json.dumps(data, ensure_ascii=False))
