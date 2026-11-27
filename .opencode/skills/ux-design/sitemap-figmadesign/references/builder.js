// Sitemap diagram builder — dán vào use_figma.
// Placeholder do scripts/sitemap_plan.py thay: __SPACE__ __SCREEN__ __PROTO__ __TAG__ __LEAD__ __PLAN__ __LEADTEXT__
// Trả về số liệu để tự kiểm (screens / connectors / chips / lỗi).

const CFG = {
  spaceId: "__SPACE__",
  screenMasterId: "__SCREEN__",
  protoConnId: "__PROTO__",     // 1 connector mẫu trong file — BẮT BUỘC, figma.createConnector không tồn tại
  tagMasterId: "__TAG__",       // component Tag cho chip filter/section
  leadId: "__LEAD__",           // text node mẫu để clone header/legend (giữ đúng text style của file)
  leadText: "__LEADTEXT__",
  plan: __PLAN__,
};

const space = await figma.getNodeByIdAsync(CFG.spaceId);
if (!space) throw new Error("space không tồn tại: " + CFG.spaceId);
const screenMaster = await figma.getNodeByIdAsync(CFG.screenMasterId);
const tagMaster = CFG.tagMasterId ? await figma.getNodeByIdAsync(CFG.tagMasterId) : null;
const lead = CFG.leadId ? await figma.getNodeByIdAsync(CFG.leadId) : null;
const sec = space.parent;
const heading = sec.findOne(n => n.name === "Container/Heading");

// 0. connector mẫu: clone ra SECTION + trỏ 2 đầu vào node bền TRƯỚC khi dọn space,
//    nếu để nguyên trong space thì xoá Screen là Figma xoá luôn connector mẫu (clone sau sẽ lỗi).
const protoSrc = CFG.protoConnId ? await figma.getNodeByIdAsync(CFG.protoConnId)
                                 : space.children.find(n => n.type === "CONNECTOR");
if (!protoSrc) throw new Error("không có connector mẫu — figma.createConnector không tồn tại");
const protoConn = protoSrc.clone();
sec.appendChild(protoConn);
if (heading && lead) {
  protoConn.connectorStart = { endpointNodeId: heading.id, magnet: "RIGHT" };
  protoConn.connectorEnd = { endpointNodeId: lead.id, magnet: "LEFT" };
}
protoConn.visible = false;
const stroke = JSON.parse(JSON.stringify(protoConn.strokes));

// 1. dọn space — connector tự bị xoá khi xoá node 2 đầu ⇒ phải try/catch
for (const c of [...space.children]) { try { c.remove(); } catch (e) {} }
space.layoutMode = "NONE";
space.clipsContent = false;
space.resize(CFG.plan.space.w, CFG.plan.space.h);

// 2. heading + lead của section (nếu có)
if (CFG.leadText) {
  const oldLead = lead || space.parent.findOne(n => n.name === "Lead");
  if (oldLead) {
    const font = oldLead.fontName;
    try { await figma.loadFontAsync(font); } catch (e) {}
    oldLead.characters = CFG.leadText;
  }
  const head = sec.findOne(n => n.name === "Container/Heading");
  if (head) head.resize(CFG.plan.space.w, head.height);
  const div = sec.findOne(n => n.name === "Divider");
  if (div) div.resize(CFG.plan.space.w, 0);
  sec.resize(CFG.plan.space.w + 200, 314 + CFG.plan.space.h + 40);
}

// 3. Screen instances
const by = {};
const warn = [];
// tag = nhãn PHÂN LOẠI (Main · List · Detail · Login · Section · Dialog · Toast · Popup)
for (const n of CFG.plan.nodes) {
  const inst = screenMaster.createInstance();
  space.appendChild(inst);
  const t = inst.findOne(x => x.type === "TEXT" && x.name === "Tên màn hình");
  if (t) t.characters = n.label;
  const tag = inst.findOne(x => x.type === "INSTANCE" && x.name === "Tag");
  if (tag) {
    const lab = tag.findOne(x => x.type === "TEXT" && x.name === "label");
    if (lab) lab.characters = n.type || "Detail";
  }
  inst.resize(n.w, n.h);
  inst.x = n.x; inst.y = n.y;
  inst.name = "Screen · " + n.label;
  by[n.code || n.label] = inst;   // plan dùng `code`, không phải `key`
  if (t && t.height > 25) warn.push({ node: n.key, textHeight: Math.round(t.height) });
}

