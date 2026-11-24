// rename-apply.js — body dán vào use_figma. Đổi tên layer theo map id → name.
// Luật an toàn: references/layer-naming.md §8. Chạy DRY_RUN = true trước, xem skipped, rồi mới apply.
// KHÔNG dùng script này để đổi tên variant property trong component set — việc đó thuộc ds-component-builder.

const DRY_RUN = true;
const ALLOW_VARIANT_RENAME = false; // đổi tên biến thể bên trong set làm mangle tên → để false

const RENAME_MAP = [
  // { id: '123:456', name: 'Header' },
];

// --- helper ----------------------------------------------------------------
const DONE_MARK_RE = /\u2705/; // ✅ chỉ user được dùng / đổi
const isInsideInstance = (n) => {
  let p = n.parent;
  while (p) { if (p.type === 'INSTANCE') return true; p = p.parent; }
  return false;
};
const isForeign = (n) => {
  if (n.type === 'INSTANCE') return n.mainComponent ? n.mainComponent.remote === true : false;
  if (n.type === 'COMPONENT') return n.remote === true;
  return false;
};
const validName = (s) =>
  typeof s === 'string' &&
  s.trim().length > 0 &&
  s.length <= 120 &&
  !/[\r\n\t]/.test(s);

// --- chạy ------------------------------------------------------------------
const applied = [];
const skipped = [];
const affectsInstances = [];
const snapshot = [];

for (const item of RENAME_MAP) {
  const { id, name } = item || {};
  if (!id || !validName(name)) { skipped.push({ ...item, reason: 'invalid entry (id/name)' }); continue; }

  const node = await figma.getNodeByIdAsync(id);
  if (!node) { skipped.push({ id, name, reason: 'node not found' }); continue; }

  const before = node.name;
  snapshot.push({ id, type: node.type, before, after: name });

  if (before === name) { skipped.push({ id, name, reason: 'unchanged' }); continue; }
  if (node.type === 'PAGE' && DONE_MARK_RE.test(before)) {
    skipped.push({ id, before, name, reason: 'user-approved page (✅) — chỉ user được đổi' });
    continue;
  }
  if (isForeign(node)) {
    skipped.push({ id, before, name, reason: 'library asset — không đổi tên' });
    continue;
  }
  if (isInsideInstance(node)) {
    skipped.push({ id, before, name, reason: 'inside instance — sẽ tạo override, không đổi' });
    continue;
  }
  if (!ALLOW_VARIANT_RENAME && node.type === 'COMPONENT' && node.parent && node.parent.type === 'COMPONENT_SET') {
    skipped.push({ id, before, name, reason: 'variant trong set — dùng ds-component-builder, không rename ở đây' });
    continue;
  }
  if (!ALLOW_VARIANT_RENAME && node.type === 'COMPONENT_PROPERTY') {
    skipped.push({ id, before, name, reason: 'component property — không rename ở đây' });
    continue;
  }
  if (node.type === 'COMPONENT' || node.type === 'COMPONENT_SET') {
    affectsInstances.push({ id, before, name });
  }

  if (!DRY_RUN) node.name = name;
  applied.push({ id, type: node.type, before, after: name });
}

return {
  dryRun: DRY_RUN,
  requested: RENAME_MAP.length,
  applied: applied.length,
  skipped: skipped.length,
  appliedList: applied,
  skippedList: skipped,
  affectsInstances,
  snapshot,
  note: DRY_RUN
    ? 'DRY_RUN = true: chưa đổi tên nào. Kiểm skippedList + affectsInstances rồi đặt DRY_RUN = false để apply.'
    : 'Đã đổi tên. Chạy lại audit-naming.js và báo trước → sau.',
};
