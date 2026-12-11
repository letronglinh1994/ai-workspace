// audit-mobile-screen.js — đo một hoặc nhiều màn mobile GSV. Dán body vào use_figma.
// Sửa FRAME_IDS trước khi chạy (id frame 393, hoặc id section chứa nhiều frame 393).
// Ngưỡng theo .opencode/skills/ui-design/gsv-mobile/SKILL.md §12.
//
// Lưu ý khi đọc kết quả:
// - spacingOffScale bỏ qua INSTANCE (kế thừa từ master, sửa ở master chứ không sửa instance).
// - radiusOffScale chấp nhận mọi r ≥ nửa cạnh ngắn (pill) → 24 trên khối 48, 100, 999, 9999 đều đạt.
// - rawFill/rawStroke KHÔNG bỏ qua INSTANCE: fill/stroke gán thô trên instance vẫn là lỗi.
// - Header chấp nhận cao 56 (frame bọc) hoặc 48 (thân instance); phải là instance của HEADER_SET_ID.

const FRAME_IDS = ['0:0'];

const HEADER_SET_ID = '10408:66654'; // Header 4 type: Home / Primary / Secondary / Type4
const WIDTH = 393;
const MIN_HEIGHT = 852;
const STATUS_BAR_H = 64;
const HEADER_H = [48, 56];
const FOOTER_H = 88;

const OK_RADII = [0, 8, 12, 16, 20, 32]; // ngoài danh sách này: chỉ đạt nếu là pill (r ≥ nửa cạnh ngắn)
const OK_SPACING = [0, 2, 4, 8, 12, 16, 24];
// Ngoại lệ có ghi nhận: 32 ở padding đáy khối nội dung khi màn có Footer/Actions 88 (đo 3/3 màn Khám bệnh)
const SPACING_EXCEPTIONS = [{ where: 'paddingBottom', v: 32 }];
const isSpacingException = (where, v) => SPACING_EXCEPTIONS.some((e) => e.where === where && e.v === v);
const DEFAULT_NAME = /^(Frame|Group|Rectangle|Ellipse|Text|Line|image|Union|Subtract|Star|Polygon|Component|Slice) ?\d+$/i;
const GLYPH = /[✔✕✓✗⚠→←↑↓├└│┌┐┘┬┴┼]/;

const inInstance = (n) => {
  let p = n.parent;
  while (p) { if (p.type === 'INSTANCE') return true; p = p.parent; }
  return false;
};
const px = (v) => (typeof v === 'number' ? v : null);
const solidPaint = (p) => p && p.type === 'SOLID' && p.visible !== false;
const isPill = (n, r) => r >= Math.min(n.width, n.height) / 2 - 0.5;

