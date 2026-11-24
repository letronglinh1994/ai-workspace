#!/usr/bin/env python3
"""Build passkey flows with the file's own flow kit (component 'Màn hình' + connectors)."""
import json
import sys

sys.path.insert(0, '/Users/linh.le/.pi/.agents/skills/UX/flows-figmadesign/scripts')
import figma_bridge as fb

FK = 'YvQH6bsTRrxLbbEtQcHi4F'
SID = '822d587d-e5df-4dae-8f3b-c21cdd8893c4'
SECTION = '20441:1331'
SET = '20475:77420'          # component set "Màn hình"
DIA = '20475:77376'          # diamond master (Correct ?)
C_GREEN = '20475:77379'      # green connector, circle -> arrow
C_RED = '20475:77378'        # red connector, circle -> arrow


def load_kit(path):
    """Point the builder at a kit created by kit_bootstrap.py (or any other kit)."""
    global FK, SID, SECTION, SET, DIA, C_GREEN, C_RED
    with open(path) as f:
        k = json.load(f)
    FK = k.get('fileKey', FK)
    SID = k.get('session', SID)
    SECTION = k.get('host', SECTION)
    SET = k.get('set', SET)
    DIA = k.get('diamond', DIA)
    C_GREEN = k.get('green')          # None => file has no connector master -> vector edges
    C_RED = k.get('red')
    return k
BG = '#444444'
TITLE_STYLE = {'family': 'Be Vietnam', 'style': 'SemiBold', 'size': 18}

