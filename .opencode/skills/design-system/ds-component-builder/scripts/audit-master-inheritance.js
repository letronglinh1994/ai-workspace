// audit-master-inheritance.js — body dán vào `use_figma`.
// Trả lời đúng một câu: LỖI NẰM Ở COMPONENT GỐC HAY CHỈ Ở INSTANCE?
// Sửa COMPONENT_ID trước khi chạy. Không tự kết luận thay người đọc.

const COMPONENT_ID = '0:0';        // ← component hoặc component set cần đo
const CREATE_TEST_INSTANCE = true; // true: tạo instance mới, so với master, rồi xoá
const MAX_INSTANCES = 40;          // trần số instance quét (tránh quá tải)
const MAX_LIST = 20;               // trần node liệt kê mỗi nhóm

const root = await figma.getNodeByIdAsync(COMPONENT_ID);
if (!root) return { error: 'node not found', COMPONENT_ID };
if (root.type !== 'COMPONENT' && root.type !== 'COMPONENT_SET') {
  return { error: 'not a component / component set', type: root.type };
}

const masters = root.type === 'COMPONENT_SET' ? root.children.filter((c) => c.type === 'COMPONENT') : [root];

const styleOf = (t) => (t.textStyleId === figma.mixed ? 'MIXED' : t.textStyleId || null);
const textsIn = (n) => (n.findAllWithCriteria ? n.findAllWithCriteria({ types: ['TEXT'] }) : n.findAll((x) => x.type === 'TEXT'));

// ---------- 1. master ----------
const masterDefects = [];
let masterText = 0;
for (const m of masters) {
  for (const t of textsIn(m)) {
    masterText += 1;
    if (!styleOf(t) || styleOf(t) === 'MIXED') {
      masterDefects.push({ variant: m.name, id: t.id, name: t.name, chars: (t.characters || '').slice(0, 24), size: typeof t.fontSize === 'number' ? t.fontSize : null });
    }
  }
}

// ---------- 2. instance: đếm override theo loại field ----------
const pages = figma.root.children.filter((p) => p.type === 'PAGE');
let scanned = 0;
const perInstance = [];
const fieldTotals = {};
let suspectInstances = 0;
let contentOverrideCount = 0;

const masterIds = new Set(masters.map((m) => m.id));
const isOurComponent = (inst) => {
  let c = inst.mainComponent;
  while (c) {
    if (masterIds.has(c.id)) return true;
    c = c.parent;
  }
  return false;
};

for (const page of pages) {
  if (scanned >= MAX_INSTANCES) break;
  const insts = page.findAllWithCriteria({ types: ['INSTANCE'] }).filter(isOurComponent);
  for (const inst of insts) {
    if (scanned >= MAX_INSTANCES) break;
    scanned += 1;
    const ov = inst.overrides || [];
    const fields = {};
    for (const o of ov) {
      for (const f of o.overriddenFields || []) fields[f] = (fields[f] || 0) + 1;
    }
    for (const [f, n] of Object.entries(fields)) fieldTotals[f] = (fieldTotals[f] || 0) + n;
    // loại (b): nội dung dữ liệu riêng từng instance → hợp lệ
    const hasContent = (fields['characters'] || 0) > 0;
    // loại (a): đổi paint/style nhưng không đổi nội dung
    const paintOrStyle =
      (fields['fills'] || 0) + (fields['strokes'] || 0) + (fields['textStyleId'] || 0) + (fields['fontSize'] || 0) + (fields['fontName'] || 0);
    const suspect = paintOrStyle > 0 && !hasContent;
    if (suspect) suspectInstances += 1;
    contentOverrideCount += hasContent ? 1 : 0;
    if (perInstance.length < MAX_LIST) {
      perInstance.push({
        page: page.name,
        id: inst.id,
        name: inst.name,
        overrideNodes: ov.length,
        fields,
        classify: suspect ? 'A · nghi override bẩn' : hasContent ? 'B · nội dung riêng' : 'C · sạch/property',
      });
    }
  }
}

