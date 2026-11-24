#!/usr/bin/env python3
"""Mobile App concept screens (iOS) for the Hải Vân design system.

Stage 1: navigation components (status bar + home header, inline header, tab bar)
Stage 2: five template screens assembled from those components + DS controls.

All paints are bound to `Themes` tokens, all text uses the file's text styles.
Interactive elements use the DS 40px ladder (Button 40px, Form Field 40px).
"""
import argparse, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figma_bridge as fb

PAGE = '8289:178709'          # "Test mobile App"
SECTION = 'Mobile App · iOS concept'
SECTION_ID = '8291:34'
W = 393

HELPERS = r"""
  const V = {};
  async function loadVars() {
    const vs = await figma.variables.getLocalVariablesAsync('COLOR');
    for (const v of vs) V[v.name] = v;
  }
  const paint = function (tokenName, fallback) {
    const v = V[tokenName];
    const base = { type: 'SOLID', color: fallback || { r: 0, g: 0, b: 0 } };
    if (!v) { log.push('missing token ' + tokenName); return base; }
    return figma.variables.setBoundVariableForPaint(base, 'color', v);
  };
  const setFill = function (node, tokenName, fallback) { node.fills = [paint(tokenName, fallback)]; };
  const setStroke = function (node, tokenName, fallback, weight) { node.strokes = [paint(tokenName, fallback)]; node.strokeWeight = weight || 1; };
  const STY = {};
  const loadStyles = function () { for (const s of figma.getLocalTextStyles()) STY[s.name] = s; };
  const frame = function (parent, name, opt) {
    const f = figma.createFrame();
    f.name = name;
    f.fills = [];
    f.strokes = [];
    f.clipsContent = false;
    const o = opt || {};
    f.resize(o.w || 100, o.h || 100);
    if (o.layout) { f.layoutMode = o.layout; }
    f.itemSpacing = o.gap === undefined ? 0 : o.gap;
    f.paddingTop = o.pt || 0; f.paddingBottom = o.pb || 0; f.paddingLeft = o.pl || 0; f.paddingRight = o.pr || 0;
    f.primaryAxisSizingMode = o.primary || 'FIXED';
    f.counterAxisSizingMode = o.counter || 'FIXED';
    if (o.align) f.counterAxisAlignItems = o.align;
    if (o.main) f.primaryAxisAlignItems = o.main;
    if (o.radius !== undefined) f.cornerRadius = o.radius;
    if (o.grow) f.layoutGrow = 1;
    f.x = o.x || 0; f.y = o.y || 0;
    parent.appendChild(f);
    if (o.fill) setFill(f, o.fill);
    if (o.stroke) setStroke(f, o.stroke, null, o.sw || 1);
    if (o.clip) f.clipsContent = true;
    return f;
  };
  const text = function (parent, chars, styleName, tokenName, opt) {
    const o = opt || {};
    const t = figma.createText();
    t.fontName = { family: 'Inter', style: 'Regular' };
    parent.appendChild(t);
    const st = STY[styleName];
    if (st) t.textStyleId = st.id; else log.push('missing style ' + styleName);
    t.characters = chars;
    if (tokenName) setFill(t, tokenName);
    if (o.grow) t.layoutGrow = 1;
    if (o.align) t.textAlignHorizontal = o.align;
    if (o.width) { t.resize(o.width, t.height); t.textAutoResize = 'HEIGHT'; }
    if (o.fillWidth) { t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; }
    return t;
  };
  const icon = function (parent, setNode, size, weight, tokenName) {
    const variant = setNode.children.filter(function (c) { return (c.variantProperties || {}).Weight === (weight || 'Regular'); })[0] || setNode.children[0];
    const inst = variant.createInstance();
    parent.appendChild(inst);
    inst.resize(size, size);
    const paints = [];
    for (const n of inst.findAll(function (x) { return x.type === 'VECTOR'; })) {
      if ((n.fills || []).length) { const cur = n.fills.slice(); cur[0] = paint(tokenName, { r: 0, g: 0, b: 0 }); n.fills = cur; }
    }
    return inst;
  };
  const inst = function (parent, setNode, props) {
    const variant = setNode.children.filter(function (c) {
      const vp = c.variantProperties || {};
      for (const k in props) if (vp[k] !== props[k]) return false;
      return true;
    })[0];
    if (!variant) { log.push('no variant ' + setNode.name + ' ' + JSON.stringify(props)); return null; }
    const i = variant.createInstance();
    parent.appendChild(i);
    return i;
  };
"""