FLOWS = {
    '1': {
        'name': 'FLOW 1 · Đăng nhập bằng Passkey',
        'nodes': [
            ('start', 'start', 'Bắt đầu · mở app', ''),
            ('pk10', 'screen', 'PK / 10 · Sign In', 'Email · Password · CTA passkey'),
            ('d1', 'decision', 'Có passkey?', ''),
            ('pk01', 'screen', 'PK / 01 · Passkey', 'Sinh trắc học'),
            ('pk26', 'screen', 'PK / 26 · Passkey Primer', 'Giới thiệu passkey'),
            ('pk22', 'screen', 'PK / 22 · Verifying', 'Đang xác thực'),
            ('pk09', 'screen', 'PK / 09 · Face ID', 'System sheet · iOS'),
            ('d2', 'decision', 'Face ID hợp lệ?', ''),
            ('home', 'end', 'Đã đăng nhập · Home', ''),
            ('pk16', 'screen', 'PK / 16 · Verify Failed', 'Xác thực thất bại'),
            ('pk17', 'screen', 'PK / 17 · Device PIN', 'Passcode thiết bị'),
            ('pk21', 'screen', 'PK / 21 · Other device', 'QR · pairing code'),
            ('appr', 'end', '↩ Home · đã approve', ''),
            ('f2', 'end', '→ FLOW 2 · PK / 05', ''),
            ('retry', 'end', '↩ Về PK / 22', ''),
            ('pwd', 'end', '↩ Về PK / 10', ''),
        ],
        'edges': [
            ('start', 'pk10', 'Mở app', 'a'),
            ('pk10', 'd1', 'Nhấn Passkey', 'a'),
            ('d1', 'pk01', 'YES', 'y'),
            ('d1', 'pk26', 'NO', 'n'),
            ('pk01', 'pk22', 'Gọi xác thực', 'a'),
            ('pk22', 'pk09', 'Hiện sheet', 'a'),
            ('pk09', 'd2', 'Face ID', 'a'),
            ('d2', 'home', 'YES', 'y'),
            ('d2', 'pk16', 'NO', 'n'),
            ('pk09', 'pk17', 'Device PIN', 'a'),
            ('pk17', 'home', 'Đúng', 'a'),
            ('pk17', 'pk16', 'Sai', 'a'),
            ('pk16', 'retry', 'Try Again', 'a'),
            ('pk16', 'pwd', 'Dùng mật khẩu', 'a'),
            ('pk10', 'pk21', 'Thiết bị khác', 'a'),
            ('pk21', 'appr', 'Home', 'a'),
            ('pk26', 'f2', 'Set Up', 'a'),
        ],
    },
    '2': {
        'name': 'FLOW 2 · Tạo passkey',
        'nodes': [
            ('start', 'start', 'Bắt đầu · PK / 05', ''),
            ('pk05', 'screen', 'PK / 05 · Add Passkey', 'Bắt đầu tạo'),
            ('d3', 'decision', 'Thiết bị hỗ trợ?', ''),
            ('pk23', 'screen', 'PK / 23 · Not Supported', 'Không hỗ trợ passkey'),
            ('d4', 'decision', 'Nền tảng?', ''),
            ('pk06', 'screen', 'PK / 06 · Save (iOS)', 'Sheet lưu passkey'),
            ('pk24', 'screen', 'PK / 24 · Save (Android)', 'Sheet lưu passkey'),
            ('pk15', 'screen', 'PK / 15 · Choose Where', 'iCloud · 1Password'),
            ('d5', 'decision', 'Lưu thành công?', ''),
            ('pk02', 'screen', 'PK / 02 · Created (1/3)', 'Passkey 1'),
            ('pk07', 'screen', 'PK / 07 · Added (2/3)', 'Passkey 2'),
            ('pk27', 'screen', 'PK / 27 · Creation Failed', 'Tạo thất bại'),
            ('pk08', 'screen', 'PK / 08 · Maximum (3/3)', 'Đã đạt giới hạn'),
            ('retry2', 'end', '↩ Về PK / 05', ''),
            ('f1', 'end', '← FLOW 1 · PK / 10', ''),
            ('f3', 'end', '→ FLOW 3 · PK / 03', ''),
        ],
        'edges': [
            ('start', 'pk05', 'Mở', 'a'),
            ('pk05', 'd3', 'Add Passkey', 'a'),
            ('d3', 'pk23', 'NO', 'n'),
            ('d3', 'd4', 'YES', 'y'),
            ('d4', 'pk06', 'iOS', 'a'),
            ('d4', 'pk24', 'Android', 'a'),
            ('pk06', 'pk15', 'Continue', 'a'),
            ('pk24', 'd5', 'Save', 'a'),
            ('pk15', 'd5', 'Chọn provider', 'a'),
            ('d5', 'pk02', 'YES · 1', 'y'),

            ('d5', 'pk27', 'NO', 'n'),
            ('pk27', 'retry2', 'Try Again', 'a'),
            ('pk02', 'pk07', 'Thêm passkey', 'a'),
            ('pk07', 'pk08', 'Thêm khi đủ 3', 'a'),
            ('pk23', 'f1', 'Dùng mật khẩu', 'a'),
            ('pk02', 'f3', 'Manage', 'a'),
        ],
    },
    '3': {
        'name': 'FLOW 3 · Quản lý passkey',
        'nodes': [
            ('start', 'start', 'Bắt đầu · PK / 03', ''),
            ('pk03', 'screen', 'PK / 03 · Settings', 'Màn cài đặt'),
            ('pk18', 'screen', 'PK / 18 · Security', 'Settings › Security'),
            ('pk04', 'screen', 'PK / 04 · Management (1/3)', 'Danh sách passkey'),
            ('pk11', 'screen', 'PK / 11 · Set Up (0/3)', 'Chưa có passkey'),
            ('pk08', 'screen', 'PK / 08 · Maximum (3/3)', 'Đã đạt giới hạn'),
            ('pk12', 'screen', 'PK / 12 · Options', 'Sheet 3-dot'),
            ('pk19', 'screen', 'PK / 19 · Rename', 'Đổi tên passkey'),
            ('pk20', 'screen', 'PK / 20 · Renamed', 'Đã đổi tên'),
            ('pk13', 'screen', 'PK / 13 · Remove', 'Xác nhận xoá'),
            ('d6', 'decision', 'Passkey cuối?', ''),
            ('pk25', 'screen', 'PK / 25 · Remove Last', 'Cảnh báo passkey cuối'),
            ('pk14', 'screen', 'PK / 14 · Removed', 'Đã xoá passkey'),
            ('f2', 'end', '→ FLOW 2 · PK / 05', ''),
            ('back', 'end', '↩ Về PK / 03', ''),
            ('back2', 'end', '↩ Về PK / 04', ''),
        ],
        'edges': [
            ('start', 'pk03', 'Mở', 'a'),
            ('pk03', 'pk04', 'Row Passkey', 'a'),
            ('pk03', 'pk18', 'Row Security', 'a'),
            ('pk18', 'pk04', 'Row Passkeys', 'a'),
            ('pk04', 'pk11', 'Khi 0/3', 'a'),
            ('pk04', 'pk08', 'Khi 3/3', 'a'),
            ('pk04', 'pk12', '3-dot', 'a'),
            ('pk12', 'pk19', 'Rename', 'a'),
            ('pk12', 'pk13', 'Remove', 'a'),
            ('pk19', 'pk20', 'Save', 'a'),
            ('pk20', 'back2', 'Back', 'a'),
            ('pk13', 'd6', 'Remove Passkey', 'a'),
            ('d6', 'pk25', 'YES', 'y'),
            ('d6', 'pk14', 'NO', 'n'),
            ('pk25', 'pk14', 'Xác nhận', 'a'),
            ('pk14', 'back', 'Done', 'a'),
            ('pk11', 'f2', 'Set Up', 'a'),
        ],
    },
}

