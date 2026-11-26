// audit-icon-props.js — đo việc dùng ký tự thay icon + property set không ăn. Dán body vào `use_figma`.
// Sửa ROOT_ID trước khi chạy. Ngưỡng theo design-system/references/component-properties.md §6.

const ROOT_ID = '0:0';           // page / section / frame
const INCLUDE_INSTANCES = true;  // phải true: ký tự thay icon thường nằm TRONG instance

const GLYPH_ONLY = /^[\s✔✓✕✖⚠❌➖→←↑↓├└│┌┐┘┬┴┼?]+$/;

const root = await figma.getNodeByIdAsync(ROOT_ID);
if (!root) return { error: 'node not found', ROOT_ID };

const inInstance = (n) => {
  let p = n.parent;
  while (p) { if (p.type === 'INSTANCE') return true; p = p.parent; }
  return false;
};
const ownerInstance = (n) => {
  let p = n.parent;
  while (p) {
    if (p.type === 'INSTANCE') return p;
    p = p.parent;
  }
  return null;
};

const texts = 'findAll' in root ? root.findAll((n) => n.type === 'TEXT') : [];
const scope = texts.filter((t) => INCLUDE_INSTANCES || !inInstance(t));

// text chỉ gồm ký tự biểu tượng → gần chắc là icon gõ tay
const glyphIcon = scope
  .filter((t) => GLYPH_ONLY.test((t.characters || '').trim()) && (t.characters || '').trim().length > 0)
  .map((t) => {
    const owner = ownerInstance(t);
    return {
      id: t.id,
      chars: t.characters,
      instance: owner ? owner.name : null,
      instanceId: owner ? owner.id : null,
    };
  });

// instance có property icon nhưng boolean đang tắt
const iconCapable = [];
for (const n of 'findAll' in root ? root.findAll((x) => x.type === 'INSTANCE') : []) {
  const cp = n.componentProperties || {};
  const keys = Object.keys(cp);
  const iconBools = keys.filter((k) => /^(Icon Left|Icon Right|Show Icon)/i.test(k));
  if (!iconBools.length) continue;
  const on = iconBools.some((k) => cp[k].value === true);
  if (!on) iconCapable.push({ id: n.id, name: n.name, props: iconBools.map((k) => `${k.replace(/#.*$/, '')}=false`) });
}

const iconInstances = ('findAll' in root ? root.findAll((x) => x.type === 'INSTANCE') : [])
  .filter((n) => /icon/i.test(n.name || '')).length;

return {
  ROOT_ID,
  textCount: scope.length,
  glyphIconCount: glyphIcon.length,      // ngưỡng 0
  glyphIcon: glyphIcon.slice(0, 40),
  iconInstances,                          // nên > 0 nếu board có biểu tượng
  instancesWithIconOff: iconCapable.length,
  iconOffSample: iconCapable.slice(0, 20),
};
