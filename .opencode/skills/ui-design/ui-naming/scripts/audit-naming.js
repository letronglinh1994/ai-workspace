// audit-naming.js — body dán vào use_figma. Đo tỉ lệ đặt tên layer theo
// .opencode/skills/design-system/references/layer-naming.md
// Script CHỈ ĐO. Kết luận PASS/FAIL và severity do người đọc chấm (§10 của reference).

const SCOPE = { type: 'page', id: '' }; // 'page' | 'node' | 'file'
// Kiểm mã màn (<Code> <Tên màn>) chỉ bật khi audit page màn hình.
// Page Design System / doc / research mặc định tắt để không báo sai.
const CHECK_SCREEN_CODES = false; // page màn → đặt true; scope là 1 frame màn thì tự bật

// --- chuẩn nhận diện -------------------------------------------------------
const CODE_RE = /^[A-Z]\d+(\.\d+)?\s/;              // "B4 Đặt lịch"
const DEFAULT_RE = /^(Frame|Group|Rectangle|Ellipse|Vector|Line|Polygon|Star|Union|Subtract|Intersect|Exclude|Boolean Operation|Component|Instance|Slice|Image|Mask group|image|Auto Layout|Layer)( \d+)?$/i;
const TEXT_DEFAULT_RE = /^Text( \d+)?$/i;            // "Label"/"Value" là tên hợp lệ, "Text" thì không
const STATE_IN_NAME_RE = /(Hover|Pressed|Active|Focus|Disabled|Selected|Checked|Default)\b/i;
const EXEMPT_FRAME_RE = /^(Document ·|✔︎|✕|\(AI\)|Template\b|UX Research|↳)/;
// Page không phải màn sản phẩm → miễn kiểm mã màn (Design System, doc, research, draft…)
const SCREEN_CODE_SKIP_RE = /(design system|component|foundation|guildeline|guiline|guideline|\bdoc\b|icon|typography|colou?r|palette|research|template|draft|test|block|card|dialog|pattern)/i;
const DONE_MARK_RE = /\u2705/;                        // ✅ chỉ user được dùng
const AI_MARK_RE = /(\u2714|\u2715|✔|✕|\(AI\))/;

// --- lấy scope -------------------------------------------------------------
let root;
if (SCOPE.type === 'node') {
  root = await figma.getNodeByIdAsync(SCOPE.id);
  if (!root) return { error: 'node not found', SCOPE };
} else if (SCOPE.type === 'file') {
  const pages = figma.root.children.filter((n) => n.type === 'PAGE');
  const out = [];
  for (const p of pages) out.push({ page: p.name, id: p.id, result: await measure(p) });
  return {
    scope: { type: 'file', pages: pages.length },
    pages: out,
    note: 'Mỗi page đo riêng. Cộng số liệu trước khi chấm điểm.',
  };
} else {
  root = figma.currentPage;
}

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
const chain = (n) => {
  const names = [];
  let p = n.parent;
  while (p && names.length < 4) { names.unshift(p.name); p = p.parent; }
  return names.join(' / ');
};

