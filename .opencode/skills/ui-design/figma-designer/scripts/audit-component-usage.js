// audit-component-usage.js — đo việc dùng master thay vì tự dựng. Dán body vào `use_figma`.
// Sửa ROOT_ID trước khi chạy. ROOT_ID có thể là page, section, frame.
// Không tự kết luận: trả số + danh sách offender để chấm blocker theo components-first.md §4.

const ROOT_ID = '0:0';   // ← page/section cần đo

// Tên node bị coi là "phần tử có master" — chỉ dùng cho node KHÔNG phải instance.
const RESERVED = /^(Chip|Tag|Badge|Tab|Button|Card|Cell|HeaderCell|Input|Select|Checkbox|Radio|Toggle|Nav|Sidebar)\b[\/·]/;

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

const all = root.findAll ? root.findAll(() => true) : [];

// 1) Instance đang dùng, gom theo master
const byMaster = {};
for (const n of all) {
  if (n.type !== 'INSTANCE') continue;
  let main = null;
  try { main = await n.getMainComponentAsync(); } catch (e) { main = null; }
  const key = main ? `${main.name} (${main.id})` : 'unresolved';
  byMaster[key] = (byMaster[key] || 0) + 1;
}

// 2) Phần tử tự dựng nhưng mang tên dành riêng cho component
//    (dấu hiệu rõ nhất của việc dựng tay thay vì dùng master)
const handBuilt = all
  .filter((n) => (n.type === 'FRAME' || n.type === 'GROUP') && RESERVED.test(n.name || ''))
  .filter((n) => !inInstance(n))
  .map((n) => ({ id: n.id, name: n.name, type: n.type, w: Math.round(n.width), h: Math.round(n.height) }));

// 3) Frame lá "giống chip" không có master: 1 text con + radius > 0 + có fill
const chipLike = all
  .filter((n) => n.type === 'FRAME' && n.cornerRadius && n.cornerRadius > 0)
  .filter((n) => !inInstance(n))
  .filter((n) => {
    const kids = n.children || [];
    return kids.length === 1 && kids[0].type === 'TEXT' && n.width < 260 && n.height < 60;
  })
  .map((n) => ({ id: n.id, name: n.name, w: Math.round(n.width), h: Math.round(n.height) }));

const instanceCount = Object.values(byMaster).reduce((a, b) => a + b, 0);
const covered = instanceCount + handBuilt.length;

return {
  ROOT_ID,
  instanceCount,
  byMaster,
  handBuilt,
  handBuiltCount: handBuilt.length,
  chipLikeCount: chipLike.length,
  chipLike: chipLike.slice(0, 40),
  instanceCoverage: covered ? +(instanceCount / covered).toFixed(3) : null,
  // handBuiltCount > 0 ở nhóm đã có master = blocker (components-first.md §4)
};
