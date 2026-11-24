#!/usr/bin/env python3
"""Mobile section blocks built from marketing refs, DS-only.

Four standalone blocks (393 wide, HUG height) that mirror the ref layouts:
  A · Danh sách vị trí (centred heading + select + job cards)
  B · 3 bước        (eyebrow + heading + numbered step cards + connector)
  C · Feature       (media + floating stat card + checklist + CTA)
  D · Hero          (announcement + brand row + hero + 2 CTA + app preview + logo grid)

All colours bound to `Themes` tokens, all text on the file's text styles,
all interactive elements are DS Button / Form Field size 40 (32/28 only inside
the mini app preview card).
"""
import argparse, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figma_bridge as fb
from mobile_concept import HELPERS

PAGE = '8289:178709'
SECTION = 'Mobile · Section blocks'
SECTION_ID = ''  # filled on first run

JS = HELPERS + "\nvar log = [];\n" + r"""
async function go(){
  log = [];
  await loadVars(); loadStyles();
  const page = await figma.getNodeByIdAsync(__PAGE__);
  const iconPage = (await figma.getNodeByIdAsync('2035:2184')).children.filter(function (c) { return c.name === 'Phosphor Icons'; })[0];
  const ICON = {};
  for (const s of iconPage.children) if (s.type === 'COMPONENT_SET') ICON[s.name] = s;

  const FF = await figma.getNodeByIdAsync('8073:42809');
  const BTN = await figma.getNodeByIdAsync('2048:5766');
  const TAG = await figma.getNodeByIdAsync('2062:96');
  const AV = await figma.getNodeByIdAsync('2064:140');
  const SEG = await figma.getNodeByIdAsync('2078:5526');

  let wrap = page.children.filter(function (c) { return c.type === 'SECTION' && c.name === __SECTION__; })[0];
  if (!wrap) { wrap = figma.createSection(); wrap.name = __SECTION__; page.appendChild(wrap); wrap.x = -1849; wrap.y = 1000; }
  for (const c of wrap.children.slice()) c.remove();

  // ---------- small helpers ----------
  const tag = function (parent, props, label) {
    const i = inst(parent, TAG, props);
    if (i && label) { const t = i.findOne(function (n) { return n.type === 'TEXT'; }); if (t) t.characters = label; }
    return i;
  };
  const button = function (parent, props, label, grow) {
    const b = inst(parent, BTN, props);
    if (!b) return null;
    if (grow) { try { b.layoutSizingHorizontal = 'FILL'; } catch (e) {} }
    const t = b.findOne(function (n) { return n.type === 'TEXT'; });
    if (t && label) t.characters = label;
    return b;
  };
  const select = function (parent, value) {
    const f = inst(parent, FF, { Type: 'Select', State: 'Default', Size: '40px' });
    if (!f) return null;
    f.layoutSizingHorizontal = 'FILL';
    const ts = f.findAll(function (n) { return n.type === 'TEXT'; });
    const star = ts.filter(function (t) { return t.name === 'Required' || t.characters === '*'; });
    const body = ts.filter(function (t) { return star.indexOf(t) < 0; });
    star.forEach(function (t) { t.visible = false; });
    const lr = f.children.filter(function (c) { return c.name === 'label-row'; })[0];
    if (lr) lr.visible = false;
    if (body[1]) body[1].characters = value;
    return f;
  };
  const card = function (parent, name, opt) {
    const o = opt || {};
    const c = frame(parent, name, { w: o.w || 345, h: o.h || 100, layout: 'VERTICAL', radius: o.r === undefined ? 12 : o.r, fill: o.fill || 'Background/Surface', stroke: o.stroke === false ? null : 'Border/Default', pt: o.pt === undefined ? 16 : o.pt, pb: o.pb === undefined ? 16 : o.pb, pl: o.pl === undefined ? 16 : o.pl, pr: o.pr === undefined ? 16 : o.pr, gap: o.gap === undefined ? 8 : o.gap, primary: 'AUTO', main: o.main });
    if (o.grow) c.layoutGrow = 1;
    return c;
  };
  const meta = function (parent, iconName, label) {
    const r = frame(parent, 'Meta · ' + label, { w: 60, h: 20, layout: 'HORIZONTAL', gap: 4, align: 'CENTER' });
    icon(r, ICON[iconName], 16, 'Regular', 'Text/Secondary');
    text(r, label, 'Body/body-S 400', 'Text/Secondary');
    return r;
  };
  const block = function (i, name, caption) {
    const cap = text(wrap, caption, 'Body/body-S 500', 'Text/Secondary');
    cap.name = 'Caption · ' + name;
    cap.x = 40 + i * 441; cap.y = 24;
    const b = frame(wrap, name, { w: 393, h: 100, layout: 'VERTICAL', fill: 'Background/Page', pt: 24, pb: 24, pl: 24, pr: 24, gap: 16, primary: 'AUTO', counter: 'FIXED' });
    b.x = 40 + i * 441; b.y = 52;
    return b;
  };
  const heading = function (parent, chars, centred) {
    const t = text(parent, chars, 'Title/display-sm', 'Text/Primary', { fillWidth: true });
    if (centred) t.textAlignHorizontal = 'CENTER';
    return t;
  };
  const bodyText = function (parent, chars, centred, token) {
    const t = text(parent, chars, 'Body/body-M 400', token || 'Text/Secondary', { fillWidth: true });
    if (centred) t.textAlignHorizontal = 'CENTER';
    return t;
  };

  // ======================= A · danh sách vị trí =======================
  const A = block(0, 'Block A · Danh sách vị trí', 'A · Danh sách vị trí (ref: Open positions)');
  heading(A, 'Vị trí đang tuyển', true);
  bodyText(A, 'Cùng xây dựng hệ thống điều hành chuỗi cung ứng cho hàng nghìn doanh nghiệp Việt Nam.', true);
  select(A, 'Tất cả phòng ban');
  const jobs = [
    ['Thiết kế sản phẩm', 'Chuyên viên Thiết kế Sản phẩm', 'Tìm người có 2–3 năm kinh nghiệm, làm chủ luồng dữ liệu phức tạp trên nền tảng web.', { Style: 'Soft', Color: 'Purple', Type: 'Rounded', Size: 'Small' }, 'Design', 'Đà Nẵng', 'Toàn thời gian'],
    ['Kỹ thuật phần mềm', 'Kỹ sư Front-end', 'Xây dựng bảng điều khiển thời gian thực cho hơn 4.000 lô hàng mỗi ngày.', { Style: 'Soft', Color: 'Blue', Type: 'Rounded', Size: 'Small' }, 'Software', 'Remote', 'Toàn thời gian'],
    ['Chăm sóc khách hàng', 'Chuyên viên Thành công Khách hàng', 'Đồng hành cùng nhà cung cấp trong 90 ngày đầu tiên sử dụng nền tảng.', { Style: 'Soft', Color: 'Green', Type: 'Rounded', Size: 'Small' }, 'CX', 'Đà Nẵng', 'Toàn thời gian'],
    ['Kinh doanh', 'Quản lý Kinh doanh Khu vực', 'Phụ trách nhóm khách hàng doanh nghiệp tại miền Trung và Tây Nguyên.', { Style: 'Soft', Color: 'Orange', Type: 'Rounded', Size: 'Small' }, 'Sales', 'Hà Nội', 'Toàn thời gian']
  ];
  for (const j of jobs) {
    const c = card(A, 'Job · ' + j[1], { gap: 12 });
    const inner = frame(c, 'Content', { w: 313, h: 60, layout: 'VERTICAL', gap: 4, primary: 'AUTO' });
    const top = frame(inner, 'Top', { w: 313, h: 20, layout: 'HORIZONTAL', align: 'CENTER', main: 'SPACE_BETWEEN' });
    text(top, j[0], 'Body/body-S 500', 'Text/Secondary');
    tag(top, j[3], j[4]);
    text(inner, j[1], 'Title/title-sm', 'Text/Primary', { fillWidth: true });
    bodyText(inner, j[2]);
    const m = frame(c, 'Meta', { w: 313, h: 20, layout: 'HORIZONTAL', gap: 12, align: 'CENTER' });
    meta(m, 'MapPin', j[5]);
    meta(m, 'Clock', j[6]);
  }
  button(A, { Type: 'Neutral', State: 'Default', 'Button Size': '40px', 'Only Icon': 'false' }, 'Xem tất cả vị trí', true);

  // ======================= B · 3 bước =======================
  const B = block(1, 'Block B · 3 bước', 'B · 3 bước thiết lập (ref: Set up in 3 steps)');
  tag(B, { Style: 'Soft', Color: 'Default', Type: 'Rounded', Size: 'Medium' }, 'Nhanh · gọn · an toàn');
  heading(B, 'Thiết lập và kiểm soát trong 3 bước');
  bodyText(B, 'Đồng bộ vận đơn, chứng từ và thanh toán về một màn hình duy nhất.');
  const link = frame(B, 'Link', { w: 200, h: 40, layout: 'HORIZONTAL', gap: 8, align: 'CENTER' });
  const linkBtn = button(link, { Type: 'Ghost', State: 'Default', 'Button Size': '40px', 'Only Icon': 'false' }, 'Bắt đầu miễn phí');
  if (linkBtn) { linkBtn.paddingLeft = 0; linkBtn.paddingRight = 0; }
  const steps = [
    ['01', 'Tạo tài khoản', 'Đăng ký trong 2 phút, kết nối tài khoản ngân hàng hoặc thẻ doanh nghiệp.', 'Chart/Series/01'],
    ['02', 'Tự động hoá vận hành', 'Đặt quy tắc duyệt đơn, nhắc hạn chứng từ và theo dõi tiến độ lô hàng.', 'Chart/Series/03'],
    ['03', 'Nhìn thấy tăng trưởng', 'Bảng điều khiển hợp nhất giúp bạn thấy chi phí, thời gian và hiệu suất.', 'Chart/Series/04']
  ];
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    const sc = card(B, 'Step · ' + s[0], { gap: 12 });
    const row = frame(sc, 'Row', { w: 313, h: 48, layout: 'HORIZONTAL', gap: 12, align: 'MIN' });
    text(row, s[0], 'Title/title-lg', s[3]);
    const col = frame(row, 'Text', { w: 200, h: 48, layout: 'VERTICAL', gap: 4, primary: 'AUTO' });
    col.layoutGrow = 1;
    text(col, s[1], 'Body/body-S 500', 'Text/Tertiary', { fillWidth: true });
    text(col, s[2], 'Body/body-M 500', 'Text/Primary', { fillWidth: true });
    if (i < steps.length - 1) {
      const conn = frame(B, 'Connector', { w: 345, h: 24, layout: 'VERTICAL', align: 'CENTER', main: 'CENTER' });
      const chip = frame(conn, 'Chip', { w: 24, h: 24, layout: 'VERTICAL', align: 'CENTER', main: 'CENTER', radius: 12, fill: 'Background/Surface', stroke: 'Border/Default' });
      icon(chip, ICON['CaretDoubleDown'], 14, 'Regular', 'Text/Secondary');
    }
  }
  const foot = text(B, 'Từ thiết lập đến vận hành, tất cả trong vài phút.', 'Body/body-S 400', 'Text/Tertiary', { fillWidth: true });
  foot.textAlignHorizontal = 'CENTER';

  // ======================= C · feature + stat card =======================
  const C = block(2, 'Block C · Feature + stat', 'C · Feature + stat card (ref: Why it matters)');
  const media = frame(C, 'Media', { w: 345, h: 100, layout: 'VERTICAL', radius: 16, fill: 'Background/Surface Subtle', pt: 12, pb: 12, pl: 12, pr: 12, gap: 8, primary: 'AUTO' });
  const mediaTop = frame(media, 'Media Top', { w: 321, h: 40, layout: 'HORIZONTAL', align: 'CENTER', main: 'MIN' });
  const mIcon = frame(mediaTop, 'Icon', { w: 40, h: 40, layout: 'VERTICAL', align: 'CENTER', main: 'CENTER', radius: 12, fill: 'Background/Surface' });
  icon(mIcon, ICON['ChartBar'], 16, 'Fill', 'Text/Primary');
  const stat = card(media, 'Stat card', { w: 321, pt: 12, pb: 12, pl: 12, pr: 12, gap: 8, r: 12 });
  const stRow = frame(stat, 'Head', { w: 297, h: 28, layout: 'HORIZONTAL', gap: 8, align: 'CENTER' });
  icon(stRow, ICON['ChartBar'], 16, 'Regular', 'Text/Primary');
  const stTitle = frame(stRow, 'Text', { w: 100, h: 20, layout: 'HORIZONTAL', align: 'CENTER' });
  stTitle.layoutGrow = 1;
  text(stTitle, 'Phân tích vận hành', 'Body/body-S 500', 'Text/Primary');
  button(stRow, { Type: 'Ghost', State: 'Default', 'Button Size': '28px', 'Only Icon': 'false' }, 'Chi tiết');
  text(stat, '12 lô hàng', 'Title/title-sm', 'Text/Primary');
  text(stat, 'Hoàn thành trong quý này', 'Body/body-S 400', 'Text/Secondary');
  const chartRow = frame(stat, 'Chart', { w: 297, h: 48, layout: 'HORIZONTAL', gap: 4, align: 'MAX', main: 'MAX' });
  const bars = [18, 30, 46, 24, 38, 14];
  for (let i = 0; i < bars.length; i++) {
    const bar = frame(chartRow, 'Bar ' + (i + 1), { w: 8, h: bars[i], radius: 2, fill: i % 2 === 0 ? 'Chart/Series/01' : 'Chart/Series/01 Soft' });
  }
  const ppl = frame(stat, 'People', { w: 297, h: 24, layout: 'HORIZONTAL', gap: 8, align: 'CENTER' });
  const avWrap = frame(ppl, 'Avatars', { w: 56, h: 24 });
  const colors = ['Violet', 'Blue', 'Emerald'];
  for (let i = 0; i < 3; i++) {
    const a = inst(avWrap, AV, { Type: 'Initial', Color: colors[i], Size: 'XS' });
    if (a) { a.resize(24, 24); a.x = i * 16; a.y = 0; }
  }
  text(ppl, '26 người tham gia', 'Body/body-S 400', 'Text/Secondary');

  tag(C, { Style: 'Soft', Color: 'Blue', Type: 'Rounded', Size: 'Medium' }, 'Vì sao quan trọng');
  heading(C, 'Biến dữ liệu vận hành thành lợi thế cạnh tranh');
  bodyText(C, 'Theo dõi tiến độ lô hàng, đo hiệu suất nhà cung cấp và ra quyết định bằng số liệu thật.');
  const checks = ['Theo dõi tiến độ theo thời gian thực', 'So sánh hiệu suất giữa các nhà cung cấp', 'Phát hiện sớm lô hàng có rủi ro', 'Chuẩn hoá quy trình giữa các chi nhánh'];
  for (const ck of checks) {
    const r = frame(C, 'Check · ' + ck, { w: 345, h: 24, layout: 'HORIZONTAL', gap: 8, align: 'CENTER' });
    icon(r, ICON['CheckCircle'], 16, 'Fill', 'Text/Primary');
    text(r, ck, 'Body/body-M 400', 'Text/Primary', { fillWidth: true });
  }
  button(C, { Type: 'Outline', State: 'Default', 'Button Size': '40px', 'Only Icon': 'false' }, 'Đặt lịch tư vấn', true);

  // ======================= D · hero + CTA + social proof =======================
  const D = block(3, 'Block D · Hero + CTA', 'D · Hero + CTA + social proof (ref: banking hero)');
  const ann = frame(D, 'Announcement', { w: 345, h: 40, layout: 'HORIZONTAL', gap: 8, align: 'CENTER', radius: 12, fill: 'Brand/Subtle', pl: 12, pr: 12 });
  tag(ann, { Style: 'Soft', Color: 'Blue', Type: 'Rounded', Size: 'Small' }, 'MỚI');
  const annText = frame(ann, 'Text', { w: 200, h: 20, layout: 'HORIZONTAL', align: 'CENTER' });
  annText.layoutGrow = 1;
  text(annText, 'Đa tiền tệ đã sẵn sàng cho mọi tài khoản.', 'Body/body-S 400', 'Text/Primary');
  icon(ann, ICON['X'], 14, 'Regular', 'Text/Tertiary');
  const brandRow = frame(D, 'Brand row', { w: 345, h: 40, layout: 'HORIZONTAL', align: 'CENTER', main: 'SPACE_BETWEEN' });
  const brand = frame(brandRow, 'Wordmark', { w: 140, h: 28, layout: 'HORIZONTAL', gap: 8, align: 'CENTER' });
  const glyph = frame(brand, 'Glyph', { w: 28, h: 28, layout: 'VERTICAL', align: 'CENTER', main: 'CENTER', radius: 8, fill: 'Brand/Default' });
  icon(glyph, ICON['Waveform'], 16, 'Fill', 'Text/Primary');
  text(brand, 'HẢI VÂN', 'Title/title-sm', 'Text/Primary');
  icon(brandRow, ICON['List'], 24, 'Regular', 'Text/Primary');
  tag(D, { Style: 'Soft', Color: 'Default', Type: 'Rounded', Size: 'Medium' }, 'MỚI · Nâng cấp ngay');
  heading(D, 'Tiết kiệm thời gian, kiểm soát từng lô hàng.');
  bodyText(D, 'Từ chứng từ, vận đơn đến thanh toán — Hải Vân gom mọi thứ về một nơi để bạn tập trung vào tăng trưởng.');
  const ctaRow = frame(D, 'CTAs', { w: 345, h: 40, layout: 'HORIZONTAL', gap: 8 });
  const b1 = button(ctaRow, { Type: 'Primary', State: 'Default', 'Button Size': '40px', 'Only Icon': 'false' }, 'Bắt đầu miễn phí', true);
  const b2 = button(ctaRow, { Type: 'Outline', State: 'Default', 'Button Size': '40px', 'Only Icon': 'false' }, 'Liên hệ tư vấn', true);

  // mini app preview
  const preview = card(D, 'App preview', { gap: 12, pt: 12, pb: 12, pl: 12, pr: 12, r: 16 });
  const st = frame(preview, 'Status', { w: 321, h: 16, layout: 'HORIZONTAL', align: 'CENTER', main: 'SPACE_BETWEEN' });
  text(st, '9:41', 'Body/body-S 500', 'Text/Primary');
  const stIcons = frame(st, 'Icons', { w: 52, h: 16, layout: 'HORIZONTAL', gap: 4, align: 'CENTER' });
  icon(stIcons, ICON['CellSignalFull'], 14, 'Fill', 'Text/Primary');
  icon(stIcons, ICON['WifiHigh'], 14, 'Fill', 'Text/Primary');
  icon(stIcons, ICON['BatteryFull'], 14, 'Fill', 'Text/Primary');
  const topBar = frame(preview, 'Top bar', { w: 321, h: 32, layout: 'HORIZONTAL', gap: 12, align: 'CENTER' });
  const av = inst(topBar, AV, { Type: 'Initial', Color: 'Orange', Size: 'XS' });
  if (av) av.resize(28, 28);
  const spacer = frame(topBar, 'Spacer', { w: 20, h: 8 });
  spacer.layoutGrow = 1;
  icon(topBar, ICON['MagnifyingGlass'], 16, 'Regular', 'Text/Primary');
  icon(topBar, ICON['DotsThree'], 16, 'Regular', 'Text/Primary');
  const greet = frame(preview, 'Greeting', { w: 321, h: 36, layout: 'HORIZONTAL', gap: 8, align: 'CENTER' });
  icon(greet, ICON['SealCheck'], 16, 'Fill', 'Text/Primary');
  const gcol = frame(greet, 'Text', { w: 200, h: 36, layout: 'VERTICAL', gap: 4, primary: 'AUTO' });
  gcol.layoutGrow = 1;
  text(gcol, 'Nguyễn Thuỳ Linh', 'Body/body-S 500', 'Text/Primary');
  text(gcol, 'Chào buổi sáng, 3 lô hàng cần duyệt', 'Body/body-S 400', 'Text/Secondary');
  button(preview, { Type: 'Primary', State: 'Default', 'Button Size': '32px', 'Only Icon': 'false' }, 'Điều chuyển hàng', true);
  const segRow = frame(preview, 'Segments', { w: 321, h: 28, layout: 'HORIZONTAL' });
  const seg = inst(segRow, SEG, { Style: 'Secondary', Size: 'Small', Shape: 'Round' });
  if (seg) { seg.resize(321, 28); const lab = ['Tổng quan', 'Lô hàng', 'Chứng từ']; const ts = seg.findAll(function (n) { return n.type === 'TEXT'; }); ts.forEach(function (t, i) { if (lab[i]) t.characters = lab[i]; }); }
  const tile = frame(preview, 'Card tile', { w: 321, h: 60, layout: 'HORIZONTAL', gap: 12, align: 'CENTER', radius: 12, fill: 'Background/Surface Subtle', pl: 12, pr: 12 });
  icon(tile, ICON['Package'], 16, 'Regular', 'Text/Primary');
  const tcol = frame(tile, 'Text', { w: 140, h: 36, layout: 'VERTICAL', gap: 4, primary: 'AUTO' });
  tcol.layoutGrow = 1;
  text(tcol, 'HV-2041 · Cà phê Robusta', 'Body/body-S 500', 'Text/Primary');
  text(tcol, '18,5 tấn · Đà Nẵng', 'Body/body-S 400', 'Text/Secondary');
  tag(tile, { Style: 'Soft', Color: 'Green', Type: 'Rounded', Size: 'Small' }, 'Active');

  // logo grid
  const logos = [['Globe', 'Tân Cảng'], ['Truck', 'Mekong Foods'], ['Package', 'An Phú'], ['Buildings', 'Bình Phước'], ['Cube', 'Đà Nẵng Port'], ['Hexagon', 'Sài Gòn Logistics']];
  const grid = frame(D, 'Logo grid', { w: 345, h: 194, layout: 'VERTICAL', gap: 1, fill: 'Border/Default', radius: 12, clip: true });
  for (let r = 0; r < 3; r++) {
    const row = frame(grid, 'Row ' + (r + 1), { w: 345, h: 64, layout: 'HORIZONTAL', gap: 1, fill: 'Border/Default' });
    for (let c = 0; c < 2; c++) {
      const l = logos[r * 2 + c];
      const cell = frame(row, 'Logo · ' + l[1], { w: 172, h: 64, layout: 'HORIZONTAL', gap: 8, align: 'CENTER', main: 'CENTER', fill: 'Background/Surface' });
      cell.layoutGrow = 1;
      icon(cell, ICON[l[0]], 16, 'Regular', 'Text/Secondary');
      text(cell, l[1], 'Body/body-M 500', 'Text/Secondary');
    }
  }

  wrap.resize(40 + 4 * 441 + 40, 1000);
  return { section: wrap.id, blocks: wrap.children.filter(function (c) { return c.type === 'FRAME'; }).map(function (c) { return c.name + ' ' + c.id + ' ' + Math.round(c.width) + 'x' + Math.round(c.height); }), log: log };
}
"""


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--file-key', required=True)
    p.add_argument('--session', required=True)
    a = p.parse_args()
    code = JS.replace('__PAGE__', json.dumps(PAGE)).replace('__SECTION__', json.dumps(SECTION))
    ok, txt = fb.use_figma(a.session, a.file_key, code, 'mobile section blocks')
    print(txt[:2500])