STAGE1 = HELPERS + r"""
async function go(){
  const log = [];
  await loadVars(); loadStyles();
  const page = await figma.getNodeByIdAsync(__PAGE__);
  const iconSection = (await figma.getNodeByIdAsync('2035:2184')).children.filter(function (c) { return c.name === 'Phosphor Icons'; })[0];
  const ICON = {};
  for (const s of iconSection.children) if (s.type === 'COMPONENT_SET') ICON[s.name] = s;
  const AVATAR = await figma.getNodeByIdAsync('2064:140');

  let wrap = page.children.filter(function (c) { return c.type === 'SECTION' && c.name === __SECTION__; })[0];
  if (!wrap) {
    wrap = figma.createSection();
    wrap.name = __SECTION__;
    page.appendChild(wrap);
    wrap.x = 0; wrap.y = 0;
    wrap.resize(2400, 1200);
    log.push('section created ' + wrap.id);
  }

  // ---------- status bar ----------
  const statusBar = function (parent) {
    const r = frame(parent, 'Status Bar', { w: 393, h: 54, layout: 'HORIZONTAL', pl: 24, pr: 24, align: 'CENTER', main: 'SPACE_BETWEEN', pt: 18, pb: 8 });
    text(r, '9:41', 'Title/title-sm', 'Text/Primary');
    const right = frame(r, 'Status Icons', { w: 74, h: 16, layout: 'HORIZONTAL', gap: 7, align: 'CENTER', main: 'MAX' });
    icon(right, ICON['CellSignalFull'], 16, 'Fill', 'Text/Primary');
    icon(right, ICON['WifiHigh'], 16, 'Fill', 'Text/Primary');
    icon(right, ICON['BatteryFull'], 16, 'Fill', 'Text/Primary');
    return r;
  };

  const make = function (name, h, build) {
    const old = wrap.children.filter(function (c) { return c.type === 'COMPONENT' && c.name === name; })[0];
    if (old) old.remove();
    const c = figma.createComponent();
    c.name = name;
    wrap.appendChild(c);
    c.resize(393, h);
    c.fills = [];
    c.layoutMode = 'VERTICAL';
    c.itemSpacing = 0;
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'FIXED';
    build(c);
    return c;
  };

  // ---------- home header ----------
  const home = make('Mobile / Home Header', 150, function (c) {
    setFill(c, 'Background/Page');
    c.paddingBottom = 8;
    statusBar(c);
    const row = frame(c, 'Title Row', { w: 393, h: 44, layout: 'HORIZONTAL', pl: 24, pr: 24, align: 'CENTER', main: 'SPACE_BETWEEN' });
    const left = frame(row, 'Left', { w: 200, h: 24, layout: 'HORIZONTAL', gap: 8, align: 'CENTER' });
    icon(left, ICON['HouseSimple'], 20, 'Fill', 'Text/Primary');
    text(left, 'Hải Vân Control Tower', 'Body/body-S 500', 'Text/Secondary');
    const av = inst(row, AVATAR, { Color: 'Orange', Size: 'SM', Type: 'Initial' });
    if (av) { av.resize(32, 32); }
    const title = frame(c, 'Large Title', { w: 393, h: 44, layout: 'HORIZONTAL', pl: 24, pr: 24, align: 'CENTER' });
    text(title, 'Tổng quan', 'Title/display-sm', 'Text/Primary');
  });

  // ---------- inline header ----------
  const inline = make('Mobile / Inline Header', 98, function (c) {
    setFill(c, 'Background/Page');
    statusBar(c);
    const bar = frame(c, 'Nav Bar', { w: 393, h: 44, layout: 'HORIZONTAL', pl: 12, pr: 12, align: 'CENTER' });
    const l = frame(bar, 'Leading', { w: 76, h: 24, layout: 'HORIZONTAL', gap: 2, align: 'CENTER' });
    icon(l, ICON['CaretLeft'], 24, 'Regular', 'Text/Primary');
    const mid = frame(bar, 'Title', { w: 100, h: 24, layout: 'HORIZONTAL', align: 'CENTER', main: 'CENTER' });
    mid.layoutGrow = 1;
    text(mid, 'Chi tiết đơn hàng', 'Title/title-sm', 'Text/Primary');
    const r = frame(bar, 'Trailing', { w: 76, h: 24, layout: 'HORIZONTAL', gap: 12, align: 'CENTER', main: 'MAX' });
    icon(r, ICON['MagnifyingGlass'], 22, 'Regular', 'Text/Primary');
    icon(r, ICON['DotsThree'], 24, 'Regular', 'Text/Primary');
  });

  // ---------- modal header ----------
  const modal = make('Mobile / Modal Header', 98, function (c) {
    setFill(c, 'Background/Page');
    statusBar(c);
    const bar = frame(c, 'Nav Bar', { w: 393, h: 44, layout: 'HORIZONTAL', pl: 16, pr: 16, align: 'CENTER' });
    const l = frame(bar, 'Leading', { w: 76, h: 24, layout: 'HORIZONTAL', align: 'CENTER' });
    text(l, 'Huỷ', 'Body/body-M 400', 'Text/Primary');
    const mid = frame(bar, 'Title', { w: 100, h: 24, layout: 'HORIZONTAL', align: 'CENTER', main: 'CENTER' });
    mid.layoutGrow = 1;
    text(mid, 'Chỉnh sửa hồ sơ', 'Title/title-sm', 'Text/Primary');
    const r = frame(bar, 'Trailing', { w: 76, h: 24, layout: 'HORIZONTAL', align: 'CENTER', main: 'MAX' });
    text(r, 'Lưu', 'Body/body-M 500', 'Text/Primary');
  });

  // ---------- tab bar ----------
  const tabs = make('Mobile / Tab Bar', 84, function (c) {
    setFill(c, 'Background/Surface');
    const hair = frame(c, 'Hairline', { w: 393, h: 1 });
    setFill(hair, 'Border/Default');
    const bar = frame(c, 'Bar', { w: 393, h: 49, layout: 'HORIZONTAL', pl: 8, pr: 8, align: 'MIN', main: 'SPACE_BETWEEN', pt: 6 });
    setFill(bar, 'Background/Surface');
    const items = [['House', 'Trang chủ', true], ['SquaresFour', 'Danh mục', false], ['MagnifyingGlass', 'Tìm kiếm', false], ['Bell', 'Thông báo', false], ['User', 'Tài khoản', false]];
    for (const it of items) {
      const cell = frame(bar, 'Tab · ' + it[1], { w: 75, h: 42, layout: 'VERTICAL', gap: 3, align: 'CENTER', main: 'CENTER' });
      icon(cell, ICON[it[0]], 24, it[2] ? 'Fill' : 'Regular', it[2] ? 'Text/Primary' : 'Text/Tertiary');
      text(cell, it[1], 'caption', it[2] ? 'Text/Primary' : 'Text/Tertiary');
    }
    const home = frame(c, 'Home Indicator', { w: 393, h: 34, layout: 'VERTICAL', align: 'CENTER', main: 'CENTER' });
    setFill(home, 'Background/Surface');
    const bar2 = frame(home, 'Handle', { w: 140, h: 5, radius: 3 });
    setFill(bar2, 'Text/Primary');
    bar2.opacity = 0.85;
  });

  const order = ['Mobile / Home Header', 'Mobile / Inline Header', 'Mobile / Modal Header', 'Mobile / Tab Bar'];
  let cy = 96;
  for (const nm of order) {
    const c = wrap.children.filter(function (x) { return x.name === nm; })[0];
    if (c) { c.x = 2400; c.y = cy; cy += Math.round(c.height) + 56; }
  }
  wrap.x = 0; wrap.y = 0;
  return { section: wrap.id, components: wrap.children.map(function (c) { return c.name + ' ' + c.id + ' ' + Math.round(c.width) + 'x' + Math.round(c.height); }), log: log };
}
"""

