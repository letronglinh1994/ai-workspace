// audit-ds.js — body dán vào use_figma. Trả metrics sức khoẻ Design System của file.
// Chỉ đọc. Không sửa. Ngưỡng contrast tính theo references/contrast-adaptive-color.md.

const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const byId = Object.fromEntries(vars.map((v) => [v.id, v]));
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));

const THEMES = cols.find((c) => /themes|color system/i.test(c.name));
const [lm, dm] = THEMES ? THEMES.modes.map((m) => m.modeId) : [undefined, undefined];

const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');

// resolve alias chain within a mode
function resolve(v, modeId, depth = 8) {
  let val = v.valuesByMode[modeId];
  while (val && val.type === 'VARIABLE_ALIAS' && depth-- > 0) {
    const t = byId[val.id];
    if (!t) return null;
    const c = cols.find((k) => k.id === t.variableCollectionId);
    const mid = (c.modes.find((m) => m.modeId === modeId) || c.modes[0]).modeId;
    val = t.valuesByMode[mid];
  }
  return val && val.type === 'COLOR' ? val : (val && val.color ? val : null);
}

const semantic = THEMES ? vars.filter((v) => v.variableCollectionId === THEMES.id && v.resolvedType === 'COLOR') : [];

// 1) semantic tokens that store raw colour instead of an alias
const rawSemanticLight = semantic.filter((v) => {
  const val = v.valuesByMode[lm];
  return val && val.type !== 'VARIABLE_ALIAS';
}).map((v) => v.name);

// 2) dark value equals light value (suspect copy) — skip on-solid/overlay by name hint
const copied = [];
if (THEMES) {
  for (const v of semantic) {
    const a = v.valuesByMode[lm], b = v.valuesByMode[dm];
    if (!a || !b) continue;
    const same = a.type === 'VARIABLE_ALIAS' && b.type === 'VARIABLE_ALIAS' ? a.id === b.id : JSON.stringify(a) === JSON.stringify(b);
    if (same && !/on.?brand|solid|overlay|shadow/i.test(v.name)) {
      const r = resolve(v, lm);
      copied.push({ name: v.name, value: r ? hex(r) : null });
    }
  }
}

// 3) nodes bound directly to primitive collections
const primitiveCols = new Set(cols.filter((c) => c !== THEMES && /colors|primitive|core/i.test(c.name)).map((c) => c.id));
const primitive = {}; let primitiveCount = 0;
for (const page of figma.root.children) {
  for (const n of page.findAll(() => true)) {
    const bv = n.boundVariables; if (!bv) continue;
    for (const k in bv) {
      const list = Array.isArray(bv[k]) ? bv[k] : [bv[k]];
      for (const a of list) {
        if (!a || a.type !== 'VARIABLE_ALIAS') continue;
        const v = byId[a.id]; if (!v) continue;
        if (!primitiveCols.has(v.variableCollectionId)) continue;
        const key = colName[v.variableCollectionId] + ' / ' + v.name;
        primitive[key] = (primitive[key] || 0) + 1; primitiveCount++;
      }
    }
  }
}

// 4) legacy / old-brand names
const legacyRe = /hải vân|hai van|legacy|old|deprecated/i;
const legacyTokens = vars.filter((v) => legacyRe.test(v.name)).map((v) => v.name).slice(0, 40);

// 5) text styles binding coverage (5 fields)
const styles = await figma.getLocalTextStylesAsync();
const FIVE = ['fontFamily', 'fontStyle', 'fontSize', 'lineHeight', 'letterSpacing'];
const styleGaps = styles
  .map((s) => ({ name: s.name, missing: FIVE.filter((f) => !s.boundVariables || !s.boundVariables[f]) }))
  .filter((x) => x.missing.length);

// 6) component sets + variant outliers
const sets = [];
for (const page of figma.root.children) {
  for (const n of page.findAll((x) => x.type === 'COMPONENT_SET')) {
    sets.push({ page: page.name, id: n.id, name: n.name, variants: n.children.length });
  }
}
const variantMedian = sets.length ? sets.map((s) => s.variants).sort((a, b) => a - b)[Math.floor(sets.length / 2)] : 0;
const variantOutliers = sets.filter((s) => s.variants > variantMedian * 6).slice(0, 20);

// 7) duplicate semantic tokens by resolved value (same role, two names)
const byValue = {};
for (const v of semantic) {
  const r = resolve(v, lm); if (!r) continue;
  const key = hex(r);
  byValue[key] = byValue[key] || [];
  byValue[key].push(v.name);
}
const duplicates = Object.entries(byValue).filter(([, names]) => names.length > 1).slice(0, 30)
  .map(([value, names]) => ({ value, tokens: names }));

return {
  collections: cols.map((c) => ({ name: c.name, modes: c.modes.map((m) => m.name), variables: vars.filter((v) => v.variableCollectionId === c.id).length })),
  counts: { variables: vars.length, semanticColor: semantic.length, componentSets: sets.length, textStyles: styles.length },
  issues: {
    semanticRawInsteadOfAlias: rawSemanticLight.length,
    semanticRawSample: rawSemanticLight.slice(0, 25),
    darkEqualsLight: copied.length,
    darkEqualsLightSample: copied.slice(0, 25),
    primitiveBindings: primitiveCount,
    primitiveTop: Object.entries(primitive).sort((a, b) => b[1] - a[1]).slice(0, 20),
    legacyTokens,
    textStylesMissingBindings: styleGaps.length,
    textStylesMissingSample: styleGaps.slice(0, 15),
    variantOutliers,
    duplicateValueTokens: duplicates,
  },
  note: 'Số liệu thô. Kết luận + severity theo references/audit-rubric.md. Contrast tính riêng bằng contrast-adaptive-color.md.',
};