POS = {
    '1': {
        # row 0 = happy path
        'start': (0, 0), 'pk10': (1, 0), 'd1': (2, 0), 'pk01': (3, 0), 'pk22': (4, 0),
        'pk09': (5, 0), 'd2': (6, 0), 'home': (7, 0),
        # row 1 = fallback của từng bước
        'pk26': (2, 1), 'f2': (3, 1), 'pk16': (5, 1), 'pk17': (6, 1),
        # row 2 = thiết bị khác + điểm đến của vòng lặp
        'pk21': (1, 2), 'appr': (2, 2), 'retry': (5, 2), 'pwd': (4, 2),
    },
    '2': {
        'start': (0, 0), 'pk05': (1, 0), 'd3': (2, 0), 'd4': (3, 0), 'pk06': (4, 0), 'pk15': (5, 0),
        'pk23': (2, 1), 'f1': (3, 1), 'pk24': (4, 1), 'd5': (5, 1), 'pk02': (6, 1), 'pk07': (7, 1),
        'retry2': (4, 2), 'pk27': (5, 2), 'f3': (6, 2), 'pk08': (7, 2),
    },
    '3': {
        'start': (0, 0), 'pk03': (1, 0), 'pk04': (2, 0), 'pk12': (3, 0), 'pk13': (4, 0), 'd6': (5, 0), 'pk25': (6, 0),
        'pk18': (1, 1), 'pk11': (2, 1), 'pk08': (3, 1), 'pk19': (4, 1), 'pk14': (5, 1), 'back': (6, 1),
        'f2': (2, 2), 'back2': (3, 2), 'pk20': (4, 2),
    },
}


def ranks(nodes, edges):
    ids = [n[0] for n in nodes]
    succ = {i: [] for i in ids}
    for s, d in [(e[0], e[1]) for e in edges]:
        if s != d:
            succ[s].append(d)
    color = {i: 0 for i in ids}
    back = set()
    for root in ids:
        if color[root]:
            continue
        stack = [(root, 0)]
        color[root] = 1
        while stack:
            u, i = stack[-1]
            if i < len(succ[u]):
                stack[-1] = (u, i + 1)
                v = succ[u][i]
                if color[v] == 1:
                    back.add((u, v))
                elif color[v] == 0:
                    color[v] = 1
                    stack.append((v, 0))
            else:
                color[u] = 2
                stack.pop()
    rank = {i: 0 for i in ids}
    fwd = [(u, v) for u in ids for v in succ[u] if (u, v) not in back]
    for _ in range(len(ids) + 2):
        ch = False
        for u, v in fwd:
            if rank[v] < rank[u] + 1:
                rank[v] = rank[u] + 1
                ch = True
        if not ch:
            break
    return rank


def barycentre(nodes, edges, rk):
    """Order nodes inside each rank so children sit near their parents."""
    ids = [n[0] for n in nodes]
    preds = {i: [] for i in ids}
    for s, d in [(e[0], e[1]) for e in edges]:
        if s != d and d in preds:
            preds[d].append(s)
    cols = {}
    for i in ids:
        cols.setdefault(rk[i], []).append(i)
    idx = {}
    for r in sorted(cols):
        for k, m in enumerate(cols[r]):
            idx[m] = k
    for _ in range(3):
        for r in sorted(cols):
            if r == min(cols):
                continue
            def key(m):
                ps = [idx[p] for p in preds[m] if rk[p] < r]
                return (sum(ps) / len(ps)) if ps else idx[m]
            cols[r] = sorted(cols[r], key=key)
            for k, m in enumerate(cols[r]):
                idx[m] = k
    out = []
    for r in sorted(cols):
        out.extend(cols[r])
    return out


