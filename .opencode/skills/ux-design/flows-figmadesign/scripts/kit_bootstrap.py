#!/usr/bin/env python3
"""Create the flow kit (screen component set + condition diamond + connector masters)
inside any Figma file, so `figma_flow_kit.py` can draw flows in a project that has
no kit yet.

Usage
    python3 kit_bootstrap.py --file-key <KEY> --session <SID> --host <NODE_ID> \
        [--x 0 --y 0] [--name "FLOW KIT"] [--out kit.json]

What it builds (measured from the CGSI SG kit, node 20475:77392):
    COMPONENT SET "Màn hình"          1 property  Type
      ├ Type=Tên màn hình    #1A1A1A  r12  pad16  title Inter Bold 16 + desc Inter Regular 14 (trắng)
      ├ Type=Bắt đầu flows   #A5A5A5  r100 pad16  title #080808, desc ẩn
      └ Type=Kết thúc flows  #A5A5A5  r100 pad16  title #080808, desc ẩn
    COMPONENT "Điều kiện"              268×250  diamond vector #DAD9CE / #C4C4C4 3px, text Inter Medium 21 #333333
    Connector masters                 clone từ connector có sẵn trong file (nếu có)

`figma.createConnector` / `figma.createShapeWithText` KHÔNG có trong runtime MCP,
nên connector chỉ tạo được bằng cách clone một connector có sẵn. Nếu file chưa có
connector nào, script báo và bạn chỉ cần vẽ tay 1 connector bất kỳ (phím C trong
Figma, hoặc copy từ file khác) rồi chạy lại.
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figma_bridge as fb

BUILD = r"""
async function go() {
  const D = __DATA__;
  await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  await figma.loadFontAsync({ family: 'Inter', style: 'Medium' });
  try { await figma.loadFontAsync({ family: 'Be Vietnam', style: 'SemiBold' }); } catch (e) { try { await figma.loadFontAsync({ family: 'Inter', style: 'SemiBold' }); } catch (e2) {} }
  const host = await figma.getNodeByIdAsync(D.host);
  const hex = function (h) { const n = parseInt(h.replace('#', ''), 16); return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }; };
  const paint = function (h) { return [{ type: 'SOLID', color: hex(h) }]; };

  // ---------- kit frame ----------
  let kit = host.children.filter(function (c) { return c.name === D.name; })[0];
  if (kit) kit.remove();
  kit = figma.createFrame();
  host.appendChild(kit);
  kit.name = D.name;
  kit.fills = [];
  kit.strokes = [];
  kit.clipsContent = false;

  // ---------- screen component set ----------
  const VARIANTS = [
    { type: 'Tên màn hình', bg: '#1A1A1A', ink: '#FFFFFF', r: 12, desc: true },
    { type: 'Bắt đầu flows', bg: '#A5A5A5', ink: '#080808', r: 100, desc: false },
    { type: 'Kết thúc flows', bg: '#A5A5A5', ink: '#080808', r: 100, desc: false }
  ];
  const comps = [];
  let cx = 0;
  for (const v of VARIANTS) {
    const c = figma.createComponent();
    kit.appendChild(c);
    c.name = 'Type=' + v.type;
    c.layoutMode = 'VERTICAL';
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'AUTO';
    c.itemSpacing = 8;
    c.paddingTop = 16; c.paddingRight = 16; c.paddingBottom = 16; c.paddingLeft = 16;
    c.cornerRadius = v.r;
    c.fills = paint(v.bg);
    c.strokes = [];

    const t = figma.createText();
    c.appendChild(t);
    t.name = 'Label';
    t.fontName = { family: 'Inter', style: 'Bold' };
    t.fontSize = 16;
    t.lineHeight = { unit: 'PERCENT', value: 140 };
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
    t.characters = v.desc ? 'Tên màn hình' : (v.type === 'Bắt đầu flows' ? 'Bắt đầu flows' : 'Kết thúc flows');
    t.fills = paint(v.ink);

    const d = figma.createText();
    c.appendChild(d);
    d.name = 'Description';
    d.fontName = { family: 'Inter', style: 'Regular' };
    d.fontSize = 14;
    d.lineHeight = { unit: 'PERCENT', value: 140 };
    d.textAutoResize = 'HEIGHT';
    d.resize(168, d.height);
    d.characters = v.desc ? 'Mô tả cho màn hình' : '';
    d.fills = paint(v.ink);
    d.visible = !!v.desc;

    c.x = cx; c.y = 0;
    cx += Math.round(c.width) + 40;
    comps.push(c);
  }
  const set = figma.combineAsVariants(comps, kit);
  // restore the Type property key order (combineAsVariants derives it from names)
  set.x = 0; set.y = 0;

  // ---------- condition (diamond) component ----------
  const dia = figma.createComponent();
  kit.appendChild(dia);
  dia.name = 'Điều kiện';
  dia.resize(268, 250);
  dia.fills = [];
  dia.strokes = [];
  dia.layoutMode = 'NONE';
  const W = 268, H = 250;
  const poly = figma.createVector();
  dia.appendChild(poly);
  poly.vectorPaths = [{ windingRule: 'NONZERO', data:
    'M ' + W / 2 + ' 0 L ' + W + ' ' + H / 2 + ' L ' + W / 2 + ' ' + H + ' L 0 ' + H / 2 + ' Z' }];
  poly.fills = paint('#DAD9CE');
  poly.strokes = paint('#C4C4C4');
  poly.strokeWeight = 3;
  poly.x = 0; poly.y = 0;
  poly.name = 'diamond';
  const dt = figma.createText();
  dia.appendChild(dt);
  dt.name = 'Label';
  dt.fontName = { family: 'Inter', style: 'Medium' };
  dt.fontSize = 21;
  dt.lineHeight = { unit: 'PERCENT', value: 140 };
  dt.textAutoResize = 'HEIGHT';
  dt.resize(150, dt.height);
  dt.characters = 'Điều kiện?';
  dt.textAlignHorizontal = 'CENTER';
  dt.fills = paint('#333333');
  dt.x = (W - 150) / 2;
  dt.y = H / 2 - dt.height / 2;
  dia.x = 0; dia.y = set.height + 60;

  // ---------- connector masters (clone only) ----------
  let page = host;
  while (page.parent && page.type !== 'PAGE') page = page.parent;
  let anyConn = null;
  try { anyConn = page.findOne(function (n) { return n.type === 'CONNECTOR'; }); } catch (e) { anyConn = null; }
  if (!anyConn) { try { anyConn = host.findOne(function (n) { return n.type === 'CONNECTOR'; }); } catch (e) {} }
  const masters = { green: null, red: null };
  if (anyConn) {
    const clone = function (colour) {
      const c = anyConn.clone();
      kit.appendChild(c);
      c.connectorLineType = 'ELBOWED';
      c.connectorStartStrokeCap = 'CIRCLE_FILLED';
      c.connectorEndStrokeCap = 'ARROW_EQUILATERAL';
      c.strokes = paint(colour);
      c.strokeWeight = 3;
      if (c.text) {
        try { c.text.characters = ''; } catch (e) {}
        try { c.text.fontName = { family: 'Be Vietnam', style: 'SemiBold' }; } catch (e) { try { c.text.fontName = { family: 'Inter', style: 'SemiBold' }; } catch (e2) {} }
        try { c.text.fontSize = 18; } catch (e) {}
      }
      const chip = colour === '#4ECB71' ? '#93E396' : '#E39393';
      try { c.textBackground.fills = paint(chip); } catch (e) {}
      try { c.textBackground.cornerRadius = 3; } catch (e) {}
      return c;
    };
    const g = clone('#4ECB71'); g.name = 'connector-green'; g.x = set.width + 40; g.y = 0;
    const r = clone('#CB4E4E'); r.name = 'connector-red';   r.x = set.width + 40; r.y = 60;
    masters.green = g.id; masters.red = r.id;
  }

  return {
    kit: kit.id,
    set: set.id,
    diamond: dia.id,
    variants: set.children.map(function (c) { return c.name; }),
    green: masters.green,
    red: masters.red,
    setSize: [Math.round(set.width), Math.round(set.height)],
    hasConnectorSource: !!anyConn
  };
}
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--file-key', required=True)
    ap.add_argument('--session', required=True)
    ap.add_argument('--host', required=True, help='section/page/frame to build the kit inside')
    ap.add_argument('--x', type=float, default=None)
    ap.add_argument('--y', type=float, default=None)
    ap.add_argument('--name', default='FLOW KIT')
    ap.add_argument('--out', default='kit.json')
    a = ap.parse_args()

    data = {'host': a.host, 'name': a.name}
    ok, txt = fb.use_figma(a.session, a.file_key, BUILD.replace('__DATA__', json.dumps(data)), 'kit bootstrap')
    if not ok or '"error"' in txt:
        raise SystemExit('bootstrap failed: ' + txt[:600])
    res = json.loads(txt)
    res.update({'fileKey': a.file_key, 'session': a.session, 'host': a.host, 'x': a.x, 'y': a.y})

    # place the kit
    move = r"""
async function go(){ const k = await figma.getNodeByIdAsync('%s'); k.x = %d; k.y = %d; return { x: Math.round(k.x), y: Math.round(k.y) }; }
""" % (res['kit'], a.x or 0, a.y or 0)
    fb.use_figma(a.session, a.file_key, move, 'place kit')

    with open(a.out, 'w') as f:
        json.dump(res, f, indent=2, ensure_ascii=False)
    print(json.dumps(res, indent=2, ensure_ascii=False))
    if not res['hasConnectorSource']:
        print('\n⚠ File chưa có connector nào nên chưa tạo được connector master.\n'
              '  Cách xử lý: vẽ 1 connector bất kỳ trong file (copy từ file khác hoặc dùng\n'
              '  FigJam rồi paste), rồi chạy lại lệnh này — script sẽ tự clone ra bản green/red.\n'
              '  Hoặc vẽ tay 2 connector (xanh #4ECB71 / đỏ #CB4E4E) trong frame kit rồi khai báo id\n'
              '  vào kit.json (green / red).')
    print('\nnext: python3 figma_flow_kit.py <flow> <x> <y> --kit %s' % a.out)


if __name__ == '__main__':
    main()