// 4. chip filter / section (Tag master) + header cột + legend (clone Lead để giữ style)
function chip(label, x, y) {
  if (!tagMaster) return 0;
  const c = tagMaster.createInstance();
  space.appendChild(c);
  const lab = c.findOne(x => x.type === "TEXT" && x.name === "label");
  if (lab) lab.characters = label;
  c.name = "Tag · " + label;
  c.x = x; c.y = y;
  return c.width;
}
for (const c of CFG.plan.chips) chip(c.label, c.x, c.y);

function note(txt, x, y) {
  if (!lead) return;
  const t = lead.clone();
  space.appendChild(t);
  t.textAutoResize = "WIDTH_AND_HEIGHT";
  t.characters = txt;
  t.x = x; t.y = y;
  t.name = "Label · " + txt.slice(0, 24);
}
for (const h of CFG.plan.headers) note(h.label, h.x, h.y);
if (CFG.plan.legend) note(CFG.plan.legend, 16, CFG.plan.space.h - 34);

// 5. connector — clone mẫu rồi trỏ lại 2 đầu; ưu tiên RIGHT → LEFT để elbow gọn
// magnet theo vị trí — KHÔNG hard-code RIGHT→LEFT:
//   đích sang phải            → RIGHT → LEFT   (ngang, arrowhead chạm cạnh trái)
//   đích sang trái            → LEFT  → RIGHT
//   cùng cột, đích ở DƯỚI     → RIGHT → RIGHT  (bracket phải, không cắt hộp ở giữa)
//   cùng cột, đích ở TRÊN     → TOP   → BOTTOM (cắm thẳng lên, không chui qua hộp)
function magnets(a, b) {
  if (b.x - a.x > 40) return ["RIGHT", "LEFT"];
  if (a.x - b.x > 40) return ["LEFT", "RIGHT"];
  if (b.y > a.y) return ["RIGHT", "RIGHT"];
  return ["TOP", "BOTTOM"];
}

function link(a, b, dashed, m1, m2) {
  const c = protoConn.clone();
  space.appendChild(c);
  c.visible = true;
  if (!m1 || !m2) [m1, m2] = magnets(a, b);   // DSL ghi "magnet A>B" khi cần ghi đè
  c.connectorStart = { endpointNodeId: a.id, magnet: m1 };
  c.connectorEnd = { endpointNodeId: b.id, magnet: m2 };
  c.connectorLineType = "ELBOWED";
  c.cornerRadius = 24;
  c.strokeWeight = 2;
  c.strokes = JSON.parse(JSON.stringify(stroke));
  c.connectorStartStrokeCap = "NONE";
  c.connectorEndStrokeCap = "ARROW_EQUILATERAL";
  c.dashPattern = dashed ? [6, 6] : [];
  c.name = dashed ? "Connector/Link chéo" : "Connector";
  return c;
}
const bad = [];
for (const e of CFG.plan.edges) {
  if (!by[e.from] || !by[e.to]) { bad.push(e); continue; }
  link(by[e.from], by[e.to], !!e.dashed, e.m1, e.m2);
}

try { protoConn.remove(); } catch (e) {}
const conns = space.children.filter(n => n.type === "CONNECTOR");
return {
  section: { id: sec.id, w: Math.round(sec.width), h: Math.round(sec.height) },
  space: { w: Math.round(space.width), h: Math.round(space.height), kids: space.children.length },
  screens: Object.keys(by).length,
  chips: CFG.plan.chips.length,
  conns: conns.length,
  orphan: conns.filter(c => !c.connectorStart || !c.connectorEnd).length,
  badEdges: bad,
  warn,
};
