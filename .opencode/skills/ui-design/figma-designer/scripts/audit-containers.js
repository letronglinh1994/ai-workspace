// audit-containers.js — đo nền lồng nhau + clipping. Dán body vào `use_figma`.
// Sửa ROOT_ID trước khi chạy. ROOT_ID: page, section, frame hoặc component.
// Ngưỡng theo design-system/references/background-and-clipping.md §4.

const ROOT_ID = '0:0';
const EXCEPTION = /^(Tag|Badge|Chip|Input|Select|Textarea|Overlay|Scrim|Tooltip|Media|Thumbnail)\b/;

const root = await figma.getNodeByIdAsync(ROOT_ID);
if (!root) return { error: 'node not found', ROOT_ID };

const inInstance = (n) => {
  let p = n.parent;
  while (p) { if (p.type === 'INSTANCE') return true; p = p.parent; }
  return false;
};
const solid = (n) =>
  n.fills && n.fills !== figma.mixed && n.fills.length > 0 && n.fills.some((f) => f.visible !== false);
const tokenOf = (n) => {
  const f = (n.fills || []).find((x) => x.visible !== false) || (n.fills || [])[0];
  if (!f) return null;
  const b = f.boundVariables && f.boundVariables.color;
  if (!b) return 'raw';
  const v = figma.variables.getVariableById(b.id);
  return v ? v.name : b.id;
};

const all = 'findAll' in root ? root.findAll(() => true) : [];
const containers = [root, ...all].filter(
  (n) => ['FRAME', 'SECTION', 'COMPONENT'].includes(n.type) && !inInstance(n)
);

// nền
const filled = containers.filter(solid);
const bgDepth = {};
let maxBgDepth = 0;
const byToken = {};
for (const n of filled) {
  let d = 0, p = n.parent;
  while (p && p !== root) {
    if (['FRAME', 'SECTION'].includes(p.type) && solid(p)) d++;
    p = p.parent;
  }
  bgDepth[n.name] = d;
  if (d > maxBgDepth) maxBgDepth = d;
  const t = tokenOf(n) || 'unknown';
  byToken[t] = (byToken[t] || 0) + 1;
}
const rawFills = filled.filter((n) => tokenOf(n) === 'raw')
  .map((n) => ({ id: n.id, name: n.name }));

// clipping
const clipped = containers.filter((n) => n.clipsContent === true);
const clipDetail = clipped.map((n) => {
  let risk = [];
  if ('findAll' in n) {
    risk = n.findAll((c) =>
      (c.type === 'INSTANCE' || c.type === 'FRAME') &&
      c.strokes && c.strokes !== figma.mixed && c.strokes.length > 0 &&
      c.strokeAlign === 'OUTSIDE'
    ).map((c) => ({ id: c.id, name: c.name }));
  }
  return { id: n.id, name: n.name, outsideStrokeChildren: risk.length, examples: risk.slice(0, 5) };
});

const exceptions = filled.filter((n) => EXCEPTION.test(n.name)).length;

return {
  ROOT_ID,
  filledFrames: filled.length,
  filledExcludingExceptions: filled.length - exceptions,
  maxBgDepth,                    // ngưỡng ≤ 1
  byToken,
  rawFills,                      // ngưỡng 0
  clippedParents: clipped.length, // ngưỡng 0 (trừ mask có chủ đích)
  clipDetail: clipDetail.slice(0, 20),
  outsideStrokeInsideClip: clipDetail.reduce((a, b) => a + b.outsideStrokeChildren, 0), // ngưỡng 0
  deepest: Object.entries(bgDepth).filter(([, d]) => d > 1).slice(0, 20),
};