BUILD_JS = r"""
async function go() {
  const D = __DATA__;
  await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  await figma.loadFontAsync({ family: 'Inter', style: 'Medium' });
  await figma.loadFontAsync({ family: 'Be Vietnam', style: 'SemiBold' });
  const section = await figma.getNodeByIdAsync(D.section);
  const set = await figma.getNodeByIdAsync(D.set);
  const diaMaster = await figma.getNodeByIdAsync(D.dia);
  const hex = function (h) { const n = parseInt(h.replace('#', ''), 16); return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }; };

  let frame = section.children.filter(function (c) { return c.name === D.name; })[0];
  if (frame) frame.remove();
  frame = figma.createFrame();
  section.appendChild(frame);
  frame.name = D.name;
  frame.fills = [{ type: 'SOLID', color: hex(D.bg) }];
  frame.strokes = [];
  frame.clipsContent = false;

  const title = figma.createText();
  frame.appendChild(title);
  title.fontName = { family: 'Be Vietnam', style: 'SemiBold' };
  title.fontSize = 18;
  title.lineHeight = { unit: 'PIXELS', value: 24 };
  title.characters = D.name;
  title.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
  title.x = 32; title.y = 24;

  const made = {};
  for (const n of D.nodes) {
    if (n.kind === 'decision') {
      const d = diaMaster.clone();
      frame.appendChild(d);
      if (d.type === 'SHAPE_WITH_TEXT') {
        // giữ nguyên spec của master (kích thước + font); chỉ đổi chữ
        if (D.diaResize) d.resize(D.diaResize[0], D.diaResize[1]);
        if (d.text) d.text.characters = n.title;
      } else {
        // component-based diamond: text lives in a TEXT child
        const t = d.findAll(function (x) { return x.type === 'TEXT'; })[0];
        if (t) t.characters = n.title;
      }
      made[n.id] = d;
    } else {
      const type = n.kind === 'start' ? 'Bắt đầu flows' : (n.kind === 'end' ? 'Kết thúc flows' : 'Tên màn hình');
      const v = set.children.filter(function (k) { return k.variantProperties && k.variantProperties.Type === type; })[0];
      const i = v.createInstance();
      frame.appendChild(i);
      i.setProperties({ 'Type': type });
      const texts = i.findAll(function (x) { return x.type === 'TEXT'; });
      if (texts[0]) { texts[0].textAutoResize = 'WIDTH_AND_HEIGHT'; texts[0].characters = n.title; }
      if (texts[1]) {
        texts[1].textAutoResize = 'WIDTH_AND_HEIGHT';
        texts[1].characters = n.desc || '';
        texts[1].visible = !!n.desc;
      }
      // mọi instance phải HUG lại sau khi đổi chữ, nếu không pill/card giữ width cũ -> chữ tràn
      try { i.layoutSizingHorizontal = 'HUG'; i.layoutSizingVertical = 'HUG'; } catch (err) {}
      made[n.id] = i;
    }
  }

  // measure
  const info = {};
  for (const n of D.nodes) info[n.id] = { w: Math.round(made[n.id].width), h: Math.round(made[n.id].height), rank: n.rank };
  // geometry: explicit (col,row) when given, otherwise one column per rank
  const GAPX = 150, GAPY = 52, PADX = 40, PADY = 100;
  const cells = {};
  for (const n of D.nodes) {
    const p = (D.pos || {})[n.id];
    if (p) cells[n.id] = { c: p[0], r: p[1] };
  }
  if (Object.keys(cells).length) {
    const COLGAP = D.colgap || 260, ROWGAP = D.rowgap || 430, DIA_PAD = D.diaPad || 150;
    const CW = {}, RH = {}, P = {}, isDia = {};
    for (const n of D.nodes) {
      const cell = cells[n.id];
      if (!cell) continue;
      if ((D.kinds || {})[n.id] === 'decision') isDia[cell.c] = true;
      CW[cell.c] = Math.max(CW[cell.c] || 0, info[n.id].w);
      RH[cell.r] = Math.max(RH[cell.r] || 0, info[n.id].h);
    }
    const colX = {};
    let cx = PADX;
    Object.keys(CW).map(Number).sort(function (a, b) { return a - b; }).forEach(function (c) {
      if (isDia[c]) cx += DIA_PAD;
      colX[c] = cx;
      cx += CW[c] + (isDia[c] ? DIA_PAD : 0) + COLGAP;
    });
    const rowY = {};
    let cy = PADY;
    Object.keys(RH).map(Number).sort(function (a, b) { return a - b; }).forEach(function (r) { rowY[r] = cy; cy += RH[r] + ROWGAP; });
    for (const n of D.nodes) {
      const cell = cells[n.id];
      if (!cell) continue;
      // centre-align inside the cell: keeps every horizontal run on one straight line
      P[n.id] = { x: colX[cell.c] + (CW[cell.c] - info[n.id].w) / 2, y: rowY[cell.r] + (RH[cell.r] - info[n.id].h) / 2 };
    }
    for (const n of D.nodes) {
      const p = P[n.id];
      if (!p) continue;
      made[n.id].x = p.x;
      made[n.id].y = p.y;
    }
    const W = cx - COLGAP + PADX;
    const H = cy - ROWGAP + 56;
    frame.resize(W, H);
    frame.x = D.x; frame.y = D.y;
    const ids0 = {};
    for (const n of D.nodes) ids0[n.id] = made[n.id].id;
    return { frame: frame.id, ids: ids0, w: Math.round(W), h: Math.round(H) };
  }
  const cols = {};
  for (const n of D.nodes) (cols[n.rank] = cols[n.rank] || []).push(n.id);
  const colW = {};
  for (const r in cols) colW[r] = Math.max.apply(null, cols[r].map(function (m) { return info[m].w; }));
  const colX = {};
  let x = PADX;
  const rs = Object.keys(cols).map(Number).sort(function (a, b) { return a - b; });
  for (const r of rs) { colX[r] = x; x += colW[r] + GAPX; }
  const maxTall = Math.max.apply(null, rs.map(function (r) {
    return cols[r].reduce(function (s, m, i) { return s + info[m].h + (i ? GAPY : 0); }, 0);
  }));
  const top = PADY;
  for (const r of rs) {
    const list = cols[r];
    const tall = list.reduce(function (s, m, i) { return s + info[m].h + (i ? GAPY : 0); }, 0);
    let y = top + (maxTall - tall) / 2;
    for (const m of list) {
      const node = made[m];
      node.x = colX[r] + (colW[r] - info[m].w) / 2;
      node.y = y;
      y += info[m].h + GAPY;
    }
  }
  const W = x - GAPX + PADX;
  const H = top + maxTall + 56;
  frame.resize(W, H);
  frame.x = D.x; frame.y = D.y;
  const ids = {};
  for (const n of D.nodes) ids[n.id] = made[n.id].id;
  return { frame: frame.id, ids: ids, w: Math.round(W), h: Math.round(H) };
}
"""

