// audit-semantic-colors.js — đo 6 nhóm màu ngữ nghĩa + Soft Tint + 10% accent + 3 cấp chữ.
// Dán body vào `use_figma`. Sửa ROOT_ID trước khi chạy (page, section, frame).
// Ngưỡng theo design-system/references/semantic-color-roles.md §8.

const ROOT_ID = '0:0';
const BANNED_TAG_COLORS = /^(Yellow|Brown)$/;

const root = await figma.getNodeByIdAsync(ROOT_ID);
if (!root) return { error: 'node not found', ROOT_ID };

// ---- variable lookup (cache, resolve hết alias) ----
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const cache = new Map();
for (const c of cols) {
  for (const id of c.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(id);
    if (v) cache.set(v.id, v);
  }
}
const nameOf = (id) => (cache.get(id) || {}).name || id;

// ---- helpers ----
const inInstance = (n) => {
  let p = n.parent;
  while (p) { if (p.type === 'INSTANCE') return true; p = p.parent; }
  return false;
};
const paints = (n) => {
  const out = [];
  for (const key of ['fills', 'strokes']) {
    const arr = n[key];
    if (!arr || arr === figma.mixed) continue;
    for (const p of arr) {
      if (p.visible === false) continue;
      if (p.type && p.type !== 'SOLID') continue;
      out.push({ key, p, token: p.boundVariables && p.boundVariables.color
        ? nameOf(p.boundVariables.color.id) : 'raw' });
    }
  }
  return out;
};
const area = (n) => (n.width || 0) * (n.height || 0);

const all = 'findAll' in root ? root.findAll(() => true) : [];
const scope = [root, ...all];
const top = scope.filter((n) => !inInstance(n));

// ---- 1. Tag: kiểu + màu bị cấm ----
const tags = scope.filter((n) => n.type === 'INSTANCE' && /^Tag\b/.test(n.name));
const tagStyle = {}, tagColor = {};
const solidSemantic = [], solidChrome = [], bannedTags = [];
for (const t of tags) {
  const cp = t.componentProperties || {};
  const styleKey = Object.keys(cp).find((k) => /^Style/.test(k));
  const colorKey = Object.keys(cp).find((k) => /^Color/.test(k));
  const st = styleKey ? cp[styleKey].value : null;
  const co = colorKey ? cp[colorKey].value : null;
  tagStyle[st] = (tagStyle[st] || 0) + 1;
  tagColor[co] = (tagColor[co] || 0) + 1;
  if (st === 'Solid') {
    // Solid + màu nghĩa = khối màu rực (cấm). Solid + Default = chrome (được).
    if (co && co !== 'Default') solidSemantic.push({ id: t.id, name: t.name, color: co });
    else solidChrome.push({ id: t.id, name: t.name, color: co });
  }
  if (co && BANNED_TAG_COLORS.test(co)) bannedTags.push({ id: t.id, name: t.name, color: co, style: st });
}

// ---- 2. paint thô trên frame màn (ngoài instance) ----
const rawPaints = [];
for (const n of top) {
  if (n.type === 'SECTION') continue; // section chỉ là khung canvas, không phải UI
  if (!['FRAME', 'TEXT', 'RECTANGLE', 'VECTOR', 'ELLIPSE', 'LINE'].includes(n.type)) continue;
  for (const p of paints(n)) {
    if (p.token === 'raw') rawPaints.push({ id: n.id, name: n.name, key: p.key });
  }
}

// ---- 3. accent area + số bậc brand ----
const rootArea = area(root) || 1;
let accentArea = 0;
const brandSteps = new Set();
const accentNodes = [];
for (const n of scope) {
  if (!('width' in n)) continue;
  let hit = false;
  for (const p of paints(n)) {
    if (/^Brand\//.test(p.token)) { hit = true; brandSteps.add(p.token); }
  }
  if (hit) { accentArea += area(n); accentNodes.push({ id: n.id, name: n.name }); }
}

// ---- 4. ba cấp chữ ----
const LEVELS = /^Text\/(Primary|Secondary|Tertiary)$/;
const levelCount = { 'Text/Primary': 0, 'Text/Secondary': 0, 'Text/Tertiary': 0, other: 0, raw: 0 };
const otherTextTokens = {};
const textOnPage = [];
for (const n of top) {
  if (n.type !== 'TEXT') continue;
  const f = (n.fills || []).find((x) => x.visible !== false);
  if (!f) continue;
  const t = f.boundVariables && f.boundVariables.color ? nameOf(f.boundVariables.color.id) : 'raw';
  if (LEVELS.test(t)) {
    levelCount[t]++;
    if (t === 'Text/Tertiary') {
      // nền gần nhất có fill
      let p = n.parent, bg = null;
      while (p) { const ps = p.fills && p.fills !== figma.mixed && p.fills[0]; if (ps) { bg = ps.boundVariables && ps.boundVariables.color ? nameOf(ps.boundVariables.color.id) : 'raw'; break; } p = p.parent; }
      if (bg === 'Background/Page') textOnPage.push({ id: n.id, name: n.name });
    }
  } else if (t === 'raw') levelCount.raw++;
  else { levelCount.other++; otherTextTokens[t] = (otherTextTokens[t] || 0) + 1; }
}

// ---- 5. trạng thái chỉ bằng màu ----
const colorOnly = [];
const SEMANTIC = /^(Alert|Status|Components\/Tag)\//;
for (const n of top) {
  if (!['FRAME', 'RECTANGLE', 'ELLIPSE'].includes(n.type)) continue;
  const hit = paints(n).some((p) => SEMANTIC.test(p.token));
  if (!hit) continue;
  const hasText = 'findAll' in n ? n.findAll((c) => c.type === 'TEXT' && c.characters.trim().length > 0).length > 0 : false;
  if (!hasText) colorOnly.push({ id: n.id, name: n.name });
}

const pass =
  solidSemantic.length === 0 && bannedTags.length === 0 && rawPaints.length === 0 &&
  Math.round((accentArea / rootArea) * 100) <= 10 && brandSteps.size <= 3 &&
  textOnPage.length === 0 && levelCount.raw === 0;

return {
  root: { id: root.id, name: root.name },
  verdict: pass ? 'PASS' : 'FAIL',
  solidSemanticTagCount: solidSemantic.length,
  solidChromeTagCount: solidChrome.length,
  bannedColorCount: bannedTags.length,
  rawPaintCount: rawPaints.length,
  accentAreaPct: Math.round((accentArea / rootArea) * 100),
  brandStepsUsed: brandSteps.size,
  brandSteps: [...brandSteps],
  textLevels: levelCount,
  textTertiaryOnPage: textOnPage.length,
  colorOnlyStateCount: colorOnly.length,
  otherTextTokens,
  detail: {
    tagStyle, tagColor,
    solidSemantic: solidSemantic.slice(0, 20),
    solidChrome: solidChrome.slice(0, 20),
    bannedTags: bannedTags.slice(0, 20),
    rawPaints: rawPaints.slice(0, 20),
    accentNodes: accentNodes.slice(0, 30),
    colorOnly: colorOnly.slice(0, 20),
    textOnPage: textOnPage.slice(0, 20),
  },
};