// ---------- 3. instance mới: bằng chứng kế thừa ----------
let fresh;
if (CREATE_TEST_INSTANCE) {
  const target = masters[0];
  const tmp = [];
  try {
    const inst = target.createInstance();
    tmp.push(inst);
    const rows = [];
    const mt = textsIn(target);
    const it = textsIn(inst);
    const n = Math.min(mt.length, it.length);
    for (let i = 0; i < n; i += 1) {
      rows.push({
        masterTextId: mt[i].id,
        chars: (mt[i].characters || '').slice(0, 20),
        masterStyle: styleOf(mt[i]),
        freshStyle: styleOf(it[i]),
        pass: styleOf(mt[i]) === styleOf(it[i]),
      });
    }
    const paintRows = [];
    const unboundFills = [];
    const mFills = target.findAllWithCriteria ? target.findAllWithCriteria({ types: ['FRAME', 'RECTANGLE', 'ELLIPSE', 'VECTOR'] }) : [];
    const iFills = inst.findAllWithCriteria ? inst.findAllWithCriteria({ types: ['FRAME', 'RECTANGLE', 'ELLIPSE', 'VECTOR'] }) : [];
    const pn = Math.min(mFills.length, iFills.length);
    for (let i = 0; i < pn; i += 1) {
      const mf = mFills[i].fills && mFills[i].fills[0];
      const if_ = iFills[i].fills && iFills[i].fills[0];
      if (!mf || mf.type !== 'SOLID') continue;
      const mbv = mf.boundVariables && mf.boundVariables.color ? mf.boundVariables.color.id : null;
      const ibv = if_ && if_.type === 'SOLID' && if_.boundVariables && if_.boundVariables.color ? if_.boundVariables.color.id : null;
      // fill thô ở master = bypass token, cũng là lỗi gốc
      if (!mbv) {
        unboundFills.push({ node: mFills[i].name, hex: mf.color });
        continue;
      }
      paintRows.push({ node: mFills[i].name, masterVar: mbv, freshVar: ibv, pass: mbv === ibv });
    }
    fresh = {
      from: { id: target.id, name: target.name },
      text: { checked: rows.length, failed: rows.filter((r) => !r.pass).length, rows: rows.slice(0, MAX_LIST) },
      paint: { checked: paintRows.length, failed: paintRows.filter((r) => !r.pass).length, rows: paintRows.slice(0, MAX_LIST) },
      unboundMasterFills: { count: unboundFills.length, rows: unboundFills.slice(0, MAX_LIST) },
    };
  } catch (e) {
    fresh = { error: String(e) };
  } finally {
    for (const t of tmp) t.remove();
  }
}

let verdict;
if (masterDefects.length > 0) verdict = 'FAIL — lỗi ở master, phải sửa ở gốc';
else if (!fresh) verdict = 'CHƯA KIỂM — bật CREATE_TEST_INSTANCE để lấy bằng chứng instance mới';
else if (fresh.error) verdict = 'CHƯA KIỂM ĐƯỢC — không tạo được instance mới';
else if (fresh.unboundMasterFills && fresh.unboundMasterFills.count > 0) verdict = 'FAIL — master có fill thô chưa bind token';
else if (fresh.text.failed === 0 && fresh.paint.failed === 0) verdict = 'PASS — master đúng, instance mới kế thừa';
else verdict = 'FAIL — master đúng nhưng instance mới không kế thừa';

return {
  root: { id: root.id, name: root.name, type: root.type, variants: masters.length },
  master: {
    textNodes: masterText,
    unstyled: masterDefects.length,
    offenders: masterDefects.slice(0, MAX_LIST),
    truncated: Math.max(0, masterDefects.length - MAX_LIST),
  },
  instances: {
    scanned,
    truncatedAt: scanned >= MAX_INSTANCES ? MAX_INSTANCES : null,
    suspectTypeA: suspectInstances,
    contentTypeB: contentOverrideCount,
    fieldTotals,
    samples: perInstance,
  },
  freshInstance: fresh || 'skipped (CREATE_TEST_INSTANCE = false)',
  verdict,
  note: 'Loại A = override bẩn phải reset. Loại B = nội dung riêng từng instance, hợp lệ nếu style đến từ master.',
};