EDGE_JS = r"""
async function go() {
  const D = __DATA__;
  let LABEL_FONT = { family: 'Be Vietnam', style: 'SemiBold' };
  try { await figma.loadFontAsync(LABEL_FONT); } catch (e) { LABEL_FONT = { family: 'Inter', style: 'SemiBold' }; await figma.loadFontAsync(LABEL_FONT); }
  const frame = await figma.getNodeByIdAsync(D.frame);
  const hex = function (h) { const n = parseInt(h.replace('#', ''), 16); return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }; };
  const green = await figma.getNodeByIdAsync(D.green);
  const red = await figma.getNodeByIdAsync(D.red);
  // Rule 2: Yes/No must leave a decision on two different sides; other fan-outs cycle sides too.
  const used = {};
  const nodes = {};
  for (const e of D.edges) {
    if (!nodes[e.s]) nodes[e.s] = await figma.getNodeByIdAsync(D.ids[e.s]);
    if (!nodes[e.d]) nodes[e.d] = await figma.getNodeByIdAsync(D.ids[e.d]);
  }
  const box = function (n) { const b = n.absoluteBoundingBox; return { cx: b.x + b.width / 2, cy: b.y + b.height / 2 }; };
  const opposite = { RIGHT: 'LEFT', LEFT: 'RIGHT', TOP: 'BOTTOM', BOTTOM: 'TOP' };
  const out = [];
  for (const e of D.edges) {
    const a = nodes[e.s], b = nodes[e.d];
    if (!a || !b) { out.push('missing ' + e.s + '>' + e.d); continue; }
    const A = box(a), B = box(b);
    const dx = B.cx - A.cx, dy = B.cy - A.cy;
    // straight-first preference (Rule 1)
    let primary, secondary;
    if (Math.abs(dx) >= Math.abs(dy)) { primary = dx > 0 ? 'RIGHT' : 'LEFT'; secondary = dy > 0 ? 'BOTTOM' : 'TOP'; }
    else { primary = dy > 0 ? 'BOTTOM' : 'TOP'; secondary = dx > 0 ? 'RIGHT' : 'LEFT'; }
    const rest = ['RIGHT', 'BOTTOM', 'LEFT', 'TOP'].filter(function (m) { return m !== primary && m !== secondary; });
    const pref = [primary, secondary].concat(rest);
    const key = e.s;
    used[key] = used[key] || {};
    const isDecision = (D.kinds || {})[key] === 'decision';
    // Rule 1: straight first. Rule 2: a decision must send YES and NO out of two different sides.
    let ms;
    const MAG = { R: 'RIGHT', L: 'LEFT', T: 'TOP', B: 'BOTTOM' };
    let forced = null;
    if (e.m) { forced = e.m.split(':'); }
    if (forced) {
      ms = MAG[forced[0]];
    } else if (isDecision) {
      // Decision convention: right = YES, bottom = NO (more room for the rest of the flow)
      ms = (e.k === 'n') ? 'BOTTOM' : 'RIGHT';
      if (used[key][ms]) ms = pref.filter(function (m) { return !used[key][m]; })[0] || ms;
    } else if (!used[key][primary]) {
      ms = primary;
    } else if (!used[key][secondary]) {
      ms = secondary;   // second run from the same card: fan out instead of stacking
    } else {
      ms = primary;
    }
    used[key][ms] = true;
    let me = forced ? MAG[forced[1]] : opposite[ms];
    const c = (e.k === 'n' ? red : green).clone();
    frame.appendChild(c);
    c.connectorStart = { endpointNodeId: a.id, magnet: ms };
    c.connectorEnd = { endpointNodeId: b.id, magnet: me };
    c.connectorLineType = 'ELBOWED';
    c.connectorStartStrokeCap = 'CIRCLE_FILLED';
    c.connectorEndStrokeCap = 'ARROW_EQUILATERAL';
    c.strokes = [{ type: 'SOLID', color: hex(e.k === 'n' ? '#cb4e4e' : '#4ecb71') }];
    c.strokeWeight = 3;
    c.name = e.l || 'connector';
    if (c.text) {
      c.text.fontName = LABEL_FONT;
      c.text.characters = e.l || '';
      // clone() drops the label chip fill -> set it back (green = action/YES, red = NO)
      try {
        c.textBackground.fills = [{ type: 'SOLID', color: hex(e.k === 'n' ? '#E39393' : '#93E396') }];
        c.textBackground.cornerRadius = 3;
      } catch (err) {}
    }
    out.push(c.id);
  }
  return { made: out.length };
}
"""


