// audit-screen.js — body dán vào use_figma. Trả metrics của MỘT frame/page.
// Sửa NODE_ID trước khi chạy. Không tự kết luận thay người đọc.

const NODE_ID = '0000:0000'; // ← frame cần audit

const root = await figma.getNodeByIdAsync(NODE_ID);
if (!root) return { error: 'node not found', NODE_ID };

const all = [root, ...root.findAll(() => true)];
const type = (t) => all.filter((n) => n.type === t);
const inInstance = (n) => {
  let p = n.parent;
  while (p) { if (p.type === 'INSTANCE') return true; p = p.parent; }
  return false;
};

// --- structure ---
const frames = type('FRAME');
const emptyFrames = frames.filter((f) => f.children.length === 0 || (f.children.length === 1 && f.children[0].type === 'TEXT' && !f.children[0].characters.trim())).length;
const badNames = all.filter((n) => /^(Frame|Group|Rectangle|Vector|Ellipse|Line) ?\d*$/.test(n.name)).length;
const primaryButtons = all.filter((n) => n.type === 'INSTANCE' && /button/i.test(n.name) && /primary/i.test(n.name)).length;

// --- layout ---
const noAutoLayout = frames.filter((f) => f.layoutMode === 'NONE' && f.children.length > 1 && !inInstance(f)).map((f) => ({ id: f.id, name: f.name, children: f.children.length }));
const overflow = frames
  .filter((f) => f.layoutMode === 'VERTICAL' && f.children.length)
  .filter((f) => {
    const sum = f.children.reduce((s, c) => s + c.height, 0) + f.itemSpacing * (f.children.length - 1) + f.paddingTop + f.paddingBottom;
    return sum > f.height + 1;
  })
  .map((f) => ({ id: f.id, name: f.name, frameH: f.height }));

// --- typography ---
const texts = type('TEXT');
const noStyle = texts
  .filter((t) => !t.textStyleId || t.textStyleId === figma.mixed)
  .map((t) => ({ id: t.id, name: t.name, chars: t.characters.slice(0, 40), inInstance: inInstance(t) }));
const sizes = {};
for (const t of texts) if (typeof t.fontSize === 'number') sizes[t.fontSize] = (sizes[t.fontSize] || 0) + 1;
const offGrid = Object.keys(sizes).map(Number).filter((s) => s % 2 !== 0);

// --- component usage ---
const instances = type('INSTANCE');
const instanceRatio = all.length ? +(instances.length / all.length * 100).toFixed(1) : 0;

// --- paint ---
const paintNodes = all.filter((n) => !inInstance(n) && ('fills' in n) && Array.isArray(n.fills));
const rawFills = [];
for (const n of paintNodes) {
  for (const p of n.fills) {
    if (p.type === 'SOLID' && !(n.boundVariables && n.boundVariables.fills)) {
      const hex = '#' + [p.color.r, p.color.g, p.color.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
      rawFills.push({ id: n.id, name: n.name, hex, opacity: p.opacity ?? 1 });
    }
  }
}

// --- content ---
const placeholderRe = /^(Label|Text|Lorem|Title|Value|Content|Heading|Button)$/i;
const placeholders = texts.filter((t) => placeholderRe.test(t.characters.trim())).map((t) => ({ id: t.id, chars: t.characters }));

// --- touch targets (heuristic: instance tên chứa Button/Icon) ---
const smallTouch = instances
  .filter((n) => /button|icon|checkbox|radio|switch/i.test(n.name))
  .filter((n) => n.width < 44 || n.height < 44)
  .map((n) => ({ id: n.id, name: n.name, w: Math.round(n.width), h: Math.round(n.height) }));

return {
  scope: { id: root.id, name: root.name, w: Math.round(root.width), h: Math.round(root.height) },
  counts: { nodes: all.length, frames: frames.length, instances: instances.length, texts: texts.length, instanceRatioPct: instanceRatio },
  structure: { emptyFrames, badNames, primaryButtons },
  layout: { noAutoLayout: noAutoLayout.slice(0, 20), noAutoLayoutCount: noAutoLayout.length, overflow },
  typography: { missingStyle: noStyle.length, missingStyleMaster: noStyle.filter((t) => !t.inInstance).length, missingStyleInstance: noStyle.filter((t) => t.inInstance).length, missingStyleSample: noStyle.slice(0, 20), sizes, offGridSizes: offGrid },
  paint: { rawFillCount: rawFills.length, rawFillSample: rawFills.slice(0, 20) },
  content: { placeholders },
  a11y: { smallTouchCount: smallTouch.length, smallTouchSample: smallTouch.slice(0, 15) },
  note: 'Script chỉ đo. Contrast ratio + severity phải tính theo references/audit-rubric.md và contrast-adaptive-color.md.',
};