STAGE2 = HELPERS + r"""
async function go(){
  const log = [];
  await loadVars(); loadStyles();
  const wrap = await figma.getNodeByIdAsync(__SECTION_ID__);
  const iconSection = (await figma.getNodeByIdAsync('2035:2184')).children.filter(function (c) { return c.name === 'Phosphor Icons'; })[0];
  const ICON = {};
  for (const s of iconSection.children) if (s.type === 'COMPONENT_SET') ICON[s.name] = s;
  const C = {
    home: await figma.getNodeByIdAsync('8294:34'),
    inline: await figma.getNodeByIdAsync('8294:53'),
    modal: await figma.getNodeByIdAsync('8294:74'),
    tabs: await figma.getNodeByIdAsync('8294:91')
  };
  const FF = await figma.getNodeByIdAsync('8073:42809');
  const BTN = await figma.getNodeByIdAsync('2048:5766');
  const SEG = await figma.getNodeByIdAsync('2078:5526');
  const TAG = await figma.getNodeByIdAsync('2062:96');
  const CHK = await figma.getNodeByIdAsync('13:254');
  const SW = await figma.getNodeByIdAsync('13:287');
  const AV = await figma.getNodeByIdAsync('2064:140');

  // wipe previous screens
  for (const c of wrap.children.slice()) {
    if (c.type === 'FRAME' && c.name.indexOf('Mobile ·') === 0) c.remove();
    if (c.type === 'TEXT' && (c.name === 'Spec' || c.name.indexOf('Caption') === 0)) c.remove();
  }
  let PH = 'prelude';
  try {

  const navInst = function (parent, comp, title) {
    const i = comp.createInstance(); parent.appendChild(i);
    i.layoutSizingHorizontal = 'FILL';
    if (title) {
      const t = i.findOne(function (n) { return n.type === 'TEXT' && (n.characters === 'Chi tiết đơn hàng' || n.characters === 'Chỉnh sửa hồ sơ'); });
      if (t) t.characters = title;
    }
    return i;
  };
  const content = function (parent) {
    const c = frame(parent, 'Content', { w: 393, h: 100, layout: 'VERTICAL', pt: 8, pb: 16, pl: 24, pr: 24, gap: 16 });
    c.layoutGrow = 1; c.primaryAxisSizingMode = 'FIXED';
    return c;
  };
  const sec = function (parent, label, more) {
    const r = frame(parent, 'Section · ' + label, { w: 345, h: 24, layout: 'HORIZONTAL', align: 'CENTER', main: 'SPACE_BETWEEN' });
    text(r, label, 'Title/title-sm', 'Text/Primary');
    if (more) text(r, more, 'Body/body-S 500', 'Text/Secondary');
    return r;
  };
  const bubble = function (parent, iconName, size, token) {
    const b = frame(parent, 'Icon · ' + iconName, { w: size, h: size, layout: 'VERTICAL', align: 'CENTER', main: 'CENTER', radius: size / 2, fill: 'Background/Surface Subtle' });
    icon(b, ICON[iconName], Math.round(size * 0.52), 'Regular', token || 'Text/Primary');
    return b;
  };
  const card = function (parent, name, h, gap) {
    return frame(parent, name, { w: 345, h: h, layout: 'VERTICAL', radius: 16, fill: 'Background/Surface', stroke: 'Border/Default', pt: 16, pb: 16, pl: 16, pr: 16, gap: gap || 12, primary: 'AUTO' });
  };
  const row = function (parent, title, sub, opts) {
    const o = opts || {};
    const r = frame(parent, 'Row · ' + title, { w: 345, h: 64, layout: 'HORIZONTAL', align: 'CENTER', gap: 12, radius: 12, fill: 'Background/Surface', stroke: 'Border/Default', pl: 12, pr: 12 });
    if (o.icon) bubble(r, o.icon, 36, 'Text/Primary');
    if (o.control) {
      const c = o.control === 'check' ? inst(r, CHK, { State: o.state || 'Unchecked', Status: 'Enabled' }) : inst(r, SW, { State: o.state || 'Off', Status: 'Enabled', Size: 'Default' });
      if (c) { const t = c.findOne(function (n) { return n.type === 'TEXT'; }); if (t) t.visible = false; c.resize(o.control === 'check' ? 16 : 44, o.control === 'check' ? 16 : 24); }
    }
    const col = frame(r, 'Text', { w: 100, h: 38, layout: 'VERTICAL', gap: 2, primary: 'AUTO' });
    col.layoutGrow = 1;
    text(col, title, o.strong === false ? 'Body/body-M 400' : 'Body/body-M 500', 'Text/Primary');
    if (sub) text(col, sub, 'Body/body-S 400', 'Text/Secondary');
    if (o.tag) tagText(inst(r, TAG, o.tag), o.tagLabel);
    if (o.chevron) icon(r, ICON['CaretRight'], 16, 'Regular', 'Text/Tertiary');
    return r;
  };
  const kv = function (parent, k, v) {
    const r = frame(parent, 'KV · ' + k, { w: 313, h: 20, layout: 'HORIZONTAL', align: 'CENTER', main: 'SPACE_BETWEEN' });
    text(r, k, 'Body/body-M 400', 'Text/Secondary');
    text(r, v, 'Body/body-M 500', 'Text/Primary');
    return r;
  };
  const button = function (parent, props, label) {
    const b = inst(parent, BTN, props);
    if (!b) return null;
    b.layoutSizingHorizontal = 'FILL';
    const t = b.findOne(function (n) { return n.type === 'TEXT'; });
    if (t && label) t.characters = label;
    return b;
  };
  const field = function (parent, props, label, value, notice, bare) {
    const f = inst(parent, FF, props);
    if (!f) return null;
    f.layoutSizingHorizontal = 'FILL';
    const ts = f.findAll(function (n) { return n.type === 'TEXT'; });
    const star = ts.filter(function (t) { return t.name === 'Required' || t.characters === '*'; });
    const note = ts.filter(function (t) { return t.name === 'notice'; });
    const body = ts.filter(function (t) { return star.indexOf(t) < 0 && note.indexOf(t) < 0; });
    star.forEach(function (t) { t.visible = false; });
    if (bare) {
      const lr = f.children.filter(function (c) { return c.name === 'label-row'; })[0];
      if (lr) lr.visible = false;
      if (body[1]) body[1].characters = label;
    } else {
      if (body[0]) body[0].characters = label;
      if (body[1]) body[1].characters = value || '';
    }
    if (notice && note[0]) note[0].characters = notice;
    return f;
  };
  const tagText = function (node, label) {
    if (!node) return;
    const t = node.findOne(function (n) { return n.type === 'TEXT'; });
    if (t) t.characters = label;
    return node;
  };
  const screen = function (i, name) {
    const s = frame(wrap, name, { w: 393, h: 852, layout: 'VERTICAL', fill: 'Background/Page', x: 60 + i * 453, y: 60 });
    s.clipsContent = true;
    return s;
  };

  PH = 'home';
  // ================= 01 · Home =================
  const s1 = screen(0, 'Mobile · 01 · Trang chủ');
  navInst(s1, C.home);
  const c1 = content(s1);
  field(c1, { Type: 'Search Input', State: 'Default', Size: '40px' }, 'Tìm đơn hàng, nhà cung cấp…', null, null, true);

  const kpis = frame(c1, 'KPI', { w: 345, h: 96, layout: 'HORIZONTAL', gap: 12 });
  const kpi = function (parent, label, value, delta, color) {
    const k = card(parent, 'KPI · ' + label, 96, 6);
    k.layoutGrow = 1; k.paddingTop = 14; k.paddingBottom = 14;
    const top = frame(k, 'Top', { w: 140, h: 20, layout: 'HORIZONTAL', align: 'CENTER', main: 'SPACE_BETWEEN' });
    text(top, label, 'Body/body-S 400', 'Text/Secondary');
    inst(top, TAG, { Style: 'Soft', Color: color, Type: 'Rounded', Size: 'Small' });
    text(k, value, 'Chart/Center Value', 'Text/Primary');
    return k;
  };
  const k1 = kpi(kpis, 'Đơn hôm nay', '128', '+12%', 'Green');
  const k1tag = k1.children[0].children[1];
  const k1text = k1tag.findOne(function (n) { return n.type === 'TEXT'; }); if (k1text) k1text.characters = '+12%';
  const k2 = kpi(kpis, 'Chờ duyệt', '07', '−3', 'Orange');
  const k2tag = k2.children[0].children[1];
  const k2text = k2tag.findOne(function (n) { return n.type === 'TEXT'; }); if (k2text) k2text.characters = '−3';

  sec(c1, 'Truy cập nhanh', 'Sửa');
  const quick = frame(c1, 'Quick Actions', { w: 345, h: 88, layout: 'HORIZONTAL', gap: 8 });
  const quickItems = [['Plus', 'Tạo đơn'], ['Truck', 'Lô hàng'], ['Users', 'Đối tác'], ['ChartLine', 'Báo cáo']];
  for (const q of quickItems) {
    const t = frame(quick, 'Quick · ' + q[1], { w: 80, h: 88, layout: 'VERTICAL', align: 'CENTER', gap: 8, radius: 14, fill: 'Background/Surface', stroke: 'Border/Default', pt: 12, pb: 12 });
    t.layoutGrow = 1;
    bubble(t, q[0], 40, 'Text/Primary');
    text(t, q[1], 'Body/body-S 500', 'Text/Primary');
  }

  sec(c1, 'Cần xử lý', 'Xem tất cả');
  row(c1, 'Đơn HV-2041 chờ duyệt', 'Nhà cung cấp · 12 phút trước', { icon: 'Package', tag: { Style: 'Soft', Color: 'Orange', Type: 'Rounded', Size: 'Small' }, tagLabel: 'Chờ duyệt', chevron: true });
  row(c1, 'Lô hàng LG-883 đã tới cảng', 'Vận tải · 1 giờ trước', { icon: 'Truck', tag: { Style: 'Soft', Color: 'Green', Type: 'Rounded', Size: 'Small' }, tagLabel: 'Đã tới', chevron: true });
  row(c1, 'Chứng từ CT-119 thiếu file', 'Tài liệu · Hôm qua', { icon: 'FileText', tag: { Style: 'Soft', Color: 'Red', Type: 'Rounded', Size: 'Small' }, tagLabel: 'Thiếu', chevron: true });
  navInst(s1, C.tabs);

  PH = 'list';
  // ================= 02 · Orders list =================
  const s2 = screen(1, 'Mobile · 02 · Danh sách đơn');
  navInst(s2, C.inline, 'Đơn hàng');
  const c2 = content(s2);
  field(c2, { Type: 'Search Input', State: 'Default', Size: '40px' }, 'Tìm theo mã đơn hoặc đối tác…', null, null, true);
  const seg = inst(c2, SEG, { Style: 'Primary', Size: 'Large', Shape: 'Round' });
  seg.resize(345, 40);
  const segLabels = ['Tất cả', 'Chờ duyệt', 'Hoàn tất'];
  const segTexts = seg.findAll(function (n) { return n.type === 'TEXT'; });
  segTexts.forEach(function (t, i) { if (segLabels[i]) t.characters = segLabels[i]; });
  const list = frame(c2, 'List', { w: 345, h: 100, layout: 'VERTICAL', gap: 8, primary: 'AUTO' });
  row(list, 'HV-2041 · Cà phê Robusta', 'Đại lý Minh Long · 12/05', { control: 'check', state: 'Checked', tag: { Style: 'Soft', Color: 'Blue', Type: 'Rounded', Size: 'Small' }, tagLabel: 'Đang giao' });
  row(list, 'HV-2038 · Hạt tiêu đen', 'Nông sản An Phú · 12/05', { control: 'check', state: 'Checked', tag: { Style: 'Soft', Color: 'Blue', Type: 'Rounded', Size: 'Small' }, tagLabel: 'Đang giao' });
  row(list, 'HV-2031 · Gạo ST25', 'Xuất khẩu Tân Cảng · 11/05', { control: 'check', tag: { Style: 'Soft', Color: 'Orange', Type: 'Rounded', Size: 'Small' }, tagLabel: 'Chờ duyệt' });
  row(list, 'HV-2024 · Điều rang', 'Bình Phước Foods · 11/05', { control: 'check', tag: { Style: 'Soft', Color: 'Green', Type: 'Rounded', Size: 'Small' }, tagLabel: 'Hoàn tất' });
  row(list, 'HV-2019 · Sắn lát', 'Tây Ninh Agri · 10/05', { control: 'check', tag: { Style: 'Soft', Color: 'Green', Type: 'Rounded', Size: 'Small' }, tagLabel: 'Hoàn tất' });
  row(list, 'HV-2015 · Bột mì', 'Mekong Flour · 10/05', { control: 'check', tag: { Style: 'Soft', Color: 'Red', Type: 'Rounded', Size: 'Small' }, tagLabel: 'Từ chối' });
  navInst(s2, C.tabs);

  PH = 'form';
  // ================= 03 · Form =================
  const s3 = screen(2, 'Mobile · 03 · Form nhập liệu');
  navInst(s3, C.modal, 'Chỉnh sửa hồ sơ');
  const c3 = content(s3);
  field(c3, { Type: 'Input', State: 'Filled', Size: '40px' }, 'Họ và tên', 'Nguyễn Thuỳ Linh');
  field(c3, { Type: 'Email Input', State: 'Filled', Size: '40px' }, 'Email', 'linh.nguyen@haivan.vn');
  field(c3, { Type: 'Select', State: 'Filled', Size: '40px' }, 'Tỉnh / Thành phố', 'Đà Nẵng');
  field(c3, { Type: 'Date Input', State: 'Filled', Size: '40px' }, 'Ngày sinh', '18/09/1994');
  field(c3, { Type: 'Input', State: 'Error', Size: '40px' }, 'Số điện thoại', '0905 123 45', 'Số điện thoại không hợp lệ — cần 10 chữ số.');
  const note = frame(c3, 'Note', { w: 345, h: 32, layout: 'HORIZONTAL', gap: 6, align: 'MIN' });
  icon(note, ICON['Info'], 16, 'Regular', 'Text/Secondary');
  text(note, 'Số điện thoại cần đủ 10 số để nhận OTP.', 'Body/body-S 400', 'Text/Secondary', { fillWidth: true });
  const spacer3 = frame(c3, 'Spacer', { w: 345, h: 24 });
  spacer3.layoutGrow = 1;
  const actions = frame(c3, 'Actions', { w: 345, h: 92, layout: 'VERTICAL', gap: 12, primary: 'AUTO' });
  button(actions, { Type: 'Primary', State: 'Default', 'Button Size': '40px', 'Only Icon': 'false' }, 'Lưu thay đổi');
  button(actions, { Type: 'Ghost', State: 'Default', 'Button Size': '40px', 'Only Icon': 'false' }, 'Huỷ bỏ');

  PH = 'detail';
  // ================= 04 · Detail =================
  const s4 = screen(3, 'Mobile · 04 · Chi tiết đơn');
  navInst(s4, C.inline, 'HV-2041');
  const c4 = content(s4);
  const hero = card(c4, 'Hero', 148, 12);
  const heroTop = frame(hero, 'Top', { w: 313, h: 44, layout: 'HORIZONTAL', gap: 12, align: 'CENTER' });
  bubble(heroTop, 'Package', 44, 'Text/Primary');
  const heroCol = frame(heroTop, 'Text', { w: 160, h: 44, layout: 'VERTICAL', gap: 2, primary: 'AUTO' });
  heroCol.layoutGrow = 1;
  text(heroCol, 'Cà phê Robusta', 'Title/title-sm', 'Text/Primary');
  text(heroCol, 'Mã HV-2041 · 12/05/2025', 'Body/body-S 400', 'Text/Secondary');
  const st = inst(heroTop, TAG, { Style: 'Solid', Color: 'Orange', Type: 'Rounded', Size: 'Medium' });
  if (st) { const t = st.findOne(function (n) { return n.type === 'TEXT'; }); if (t) t.characters = 'Chờ duyệt'; }
  const heroKv = frame(hero, 'KV', { w: 313, h: 44, layout: 'VERTICAL', gap: 4, primary: 'AUTO' });
  kv(heroKv, 'Khối lượng', '18,5 tấn');
  kv(heroKv, 'Nhà cung cấp', 'Đại lý Minh Long');

  sec(c4, 'Tiến trình');
  const steps = card(c4, 'Steps', 132, 10);
  const stepsData = [['CheckCircle', 'Đã tạo đơn', '12/05 · 08:12'], ['CheckCircle', 'Đã duyệt', '12/05 · 09:40'], ['Circle', 'Đang vận chuyển', 'Dự kiến 14/05']];
  for (const sd of stepsData) {
    const r = frame(steps, 'Step · ' + sd[1], { w: 313, h: 24, layout: 'HORIZONTAL', gap: 10, align: 'CENTER' });
    icon(r, ICON[sd[0]], 20, sd[0] === 'CheckCircle' ? 'Fill' : 'Regular', sd[0] === 'CheckCircle' ? 'Text/Primary' : 'Text/Tertiary');
    text(r, sd[1], 'Body/body-M 500', 'Text/Primary');
    const tail = frame(r, 'When', { w: 60, h: 20, layout: 'HORIZONTAL', main: 'MAX' });
    tail.layoutGrow = 1;
    text(tail, sd[2], 'Body/body-S 400', 'Text/Tertiary');
  }
  sec(c4, 'Ghi chú');
  const noteCard = card(c4, 'Note', 92, 8);
  text(noteCard, 'Giao tại kho Đà Nẵng trước 17:00. Liên hệ anh Hùng 0905 555 111 khi tới cổng số 2.', 'Body/body-M 400', 'Text/Secondary', { fillWidth: true });

  sec(c4, 'Chứng từ');
  const docs = frame(c4, 'Docs', { w: 345, h: 100, layout: 'VERTICAL', gap: 8, primary: 'AUTO' });
  const docRow = function (title, sub) {
    const r = frame(docs, 'Doc · ' + title, { w: 345, h: 56, layout: 'HORIZONTAL', align: 'CENTER', gap: 12, radius: 12, fill: 'Background/Surface', stroke: 'Border/Default', pl: 12, pr: 12 });
    bubble(r, 'FilePdf', 32, 'Text/Primary');
    const col = frame(r, 'Text', { w: 180, h: 36, layout: 'VERTICAL', gap: 2, primary: 'AUTO' });
    col.layoutGrow = 1;
    text(col, title, 'Body/body-M 500', 'Text/Primary');
    text(col, sub, 'Body/body-S 400', 'Text/Secondary');
    icon(r, ICON['DownloadSimple'], 18, 'Regular', 'Text/Secondary');
    return r;
  };
  docRow('Hợp đồng HV-2041.pdf', '2,4 MB · 12/05'),
  docRow('Packing list.pdf', '860 KB · 12/05');

  const foot = frame(s4, 'Footer', { w: 393, h: 98, layout: 'VERTICAL', fill: 'Background/Surface' });
  const fh = frame(foot, 'Hairline', { w: 393, h: 1 });
  setFill(fh, 'Border/Default');
  const fbar = frame(foot, 'Actions', { w: 393, h: 63, layout: 'HORIZONTAL', gap: 12, pl: 24, pr: 24, pt: 12, pb: 12 });
  setFill(fbar, 'Background/Surface');
  const btn2 = inst(fbar, BTN, { Type: 'Secondary', State: 'Default', 'Button Size': '40px', 'Only Icon': 'false' });
  if (btn2) { btn2.layoutGrow = 1; const t = btn2.findOne(function (n) { return n.type === 'TEXT'; }); if (t) t.characters = 'Từ chối'; }
  const btn1 = inst(fbar, BTN, { Type: 'Primary', State: 'Default', 'Button Size': '40px', 'Only Icon': 'false' });
  if (btn1) { btn1.layoutGrow = 1; const t = btn1.findOne(function (n) { return n.type === 'TEXT'; }); if (t) t.characters = 'Duyệt đơn'; }
  const hi = frame(foot, 'Home Indicator', { w: 393, h: 34, layout: 'VERTICAL', align: 'CENTER', main: 'CENTER' });
  setFill(hi, 'Background/Surface');
  const hbar = frame(hi, 'Handle', { w: 140, h: 5, radius: 3 });
  setFill(hbar, 'Text/Primary');

  PH = 'settings';
  // ================= 05 · Settings =================
  const s5 = screen(4, 'Mobile · 05 · Cài đặt');
  navInst(s5, C.inline, 'Cài đặt');
  const c5 = content(s5);
  const prof = card(c5, 'Profile', 76, 12);
  const profRow = frame(prof, 'Row', { w: 313, h: 48, layout: 'HORIZONTAL', gap: 12, align: 'CENTER' });
  const av = inst(profRow, AV, { Type: 'Initial', Color: 'Orange', Size: 'LG' });
  if (av) av.resize(48, 48);
  const pcol = frame(profRow, 'Text', { w: 140, h: 40, layout: 'VERTICAL', gap: 2, primary: 'AUTO' });
  pcol.layoutGrow = 1;
  text(pcol, 'Nguyễn Thuỳ Linh', 'Body/body-M 500', 'Text/Primary');
  text(pcol, 'linh.nguyen@haivan.vn', 'Body/body-S 400', 'Text/Secondary');
  icon(profRow, ICON['CaretRight'], 16, 'Regular', 'Text/Tertiary');

  sec(c5, 'Thông báo');
  const g1 = frame(c5, 'Group', { w: 345, h: 100, layout: 'VERTICAL', gap: 8, primary: 'AUTO' });
  row(g1, 'Thông báo đẩy', 'Đơn mới, duyệt, quá hạn', { control: 'switch', state: 'On' });
  row(g1, 'Nhận email tổng hợp', 'Gửi lúc 08:00 hằng ngày', { control: 'switch', state: 'On' });
  row(g1, 'Âm thanh', 'Chuông khi có đơn mới', { control: 'switch', state: 'Off' });

  sec(c5, 'Cá nhân');
  const g2 = frame(c5, 'Group 2', { w: 345, h: 100, layout: 'VERTICAL', gap: 8, primary: 'AUTO' });
  row(g2, 'Ngôn ngữ', 'Tiếng Việt', { icon: 'Translate', chevron: true, strong: false });
  row(g2, 'Bảo mật', 'Face ID, mật khẩu', { icon: 'LockKey', chevron: true, strong: false });
  row(g2, 'Trợ giúp', 'Câu hỏi thường gặp', { icon: 'Question', chevron: true, strong: false });
  navInst(s5, C.tabs);

  const caps = [
    'Large title + search + tab bar',
    'Inline title + segmented filter + list',
    'Modal: form 40px + primary action',
    'Detail + sticky action bar',
    'Settings: switches + grouped list'
  ];
  wrap.children.slice().forEach(function () {});
  const screenNames = ['Mobile · 01 · Trang chủ', 'Mobile · 02 · Danh sách đơn', 'Mobile · 03 · Form nhập liệu', 'Mobile · 04 · Chi tiết đơn', 'Mobile · 05 · Cài đặt'];
  screenNames.forEach(function (n, i) {
    const f = wrap.children.filter(function (c) { return c.name === n; })[0];
    if (!f) return;
    const cap = text(wrap, caps[i], 'Body/body-S 500', 'Text/Secondary');
    cap.name = 'Caption · ' + (i + 1);
    cap.x = f.x; cap.y = f.y + 852 + 20;
  });
  const spec = text(wrap, 'Hải Vân Mobile · iOS concept — iPhone 15 393×852 · mọi vùng chạm 40px (Button/Form Field size L) · body 14/20 · token Themes, không màu thủ công', 'Body/body-S 400', 'Text/Secondary');
  spec.name = 'Spec';
  spec.x = 60; spec.y = 10;
  const order = ['Mobile / Home Header', 'Mobile / Inline Header', 'Mobile / Modal Header', 'Mobile / Tab Bar'];
  let cy = 96;
  for (const nm of order) {
    const c = wrap.children.filter(function (x) { return x.name === nm; })[0];
    if (c) { c.x = 2400; c.y = cy; cy += Math.round(c.height) + 56; }
  }
  const compLabel = text(wrap, 'Navigation components (instances reused in all screens)', 'Body/body-S 500', 'Text/Secondary');
  compLabel.name = 'Spec';
  compLabel.x = 2400; compLabel.y = 48;
  wrap.resize(2400 + 393 + 80, 1320);
  PH = 'done';
  } catch (e) { return { error: String(e && e.message), phase: PH, log: log }; }
  return { screens: ['Mobile · 01 · Trang chủ', 'Mobile · 02 · Danh sách đơn', 'Mobile · 03 · Form nhập liệu', 'Mobile · 04 · Chi tiết đơn', 'Mobile · 05 · Cài đặt'].map(function (n) { const f = wrap.children.filter(function (c) { return c.name === n; })[0]; return n + ' ' + (f ? f.id + ' ' + Math.round(f.width) + 'x' + Math.round(f.height) : 'MISSING'); }), log: log };
}
"""


def run(stage, **kw):
    code = stage
    for k, v in kw.items():
        code = code.replace('__%s__' % k.upper(), json.dumps(v) if isinstance(v, str) else str(v))
    ok, txt = fb.use_figma(kw['SESSION'], kw['FILE_KEY'], code, 'mobile concept %s' % stage[:40])
    return txt


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--file-key', required=True)
    p.add_argument('--session', required=True)
    p.add_argument('--stage', default='1')
    a = p.parse_args()
    stage = STAGE1 if a.stage == '1' else STAGE2
    txt = run(stage, PAGE=PAGE, SECTION=SECTION, SECTION_ID=SECTION_ID, SESSION=a.session, FILE_KEY=a.file_key)
    print((txt or '')[:3000])