async function measure(scopeRoot) {
  const all = [scopeRoot, ...scopeRoot.findAll(() => true)];
  const outsideInstance = all.filter((n) => !isInsideInstance(n));
  const byType = (t) => all.filter((n) => n.type === t);

  // --- tên mặc định ---------------------------------------------------------
  const defaultNames = outsideInstance
    .filter((n) => n !== scopeRoot)
    .filter((n) => DEFAULT_RE.test(n.name.trim()) || (n.type === 'TEXT' && TEXT_DEFAULT_RE.test(n.name.trim())))
    .map((n) => ({ id: n.id, type: n.type, name: n.name, parent: chain(n) }));

  const shapeNamed = outsideInstance
    .filter((n) => /^(Rectangle|Ellipse|Vector|Line|Polygon|Star|Union|Subtract)( \d+)?$/i.test(n.name.trim()))
    .map((n) => ({ id: n.id, type: n.type, name: n.name, parent: chain(n) }));

  const imageAuto = outsideInstance
    .filter((n) => /^(image|Image|Mask group)( \d+)?$/i.test(n.name.trim()))
    .map((n) => ({ id: n.id, type: n.type, name: n.name, parent: chain(n) }));

  // --- component / set ------------------------------------------------------
  const components = byType('COMPONENT');
  const sets = byType('COMPONENT_SET');
  // biến thể nằm trong set: tên do property sinh ra ("Type=Primary, State=Hover") → không chấm như component độc lập
  const standaloneComponents = components.filter((n) => !n.parent || n.parent.type !== 'COMPONENT_SET');
  const noPath = (n) => !n.name.includes('/');
  const stateInName = [...standaloneComponents, ...sets]
    .filter((n) => STATE_IN_NAME_RE.test(n.name))
    .map((n) => ({ id: n.id, type: n.type, name: n.name }));

  // --- frame màn (con trực tiếp của scope, trừ page) ------------------------
  const ancestorPage = scopeRoot.type === 'PAGE' ? scopeRoot : (() => {
    let p = scopeRoot.parent;
    while (p && p.type !== 'PAGE') p = p.parent;
    return p;
  })();
  const scopeIsFrame = scopeRoot.type === 'FRAME' || scopeRoot.type === 'SECTION';
  const screenCheckActive = (CHECK_SCREEN_CODES || scopeIsFrame) &&
    !(ancestorPage && SCREEN_CODE_SKIP_RE.test(ancestorPage.name));
  const frames = all.filter((n) => n.type === 'FRAME' || n.type === 'SECTION')
    .filter((n) => n.parent === scopeRoot);
  const candidateScreens = scopeIsFrame ? [scopeRoot] : frames;
  const screens = screenCheckActive
    ? candidateScreens.filter((n) => !EXEMPT_FRAME_RE.test(n.name.trim()))
    : [];
  const missingCode = screens
    .filter((n) => !CODE_RE.test(n.name.trim()))
    .map((n) => ({ id: n.id, name: n.name, w: Math.round(n.width), h: Math.round(n.height) }));
  const withCode = screens.length - missingCode.length;

  // --- sibling trùng tên ----------------------------------------------------
  const buckets = new Map();
  for (const n of outsideInstance) {
    if (!['FRAME', 'GROUP', 'COMPONENT', 'COMPONENT_SET'].includes(n.type)) continue;
    if (!n.children || n.children.length === 0) continue;
    const key = (n.parent ? n.parent.id : 'none') + '::' + n.name.trim();
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push({ id: n.id, type: n.type, name: n.name });
  }
  const siblingDuplicates = [...buckets.values()].filter((g) => g.length > 1);

  // --- instance của library bị đổi tên -------------------------------------
  const renamedForeign = byType('INSTANCE')
    .filter((n) => isForeign(n) && n.mainComponent && n.name !== n.mainComponent.name)
    .map((n) => ({ id: n.id, name: n.name, main: n.mainComponent.name }));

  // --- page ---------------------------------------------------------------
  const pages = figma.root.children
    .filter((n) => n.type === 'PAGE')
    .map((p) => ({
      id: p.id,
      name: p.name,
      hasDoneMark: DONE_MARK_RE.test(p.name),
      hasAiMark: AI_MARK_RE.test(p.name),
      isCurrent: p.id === scopeRoot.id,
    }));

  const checked = Math.max(outsideInstance.length - 1, 1);
  const pct = (a, b) => (b ? +(a / b * 100).toFixed(1) : 0);

  return {
    scope: {
      id: scopeRoot.id,
      name: scopeRoot.name,
      type: scopeRoot.type,
      page: ancestorPage ? ancestorPage.name : null,
      nodes: all.length,
      outsideInstance: outsideInstance.length,
    },
    counts: {
      frames: byType('FRAME').length,
      components: components.length,
      componentSets: sets.length,
      instances: byType('INSTANCE').length,
      texts: byType('TEXT').length,
      screens: screens.length,
    },
    metrics: {
      defaultNameRatePct: pct(defaultNames.length, checked),
      screenCheckActive,
      screenCodeCoveragePct: screenCheckActive ? pct(withCode, screens.length) : null,
      componentPathCoveragePct: pct(standaloneComponents.filter((n) => !noPath(n)).length, standaloneComponents.length),
      componentSetPathCoveragePct: pct(sets.filter((n) => !noPath(n)).length, sets.length),
      siblingDuplicateGroups: siblingDuplicates.length,
      stateInLayerName: stateInName.length,
      renamedForeignInstances: renamedForeign.length,
      shapeNamedCount: shapeNamed.length,
      imageAutoNames: imageAuto.length,
    },
    violations: {
      defaultNames: defaultNames.slice(0, 40),
      shapeNamed: shapeNamed.slice(0, 20),
      imageAutoNames: imageAuto.slice(0, 20),
      componentsWithoutPath: standaloneComponents.filter(noPath).slice(0, 20).map((n) => ({ id: n.id, name: n.name })),
      setsWithoutPath: sets.filter(noPath).slice(0, 20).map((n) => ({ id: n.id, name: n.name })),
      screensMissingCode: missingCode.slice(0, 30),
      siblingDuplicates: siblingDuplicates.slice(0, 20),
      stateInLayerName: stateInName.slice(0, 20),
      renamedForeignInstances: renamedForeign.slice(0, 20),
    },
    pages,
    note: 'Ngưỡng + severity: references/layer-naming.md §10. Frame doc/research/AI-mark được miễn kiểm mã màn; page DS/doc/research (SCREEN_CODE_SKIP_RE) trả screenCodeCoveragePct = null thay vì 0.',
  };
}

return await measure(root);