def build(key, x, y, chunks=40):
    flow = FLOWS[key]
    rk = ranks(flow['nodes'], flow['edges'])
    order = barycentre(flow['nodes'], flow['edges'], rk)
    by_id = {n[0]: n for n in flow['nodes']}
    nodes = [{'id': i, 'kind': by_id[i][1], 'title': by_id[i][2], 'desc': by_id[i][3], 'rank': rk[i]} for i in order]
    kinds = {n[0]: n[1] for n in flow['nodes']}
    pos_map = flow.get('pos') or POS.get(key, {})
    data = {'section': SECTION, 'set': SET, 'dia': DIA, 'bg': BG, 'name': flow['name'],
            'colgap': flow.get('colgap'), 'rowgap': flow.get('rowgap'), 'diaPad': flow.get('diaPad'),
            'x': x, 'y': y, 'nodes': nodes, 'kinds': kinds,
            'pos': {i: list(v) for i, v in pos_map.items()}}
    ok, txt = fb.use_figma(SID, FK, BUILD_JS.replace('__DATA__', json.dumps(data, ensure_ascii=False)), 'kit build ' + key)
    if not ok or '"error"' in txt:
        raise SystemExit('build failed: ' + txt[:600])
    res = json.loads(txt)
    print('built', res['frame'], res['w'], 'x', res['h'], 'nodes', len(nodes))
    edges = [{'s': e[0], 'd': e[1], 'l': e[2], 'k': e[3], 'm': (e[4] if len(e) > 4 else None)} for e in flow['edges']]
    use_vector = not (C_GREEN and C_RED)
    for i in range(0, len(edges), chunks):
        part = edges[i:i + chunks]
        edata = {'frame': res['frame'], 'green': C_GREEN, 'red': C_RED, 'ids': res['ids'],
                 'kinds': kinds, 'edges': part,
                 'nodes': [{'id': n['id']} for n in nodes]}
        tpl = EDGE_JS_VECTOR if use_vector else EDGE_JS
        ok, t2 = fb.use_figma(SID, FK, tpl.replace('__DATA__', json.dumps(edata, ensure_ascii=False)), 'kit edges %d' % i)
        if not ok or '"error"' in t2:
            raise SystemExit('edges failed: ' + t2[:600])
        print('  edges', t2.strip()[:80])
    return res['frame']