function hex(c) {
  if (!c) return null;
  return '#' + [c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

async function auditFrame(frame) {
  const out = {
    id: frame.id,
    name: frame.name,
    width: Math.round(frame.width),
    height: Math.round(frame.height),
    fails: [],
  };
  const fail = (code, detail) => out.fails.push({ code, detail });

  // 1. khung
  if (out.width !== WIDTH) fail('WIDTH', out.width + ' ≠ ' + WIDTH);
  if (out.height < MIN_HEIGHT) fail('HEIGHT', out.height + ' < ' + MIN_HEIGHT);

  // 2. cấu trúc dọc
  const statusBar = frame.findAll((n) => n.name === 'iOS status bar')[0];
  const header = frame.findAll((n) => n.name === 'Header')[0];
  const footer = (frame.children || []).find((c) => /Footer/.test(c.name));
  out.structure = {
    statusBar: statusBar ? Math.round(statusBar.height) : null,
    header: header ? Math.round(header.height) : null,
    headerWidth: header ? Math.round(header.width) : null,
    headerType: header ? header.type : null,
    footer: footer ? Math.round(footer.height) : null,
  };
  if (statusBar && Math.round(statusBar.height) !== STATUS_BAR_H) fail('STATUS_BAR', Math.round(statusBar.height));
  if (!header) fail('NO_HEADER', 'không có node tên Header');
  if (header && HEADER_H.indexOf(Math.round(header.height)) < 0) fail('HEADER_H', Math.round(header.height));

  // 3. header phải là instance của set 4 type
  out.header = null;
  if (header) {
    const mc = header.type === 'INSTANCE' ? header.mainComponent : null;
    const setId = mc && mc.parent ? mc.parent.id : null;
    out.header = {
      isInstance: header.type === 'INSTANCE',
      set: setId,
      variant: mc ? mc.name : null,
      ok: header.type === 'INSTANCE' && setId === HEADER_SET_ID,
    };
    if (!out.header.ok) {
      fail('HEADER_NOT_SET', header.type === 'INSTANCE' ? 'instance của set ' + setId : 'frame tự dựng');
    }
    // màn có CTA ở footer thì phải tắt 2 action trên header
    if (out.header.ok && footer) {
      const props = header.componentProperties || {};
      const actionsOn = Object.keys(props).filter((k) => /Show Action/.test(k) && props[k].value === true);
      out.header.actionsOnWithFooter = actionsOn;
      if (actionsOn.length) fail('HEADER_ACTION_ON_WITH_CTA', actionsOn.join(', '));
    }
  }

  // 4. text thiếu style + ký tự glyph thay icon
  const noStyle = [];
  const glyphs = [];
  const styleUse = {};
  frame.findAll((n) => {
    if (n.type !== 'TEXT' || inInstance(n)) return false;
    const sid = n.textStyleId || '';
    if (!sid) noStyle.push({ id: n.id, name: n.name, text: (n.characters || '').slice(0, 24) });
    else styleUse[sid] = (styleUse[sid] || 0) + 1;
    if (GLYPH.test(n.characters || '') && (n.characters || '').length <= 3) {
      glyphs.push({ id: n.id, name: n.name, text: n.characters });
    }
    return false;
  });
  out.noStyleText = noStyle.length;
  out.noStyleExamples = noStyle.slice(0, 8);
  out.glyphIconCount = glyphs.length;
  out.glyphExamples = glyphs.slice(0, 8);
  if (noStyle.length) fail('NO_TEXT_STYLE', noStyle.length);
  if (glyphs.length) fail('GLYPH_AS_ICON', glyphs.length);

  // 5. màu thô / radius / spacing / tên mặc định
  const rawFill = [];
  const rawStroke = [];
  const radiusOff = [];
  const spacingOff = [];
  const spacingDocumented = [];
  const namesDefault = [];

  frame.findAll((n) => {
    if (inInstance(n)) return false;

    if (n.fills && n.fills !== figma.mixed && Array.isArray(n.fills)) {
      n.fills.forEach((p) => {
        if (solidPaint(p) && !(p.boundVariables && p.boundVariables.color)) {
          rawFill.push({ id: n.id, name: n.name, hex: hex(p.color) });
        }
      });
    }
    if (n.strokes && n.strokes !== figma.mixed && Array.isArray(n.strokes)) {
      n.strokes.forEach((p) => {
        if (solidPaint(p) && !(p.boundVariables && p.boundVariables.color)) {
          rawStroke.push({ id: n.id, name: n.name, hex: hex(p.color) });
        }
      });
    }

    const badRadius = (v) => v !== null && v !== 0 && OK_RADII.indexOf(v) < 0 && !isPill(n, v);
    if (n.cornerRadius === figma.mixed) {
      ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'].forEach((k) => {
        const v = px(n[k]);
        if (badRadius(v)) radiusOff.push({ id: n.id, name: n.name, where: k, r: v });
      });
    } else {
      const r = px(n.cornerRadius);
      if (badRadius(r)) radiusOff.push({ id: n.id, name: n.name, r });
    }

    // spacing: bỏ qua INSTANCE (kế thừa master)
    if (n.type !== 'INSTANCE' && n.layoutMode && n.layoutMode !== 'NONE') {
      const gap = px(n.itemSpacing);
      if (gap !== null && OK_SPACING.indexOf(gap) < 0) spacingOff.push({ id: n.id, name: n.name, where: 'gap', v: gap });
      ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].forEach((k) => {
        const v = px(n[k]);
        if (v === null || OK_SPACING.indexOf(v) >= 0) return;
        if (isSpacingException(k, v)) { spacingDocumented.push({ id: n.id, name: n.name, where: k, v }); return; }
        spacingOff.push({ id: n.id, name: n.name, where: k, v });
      });
    }

    if (DEFAULT_NAME.test(n.name)) namesDefault.push({ id: n.id, name: n.name, type: n.type });
    return false;
  });

  out.rawFill = rawFill.length;
  out.rawStroke = rawStroke.length;
  out.rawExamples = rawFill.concat(rawStroke).slice(0, 8);
  out.defaultLayerNames = namesDefault.length;
  out.defaultNameExamples = namesDefault.slice(0, 8);
  out.radiusOffScale = radiusOff.length;
  out.radiusOffExamples = radiusOff.slice(0, 8);
  out.spacingOffScale = spacingOff.length;
  out.spacingOffExamples = spacingOff.slice(0, 8);
  out.spacingDocumented = spacingDocumented.slice(0, 8);

  if (rawFill.length) fail('RAW_FILL', rawFill.length);
  if (rawStroke.length) fail('RAW_STROKE', rawStroke.length);
  if (namesDefault.length) fail('DEFAULT_LAYER_NAME', namesDefault.length);
  if (radiusOff.length) fail('RADIUS_OFF_SCALE', radiusOff.length);
  if (spacingOff.length) fail('SPACING_OFF_SCALE', spacingOff.length);

  // 6. component dùng thật (đối chiếu components-first)
  const compUse = {};
  frame.findAll((n) => {
    if (n.type !== 'INSTANCE' || !n.mainComponent || inInstance(n)) return false;
    const mc = n.mainComponent;
    const setName = mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent.name : mc.name;
    compUse[setName] = (compUse[setName] || 0) + 1;
    return false;
  });
  out.components = compUse;

  // 7. text style dùng thật
  const styles = {};
  const all = await figma.getLocalTextStylesAsync();
  const byId = {};
  all.forEach((s) => { byId[s.id] = s.name; });
  Object.keys(styleUse).forEach((k) => {
    const nm = byId[k] || 'REMOTE:' + k;
    styles[nm] = (styles[nm] || 0) + styleUse[k];
  });
  out.textStyles = styles;

  out.pass = out.fails.length === 0;
  return out;
}

const results = [];
for (const id of FRAME_IDS) {
  const node = await figma.getNodeByIdAsync(id);
  if (!node) { results.push({ id, error: 'node not found' }); continue; }
  if (node.type === 'SECTION') {
    for (const child of node.children || []) {
      if (child.type === 'FRAME' && Math.round(child.width) === WIDTH) results.push(await auditFrame(child));
    }
  } else {
    results.push(await auditFrame(node));
  }
}

const failsByCode = results.reduce((acc, r) => {
  (r.fails || []).forEach((f) => { acc[f.code] = (acc[f.code] || 0) + 1; });
  return acc;
}, {});

return {
  checked: results.length,
  passed: results.filter((r) => r.pass).length,
  failed: results.filter((r) => r.pass === false).length,
  failsByCode,
  screens: results,
};
