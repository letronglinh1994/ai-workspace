// audit-doc.js — body dán vào use_figma. So 1 trang tài liệu với trang mẫu đã duyệt.
// Sửa DOC_ID + TEMPLATE_ID trước khi chạy. Chỉ đọc, không sửa.

const DOC_ID = '0000:0000';       // frame tài liệu cần audit
const TEMPLATE_ID = '0000:0000';  // frame mẫu đã được user duyệt

const doc = await figma.getNodeByIdAsync(DOC_ID);
const tpl = await figma.getNodeByIdAsync(TEMPLATE_ID);
if (!doc || !tpl) return { error: 'doc or template not found', DOC_ID, TEMPLATE_ID };

const all = [doc, ...doc.findAll(() => true)];
const inInstance = (n) => { let p = n.parent; while (p) { if (p.type === 'INSTANCE') return true; p = p.parent; } return false; };

const texts = all.filter((n) => n.type === 'TEXT' && !inInstance(n));
const instances = all.filter((n) => n.type === 'INSTANCE');
const frames = all.filter((n) => n.type === 'FRAME');

// section heuristic: direct children that are frames taller than 200
const sections = (node) => node.children.filter((c) => c.type === 'FRAME').map((c) => ({ id: c.id, name: c.name, w: Math.round(c.width), h: Math.round(c.height) }));

const placeholderRe = /\[AI viết content\]|^(Label|Text|Title|Value|Content|Heading)$/i;
const placeholders = texts.filter((t) => placeholderRe.test(t.characters.trim())).map((t) => ({ id: t.id, chars: t.characters.slice(0, 40) }));

const noStyle = texts.filter((t) => !t.textStyleId).map((t) => ({ id: t.id, name: t.name, chars: t.characters.slice(0, 40) }));

// dark twin: sibling frame in the same page whose name contains "· Dark" and shares doc name
const darkTwins = doc.parent ? doc.parent.children.filter((n) => n.type === 'FRAME' && /·\s*Dark/i.test(n.name)).map((n) => ({ id: n.id, name: n.name })) : [];

const sizes = {};
for (const t of texts) if (typeof t.fontSize === 'number') sizes[t.fontSize] = (sizes[t.fontSize] || 0) + 1;

const tplSections = sections(tpl);
const docSections = sections(doc);

return {
  doc: { id: doc.id, name: doc.name, w: Math.round(doc.width), h: Math.round(doc.height) },
  template: { id: tpl.id, name: tpl.name, w: Math.round(tpl.width), h: Math.round(tpl.height) },
  widthMatch: Math.abs(doc.width - tpl.width) <= 2,
  sectionCount: { doc: docSections.length, template: tplSections.length, match: docSections.length === tplSections.length },
  sections: { doc: docSections, template: tplSections },
  counts: { instances: instances.length, frames: frames.length, texts: texts.length },
  typography: { missingStyle: noStyle.length, missingStyleSample: noStyle.slice(0, 15), sizes },
  content: { placeholders },
  darkTwin: { count: darkTwins.length, sample: darkTwins.slice(0, 5) },
  pageMarker: { name: doc.parent ? doc.parent.name : null, isAiMarked: doc.parent ? /^\(AI\)/.test(doc.parent.name) : false },
  note: 'So số liệu rồi kết luận theo ui-audit §4.3. Instance phải phủ đủ Type/Size của component — script không tự biết danh sách variant.',
};