EDGE_JS_VECTOR = r"""
async function go() {
  const D = __DATA__;
  let FONT = { family: 'Inter', style: 'SemiBold' };
  try { await figma.loadFontAsync(FONT); } catch (e) { FONT = { family: 'Inter', style: 'Bold' }; await figma.loadFontAsync(FONT); }
  const frame = await figma.getNodeByIdAsync(D.frame);
  const hex = function (h) { const n = parseInt(h.replace('#', ''), 16); return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }; };
  const paint = function (h) { return [{ type: 'SOLID', color: hex(h) }]; };
  const box = {};
  for (const n of D.nodes) {
    const node = await figma.getNodeByIdAsync(D.ids[n.id]);
    box[n.id] = { x: node.x, y: node.y, w: node.width, h: node.height };
  }
  const PORT = function (b, m) {
    if (m === 'RIGHT') return [b.x + b.w + 6, b.y + b.h / 2];
    if (m === 'LEFT') return [b.x - 6, b.y + b.h / 2];
    if (m === 'BOTTOM') return [b.x + b.w / 2, b.y + b.h + 6];
    return [b.x + b.w / 2, b.y - 6];
  };
  const OPP = { RIGHT: 'LEFT', LEFT: 'RIGHT', TOP: 'BOTTOM', BOTTOM: 'TOP' };
  const ROT = { LEFT: 0, RIGHT: 180, TOP: 90, BOTTOM: 270 };
  const used = {};
  let made = 0;
  for (const e of D.edges) {
    const A = box[e.s], B = box[e.d];
    if (!A || !B) continue;
    const acx = A.x + A.w / 2, acy = A.y + A.h / 2, bcx = B.x + B.w / 2, bcy = B.y + B.h / 2;
    const dx = bcx - acx, dy = bcy - acy;
    let primary, secondary;
    if (Math.abs(dx) >= Math.abs(dy)) { primary = dx > 0 ? 'RIGHT' : 'LEFT'; secondary = dy > 0 ? 'BOTTOM' : 'TOP'; }
    else { primary = dy > 0 ? 'BOTTOM' : 'TOP'; secondary = dx > 0 ? 'RIGHT' : 'LEFT'; }
    used[e.s] = used[e.s] || {};
    // magnet chọn theo HƯỚNG tới đích (thẳng đứng khi đích ở dưới, ngang khi đích ở phải),
    // rồi mới tránh trùng magnet với cạnh khác cùng gốc.
    const verticalish = Math.abs(dy) > 90 && Math.abs(dx) < 150;
    let cand;
    if (verticalish) cand = [dy > 0 ? 'BOTTOM' : 'TOP', dx >= 0 ? 'RIGHT' : 'LEFT'];
    else if (Math.abs(dx) >= Math.abs(dy)) cand = [dx > 0 ? 'RIGHT' : 'LEFT', dy > 0 ? 'BOTTOM' : 'TOP'];
    else cand = [dy > 0 ? 'BOTTOM' : 'TOP', dx > 0 ? 'RIGHT' : 'LEFT'];
    let ms = cand.filter(function (m) { return !used[e.s][m]; })[0] || cand[0];
    used[e.s][ms] = true;
    const me = OPP[ms];
    const p0 = PORT(A, ms), p1 = PORT(B, me);
    let pts;
    if (Math.abs(p0[1] - p1[1]) < 2 || Math.abs(p0[0] - p1[0]) < 2) pts = [p0, p1];
    else if (ms === 'RIGHT' || ms === 'LEFT') {
      const mx = (p0[0] + p1[0]) / 2;
      pts = [p0, [mx, p0[1]], [mx, p1[1]], p1];
    } else {
      const my = (p0[1] + p1[1]) / 2;
      pts = [p0, [p0[0], my], [p1[0], my], p1];
    }
    // polyline (path rebased to local bbox, then positioned)
    let minX = 1e9, minY = 1e9;
    for (const p of pts) { minX = Math.min(minX, p[0]); minY = Math.min(minY, p[1]); }
    let dpath = 'M ' + (pts[0][0] - minX) + ' ' + (pts[0][1] - minY);
    for (let i = 1; i < pts.length; i++) dpath += ' L ' + (pts[i][0] - minX) + ' ' + (pts[i][1] - minY);
    const colour = e.k === 'n' ? '#CB4E4E' : '#4ECB71';
    const v = figma.createVector();
    frame.appendChild(v);
    v.vectorPaths = [{ windingRule: 'NONE', data: dpath }];
    v.fills = [];
    v.strokes = paint(colour);
    v.strokeWeight = 3;
    v.name = 'edge:' + (e.l || '');
    v.x = minX; v.y = minY;
    // arrowhead
    const head = figma.createVector();
    frame.appendChild(head);
    head.vectorPaths = [{ windingRule: 'NONZERO', data: 'M 0 0 L 12 6 L 0 12 Z' }];
    head.fills = paint(colour);
    head.strokes = [];
    head.name = 'arrow';
    const r = ROT[me] === undefined ? 0 : ROT[me];
    head.rotation = r;
    const rad = r * Math.PI / 180;
    head.x = p1[0] - (6 + 6 * Math.cos(rad));
    head.y = p1[1] - (6 + 6 * Math.sin(rad));
    // label chip
    if (e.l) {
      const chip = figma.createFrame();
      frame.appendChild(chip);
      chip.layoutMode = 'HORIZONTAL';
      chip.primaryAxisSizingMode = 'AUTO';
      chip.counterAxisSizingMode = 'AUTO';
      chip.paddingTop = 2; chip.paddingBottom = 2; chip.paddingLeft = 6; chip.paddingRight = 6;
      chip.cornerRadius = 3;
      chip.fills = paint(e.k === 'n' ? '#E39393' : '#93E396');
      chip.strokes = [];
      chip.name = 'label';
      const t = figma.createText();
      chip.appendChild(t);
      t.fontName = FONT;
      t.fontSize = 16;
      t.lineHeight = { unit: 'PERCENT', value: 130 };
      t.textAutoResize = 'WIDTH_AND_HEIGHT';
      t.characters = e.l;
      t.fills = paint('#333333');
      // place near the middle of the widest run
      let best = 0, bi = 1;
      for (let i = 1; i < pts.length; i++) {
        const len = Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
        if (len > best) { best = len; bi = i; }
      }
      const p = pts[bi], q = pts[bi - 1];
      const horiz = Math.abs(p[1] - q[1]) < Math.abs(p[0] - q[0]);
      const f = 0.34;   // đặt nhãn ở 1/3 đoạn để không đè lên chỗ rẽ
      chip.x = horiz ? (q[0] + (p[0] - q[0]) * f) - chip.width / 2 : p[0] + 8;
      chip.y = horiz ? p[1] - chip.height - 4 : (p[1] + q[1]) / 2 - chip.height / 2;
    }
    made++;
  }
  return { made: made, mode: 'vector' };
}
"""


if __name__ == '__main__':
    args = sys.argv[1:]
    kit_path = None
    if '--kit' in args:
        i = args.index('--kit')
        kit_path = args[i + 1]
        del args[i:i + 2]
    if '--file-key' in args:
        i = args.index('--file-key'); FK = args[i + 1]; del args[i:i + 2]
    if '--session' in args:
        i = args.index('--session'); SID = args[i + 1]; del args[i:i + 2]
    if kit_path:
        load_kit(kit_path)
    if '--flows' in args:
        i = args.index('--flows')
        with open(args[i + 1]) as f:
            FLOWS.update(json.load(f))
        del args[i:i + 2]
    key = args[0] if args else '1'
    x = float(args[1]) if len(args) > 1 else 5400
    y = float(args[2]) if len(args) > 2 else 3950
    fid = build(key, x, y)
    print('frame', fid)
