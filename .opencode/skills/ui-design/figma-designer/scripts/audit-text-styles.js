// audit-text-styles.js — đo text THIẾU text style. Dán body vào `use_figma`.
// Sửa ROOT_ID trước khi chạy. ROOT_ID có thể là page, frame, component hoặc component set.
// Không tự kết luận thay người đọc: trả số + danh sách offender để chấm blocker.

const ROOT_ID = '0:0';            // ← page/frame/component cần đo
const INCLUDE_INSTANCES = false;  // false: chỉ đo master (text trong instance kế thừa style)

const root = await figma.getNodeByIdAsync(ROOT_ID);
if (!root) return { error: 'node not found', ROOT_ID };

const inInstance = (n) => {
  let p = n.parent;
  while (p) {
    if (p.type === 'INSTANCE') return true;
    p = p.parent;
  }
  return false;
};

const texts = root.findAllWithCriteria
  ? root.findAllWithCriteria({ types: ['TEXT'] })
  : root.findAll((n) => n.type === 'TEXT');

const styleIdOf = (t) => (t.textStyleId === figma.mixed ? 'MIXED' : t.textStyleId || null);

const scope = texts.filter((t) => INCLUDE_INSTANCES || !inInstance(t));
const offenders = scope
  .filter((t) => !styleIdOf(t) || styleIdOf(t) === 'MIXED')
  .map((t) => ({
    id: t.id,
    name: t.name,
    chars: (t.characters || '').slice(0, 40),
    size: typeof t.fontSize === 'number' ? t.fontSize : null,
    weight: t.fontName && typeof t.fontName === 'object' ? t.fontName.style : null,
    inInstance: inInstance(t),
  }));

// Gom theo frame/component gần nhất để biết lỗi nằm ở đâu
const groupOf = (t) => {
  let p = t.parent;
  while (p && !['COMPONENT', 'COMPONENT_SET', 'FRAME', 'SECTION', 'PAGE'].includes(p.type)) p = p.parent;
  return p ? `${p.type} · ${p.name}` : '(unknown)';
};

const groups = {};
for (const t of scope) {
  const g = groupOf(t);
  if (!groups[g]) groups[g] = { text: 0, unstyled: 0 };
  groups[g].text += 1;
  if (!styleIdOf(t) || styleIdOf(t) === 'MIXED') groups[g].unstyled += 1;
}
for (const g of Object.keys(groups)) {
  const v = groups[g];
  v.coverage = v.text ? +((100 * (v.text - v.unstyled)) / v.text).toFixed(1) : 100;
}

// Text có style nhưng không dùng được style của file (style bị xoá khỏi library)
const styleIds = [...new Set(scope.map(styleIdOf).filter((s) => s && s !== 'MIXED'))];
const missingStyles = [];
for (const id of styleIds) {
  const st = await figma.getStyleByIdAsync(id);
  if (!st) missingStyles.push(id);
}

const totals = {
  text: scope.length,
  unstyled: offenders.length,
  coverage: scope.length ? +((100 * (scope.length - offenders.length)) / scope.length).toFixed(1) : 100,
};

return {
  root: { id: root.id, name: root.name, type: root.type },
  includeInstances: INCLUDE_INSTANCES,
  totals,
  verdict: totals.unstyled === 0 ? 'PASS' : 'BLOCKER',
  groups,
  missingStyleRefs: missingStyles,
  offenders: offenders.slice(0, 50),
  truncated: Math.max(0, offenders.length - 50),
};
