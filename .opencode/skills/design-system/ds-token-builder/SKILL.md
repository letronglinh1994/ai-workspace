---
name: DS Token Builder
description: Gộp/chuẩn hoá Figma variables về 4 collection Colors, Themes, Typo, Spacing: audit, alias một chiều, rebind toàn file, verify về 0.
---

# DS Token Builder

> **Dùng khi:** Build, restructure and migrate a Figma design-system variable system into a clean 4-collection architecture (primitives / themes / typography / spacing), rebind every node binding from old variables to new ones, bind or unbind variables on text styles (family, weight, size, line-height, letter-spacing), verify zero leftovers, then delete the old collections. Use when a Figma file has scattered, duplicated or legacy variable collections, when primitives and semantic tokens are mixed, when tokens need Light/Dark modes, when text styles must be variable-driven (or must be stripped back to raw values), or when variable bindings must be renamed/re-aliased without changing a single pixel. The type scale itself (sizes, line-heights, tracking) is owned by the `ds-typography` skill.
>
> **Đường dẫn:** `.opencode/skills/design-system/ds-token-builder/SKILL.md` · **Nhóm:** Design System · **Tên gốc:** `ds-token-builder` · **Vai trò:** Variable: 4 collection, alias, rebind toàn file, verify, xoá collection cũ

Restructure Figma variables into four collections, rebind the whole file, and prove nothing broke.

The hard part is never creating variables — it is **rebinding existing nodes**. Figma's plugin API silently ignores some writes and appends bindings instead of replacing them, so a naive rebind pass "succeeds" while 40 % of the file still points at the old collection, and you only find out after deleting it. This skill encodes the target architecture, the working rebind algorithm, and the API traps.

**Jump to:** [text-style variable binding](#binding-variables-into-text-styles--full-recipe) · [unbind / rebind from scratch](#unbind-everything-then-rebind-from-scratch) · [verifying without fooling yourself](#verify-without-fooling-yourself) · [even-integer scale](#normalise-the-scale-to-even-integers) · [node rebind pass](#4-rebind-every-node-binding) · [API traps](#api-traps-these-are-the-ones-that-cost-hours)

**Sibling skill:** the numbers themselves (which px sizes exist, the line-height formula, tracking, and future paragraph spacing between type roles) live in `ds-typography`. This skill only owns *how* those tokens get bound into Figma styles and nodes.

## Target architecture

Exactly four collections. Nothing else.

| Collection | Modes | Content | Naming |
|---|---|---|---|
| `Colors` | `Value` | Primitives only: one scale per hue, 50→950 (+ neutral 0…1000) | `Hue/Step` → `Yellow/500` |
| `Themes` | `Light`, `Dark` | **Every** UI / semantic / component color | `Background/Page`, `Text/Primary`, `Brand/Default`, `Border/Focus`, `Status/Success/Text`, `Data/Series/01`, `Components/Button/Primary/Default/Background`, `Effect/<Hue>/<Step>`, `Legacy/*` |
| `Typo` | one mode **per font family** (`Inter`, `Noto Sans`, …) | Font family, weight, size + line-height, tracking | `Family/Base`, `Weight/…`, `Size/<px>/Size` + `Size/<px>/LineHeight`, `LetterSpacing/…` |
| `Spacing` | `Default` | Spacing / radius / border widths / component sizes | `Scale/xs…section`, `Radius/<name>`, `Radius/Component/<Cmp>`, `Size/<Cmp>/<part>`, `Padding/<Cmp>/<part>`, `Border/Width/<part>` |

Rules:
- **Alias chain is one-directional:** `Themes → Colors`. Typo/Spacing hold raw values (no aliasing).
- No prefixes like `Primitive/`, `Color/`, `Components/` at the collection level — the collection name carries that meaning. (`Components/*` *inside* `Themes` is fine and useful for grouping.)
- A color that a component uses must exist in `Themes`, even if it is a 1:1 copy of a primitive. Nothing in the UI binds to `Colors` directly — effects and gradients included (`Themes/Effect/<Hue>/<Step>`).
- Every legacy / unknown-origin token goes to `Themes/Legacy/*` rather than being deleted. Delete only after the team confirms.
- **A `Themes` variable must set a value for *every* mode.** Aliasing both `Light` and `Dark` to the same `Colors` primitive pins one value into both modes — the token stops flipping and the dark UI silently reuses a light colour (a `#EDEDED` segment track on a `#1A1917` surface). Either alias a mode-aware `Themes` token (`Border/Strong`, `Background/Elevated`) or give each mode its own primitive (`Light → Neutral/150`, `Dark → Neutral/800`). Audit: resolve every `Themes` colour in both modes and flag `light === dark`.
- Generate missing scale steps (e.g. `950`) so every hue has the same ramp.

## Procedure

### 0. Audit before touching anything

Never start from assumptions. Dump the current state and record it as the source of truth:

```js
// use_figma — audit
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const all  = await figma.variables.getLocalVariablesAsync();
const byMode = {};
for (const v of all) for (const m in v.valuesByMode) {
  const val = v.valuesByMode[m];
  const list = Array.isArray(val) ? val : [val];
  for (const x of list) if (x && x.type === 'VARIABLE_ALIAS') {
    const key = v.id + '|' + m;
    byMode[v.id] = byMode[v.id] || 0;
  }
}
return cols.map(c => ({
  name: c.name, id: c.id,
  modes: c.modes.map(m => m.name + ':' + m.modeId),
  vars: all.filter(v => v.variableCollectionId === c.id).length,
  sample: all.filter(v => v.variableCollectionId === c.id).slice(0, 12).map(v => v.name),
}));
```

Also record, per old variable, **how many nodes reference it** — that becomes your migration checklist and your progress metric:

```js
const all = await figma.variables.getLocalVariablesAsync();
const varBy = Object.fromEntries(all.map(v => [v.id, v]));
const counts = {};
for (const p of figma.root.children) {
  for (const n of p.findAll(() => true)) {
    const bv = n.boundVariables; if (!bv) continue;
    for (const k in bv) {
      const list = Array.isArray(bv[k]) ? bv[k] : [bv[k]];
      for (const a of list) if (a && a.type === 'VARIABLE_ALIAS' && varBy[a.id]) {
        const key = varBy[a.id].variableCollectionId + ' :: ' + varBy[a.id].name;
        counts[key] = (counts[key] || 0) + 1;
      }
    }
  }
}
return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 60);
```

Take a **Figma version-history snapshot** (or duplicate the file) before step 5. Variable deletion is not undoable enough to gamble on.

### 1. Build `Colors` (new collection, additive)

Read old primitives, strip `Primitive/` and the brand prefix (`Hải Vân Yellow/500` → `Yellow/500`), create in the new collection. Skip any ramp that is superseded by a newer one — **decide the winner explicitly** and note which tokens shift shade.

Generate derived steps deterministically instead of eyeballing:

```js
// darkest step for a 50–950 ramp: darken the 900 in HSL
function darken(hex, amount) {
  const { h, s, l } = hexToHsl(hex);
  return hslToHex(h, Math.min(1, s * 1.05), Math.max(0, l - amount));
}
// Green 900 #103b00 -> 950 #072000   (amount ~0.03)
```

### 2. Build `Themes` (Light + Dark, aliasing `Colors`)

Resolve each old semantic/component token by **name**, not by its old collection — the same name exists in several places:

```js
const target =
  colorByName[stripPrimitivePrefix(oldVar.name)] ||   // primitives
  themeByName[oldVar.name.replace(/^Color\//, '')];   // semantic

// rebind an alias
nv.setValueForMode(lightMode, figma.variables.createVariableAlias(target));
nv.setValueForMode(darkMode,  figma.variables.createVariableAlias(darkTarget));
```

Traps that bite here:
- Include `Status/*`, `Data/*`, `Accent/*`, `Alert/*` — not just `Color/*`.
- Filter by `resolvedType === 'COLOR'` so stray BOOLEAN/STRING/FLOAT variables in the same collection don't get created as colors.
- Values can be paint-shaped (`{ color: {r,g,b}, opacity }`) — drop `opacity`, keep `r,g,b`.
- Same-name variables across collections must be matched by name **and** expected collection; otherwise a primitive silently aliases a semantic token.
- **Raw hex inside a semantic token** survives silently and breaks the mode switch: a Dark value of `#FDBD06` (previous brand) looks like a theme token but ignores Light/Dark and ships the old brand. Assert every value in `Themes` is a `VARIABLE_ALIAS`.
- **Old-brand residue:** scan the whole `Themes` collection for colours that belong to no ramp in `Colors`. Every hit is a defect — repoint it, do not just note it.
- **Role duplication:** two semantic tokens resolving to the same colour in both modes (e.g. `Brand/Primary` vs `Brand/Default`) will drift on the next edit. Keep one, alias the other, deprecate the loser.

### 3. Build `Typo` and `Spacing`

- Reuse the existing `Spacing` collection id when possible (keeps its node bindings valid for free).
- Rename its old variables instead of recreating: `xxs` → `Scale/xxs`, keeping ids.
- Derive typography from **text styles**, not from the component floats, for the global scale; then add the component-level floats (`Component/Tag/Size`, `Component/Badge/LineHeight`) as separate variables.
- Percent line-heights must be converted to px (`value × size / 100`) or kept consistent with how the text styles store them.
- Radius lives in `Spacing` (`Radius/*`), not in its own collection.
- Assert zero unmapped floats at the end of this step — every old FLOAT should have a new home.

#### Binding variables into text styles — full recipe

A text style is frozen data: its numbers are copied into every layer that uses it. `TextStyle.setBoundVariable(field, variable)` is the one call that turns it into a live token. Supported fields: `fontFamily | fontStyle | fontSize | lineHeight | letterSpacing | paragraphSpacing | paragraphIndent` — **`fontName` is not one of them**, so family and weight are bound as two STRING variables that together reproduce the font.

Run this after the `Typo` collection exists and the [line-height table](../ds-typography/SKILL.md) has been generated. It resolves the shared size tokens, loads fonts, binds all five fields, and throws instead of silently skipping a style:

```js
// use_figma — bind EVERY text style to Typo variables (5 fields, shared size tokens)
const COL = 'Typo';
const cols    = await figma.variables.getLocalVariableCollectionsAsync();
const typoCol = cols.find(c => c.name === COL);
const mode    = typoCol.modes[0].modeId;
const vars    = (await figma.variables.getLocalVariablesAsync())
  .filter(v => v.variableCollectionId === typoCol.id);
const byName  = Object.fromEntries(vars.map(v => [v.name, v]));

const WEIGHT = { Light: 'Weight/Light', Regular: 'Weight/Regular', Medium: 'Weight/Medium',
                 'Semi Bold': 'Weight/Semi Bold', Bold: 'Weight/Bold', 'Extra Bold': 'Weight/Extra Bold' };

for (const t of await figma.getLocalTextStylesAsync()) {
  // fonts must be loaded before any typography write, including the Noto fallbacks
  for (const f of [t.fontName, { family: 'Noto Sans', style: t.fontName.style }])
    try { await figma.loadFontAsync(f); } catch (e) {}

  const px = t.fontSize;
  const plan = [
    ['fontFamily',    byName['Family/Base']],
    ['fontStyle',     byName[WEIGHT[t.fontName.style]]],
    ['fontSize',      byName[`Size/${px}/Size`]],
    ['lineHeight',    byName[`Size/${px}/LineHeight`]],
    ['letterSpacing', byName[t.letterSpacing.value === 0 ? 'LetterSpacing/none' : 'LetterSpacing/tight']],
  ];

  const applied = {};
  for (const [field, v] of plan) {
    if (!v) throw new Error(`no variable for ${field} on ${t.name}`);   // never pass undefined
    t.setBoundVariable(field, v);                                      // replaces, does not append
    applied[field] = v.name;
  }
}
```

Five fields, not three. `fontSize`, `lineHeight` and `letterSpacing` are the numeric ones, but a style is only *fully* tokenised when `fontFamily` and `fontStyle` are bound too — otherwise switching the `Typo` mode re-typesets only part of the system. Every style must end with all five set; assert it:

```js
const FIVE = ['fontFamily', 'fontStyle', 'fontSize', 'lineHeight', 'letterSpacing'];
const ts = await figma.getLocalTextStylesAsync();
return ts.filter(t => FIVE.some(f => !(t.boundVariables || {})[f])).map(t => t.name);
// expect []
```

#### Unbind everything, then rebind from scratch

The fastest way out of a half-migrated typography system is not to repair individual styles — it is to **strip every style back to raw values, confirm nothing moved, then bind once** against the final variable map.

```js
// use_figma — unbind all 5 fields on every text style (values are preserved)
const FIVE = ['fontFamily', 'fontStyle', 'fontSize', 'lineHeight', 'letterSpacing'];
const rows = [];
for (const t of await figma.getLocalTextStylesAsync()) {
  const snap = () => [t.fontName.family, t.fontName.style, t.fontSize, t.lineHeight.value, t.letterSpacing.value].join('|');
  const before = snap();
  for (const f of FIVE) { try { t.setBoundVariable(f, null); } catch (e) {} }
  rows.push({ style: t.name, left: Object.keys(t.boundVariables || {}), moved: before !== snap() });
}
return { stillBound: rows.filter(r => r.left.length), moved: rows.filter(r => r.moved) };
// expect { stillBound: [], moved: [] }
```

- `setBoundVariable(field, null)` **unbinds**; the style keeps the value it was resolving at that moment. Text styles are never deleted by this — the style list is untouched.
- Snapshot the five values before and after and diff. If `moved` is non-empty, the variable disagreed with the style all along and the unbind just revealed it — that is a finding, not a bug.
- Unbinding a **style** does not unbind the **layers** that use it. After this the styles are raw data while thousands of TEXT nodes still carry aliases; say so explicitly in the hand-off, or sweep layers in the same pass.
- This is the right order for a rebuild: `create final variables → unbind all styles → rebind all styles → verify`. Rebinding first and patching the leftovers afterwards is what produces styles that look bound but point at the wrong step.

#### Verify without fooling yourself

The obvious check is circular and will pass on a broken file:

```js
// ✗ WRONG — never use this as a correctness test
if (vn(t.boundVariables.fontSize) !== `Size/${t.fontSize}/Size`) bad.push(t.name);
```

`t.fontSize` *is* the variable's value once bound, so every wrong binding self-validates — and a style with **no** line-height binding at all still passes if the comparison is written loosely. Validate against an **independent expectation** instead:

1. **Presence** — all five fields non-empty for all styles (`FIVE.some(f => !bv[f])` → `[]`).
2. **Expected table** — derive intended size from the style's own role/name (`caption` → 12, `Table/Header` → 12, `Title/display-xl` → 64 …), then assert the bound variable equals `Size/<intended>/Size` / `Size/<intended>/LineHeight`. This catches a style bound to a perfectly valid but *wrong* step.
3. **Pairing** — the size variable's value must equal the line-height variable's group (`Size/12/*` → `12/16`, not `12/14`).
4. **No cross-collection** — every alias a style holds must resolve inside `Typo`; a style bound to a look-alike variable in `Spacing` is the classic silent break.
5. **Values still match** — after binding, `t.fontSize / t.lineHeight.value` must be unchanged from the pre-bind snapshot.

A run that reports `bad: []` from check 1 alone proves nothing; run all five and print the full style → variable table for the human to scan.

For TEXT layers that use no style, bind the node itself — same call, per node, using the variable for its `textStyleId` if it has one, else an exact-value match against `Size/<px>/*`. Use `setRangeBoundVariable`, **never** assign-then-bind (see the trap below):

```js
for (const n of page.findAll(x => x.type === 'TEXT')) {
  if (String(n.id).includes(';')) continue;                 // instance child: rebind the base node instead
  const bv = n.boundVariables || {};
  const len = n.characters.length;
  if (!bv.fontFamily) n.setRangeBoundVariable(0, len, 'fontFamily', byName['Family/Base']);
  if (!bv.fontStyle)  n.setRangeBoundVariable(0, len, 'fontStyle',  byName[WEIGHT[n.fontName.style]]);
  if (!bv.fontSize)   n.setRangeBoundVariable(0, len, 'fontSize',   byName[`Size/${n.fontSize}/Size`]);
}
```

The decisive trap of this whole skill:

> **Assigning a property value on a text node silently DETACHES its text style.** `n.fontSize = n.fontSize` — the very trick used to collapse per-range bindings — sets `textStyleId` to `''`. The pixels stay identical, so nothing looks wrong, but every detached layer stops following its style forever. One careless sweep did this to **30 304 of 30 373** TEXT nodes in a production file, and it cannot be undone through the API (the original `textStyleId` is gone; re-attaching by value matching is ambiguous, since 48 styles collapse to 19 signatures and 7 of those are shared by dozens of styles).
>
> Therefore: **on any text node that has (or should have) a style, never write a value property.** Use `setRangeBoundVariable(0, characters.length, field, variable)` — it replaces the alias in place, works on instance children, and leaves `textStyleId` intact. If you must clear per-range aliases, do it through the ranges, not through the value.

Rules and traps:
- **Load fonts first.** A style whose font is not loaded throws `unloaded font "…". Please call figma.loadFontAsync(...)`. Load `t.fontName` *plus* the fallbacks Figma injects in the same weight: `Noto Sans`, `Noto Sans Symbols`, `Noto Sans Symbols2` — otherwise only the SemiBold/Medium styles fail.
- **Write the exact value before binding.** Binding `lineHeight` converts the style from `PERCENT` to `PIXELS` using the **variable's** value. If the variable holds a rounded int (67) and the style was 104.999 % of 64 (67.2), every line shifts. Set the variable after converting, never before.
- **`fontName` is not bindable — but its two halves are.** `setBoundVariable('fontName', …)` is rejected by the field enum (`Invalid enum value. Expected 'fontFamily' | 'fontSize' | 'fontStyle' | 'fontWeight' | 'letterSpacing' | 'lineHeight' | 'paragraphSpacing' | 'paragraphIndent'`). Bind `fontFamily` (STRING) and `fontStyle` (STRING) instead; together they reproduce the font. Do not conclude "styles don't support family" — that wrong conclusion leaves the family/weight outside the token system.
- **Renaming a variable never touches bindings.** `v.name = 'Size/12/Size'` keeps every style and layer attached, because they store the variable **id**. Use rename freely while settling the naming scheme; only re-create when you must change a variable's *collection* or *type*.
- **`setBoundVariable(field, null)` is the unbind.** No separate API, no style deletion, values preserved. Verify by reading `Object.keys(t.boundVariables)` back — an unbind that silently failed is rare but the check is free.
- **`EffectStyle` has no `setBoundVariable`.** Effects cannot be variable-driven at the style level: bind effects on layers/symbols (`setBoundVariableForEffect`) and keep `Themes/Effect/*` tokens for them.
- **Never pass an unverified variable.** Passing `undefined` fails with the misleading `Cannot call setBoundVariable with a non-variable node`, which reads like "styles are unsupported" when it only means "no such variable". Resolve every var through the collection's name map first.
- **Editing a bound property by hand silently breaks the link.** After migration, change the variable, not the style. Say this in the hand-off.
- **Idempotent by construction:** re-running the recipe re-uses existing variables, rewrites the same values and skips already-bound fields, so it is safe to run again after a partial failure.

#### Normalise the scale to even integers

A token system that mixes `13`, `13.5`, `105 %` and `19.6 px` cannot be reasoned about. Pick one rule and enforce it everywhere: **integer, even, minimum 8**.

```js
const even = (v, min) => {               // 13 -> 14, 11 -> 12, 25.2 -> 26, 6.6 -> 8
  let n = Math.round(v / 2) * 2;
  return min !== undefined && n < min ? min : n;
};
```

Apply it in this order, because each step feeds the next:

1. **Styles → px first.** A style storing `lineHeight: 105 %` has no integer to round until you resolve it: `lhPx = size × percent / 100`. Write the even px into the variable, then bind. After binding, the style *is* pixels — never a percentage.
2. **Variables.** Normalise every FLOAT in `Typo` (`Size/<px>/Size`, `Size/<px>/LineHeight`, `LetterSpacing/*`, `Component/*`). Styles bound to them update automatically; no need to touch the style a second time.
3. **Letter-spacing** belongs in the same collection but rarely needs a variable per size: `LetterSpacing/none` (0) and `LetterSpacing/tight` (−2) cover a whole system. Bind every style to one of them; a style-level number left unbound is the one property still living outside the system.
4. **Unbound layers — bind, don't rewrite.** The instinct is to read the node's value, `even()` it and write it back; on a styled node that write **detaches the text style** (see the detach trap above). Do it only for nodes with `textStyleId === ''`; for everything else bind the matching `Size/<px>/*` variable with `setRangeBoundVariable` and let the token carry the value. Convert `lineHeight: PERCENT` to px, leave `AUTO` alone — `AUTO` is a system behaviour, not a stray value.
5. **Verify** with three counters: odd size, fractional size, non-even line-height. Expect them all to be 0 except nodes inside instances (writes on instance children are silently ignored) — list those instead of pretending they are fixed.

Side effects to accept and mention in the hand-off: bumping `13 → 14` widens auto-layout buttons and can re-flow a component gallery; line-heights converted from `%` to px no longer scale if someone edits a size later (the size is a variable, so that is the intended behaviour).

#### Line-height comes from the size table, not from the designer's mood

Binding is only half the job: the number inside `Size/<px>/LineHeight` must be derived, not hand-picked, or one style ends at 1.4 and the next at 1.15 with no explanation. The **canonical scale and formula are owned by the `ds-typography` skill** — read it before writing any line-height. The contract this skill relies on:

| Rule | Consequence for the token build |
|---|---|
| One `Size/<px>` group per step, containing `…/Size` and `…/LineHeight` | the pair always travels together; no variable lives outside a group |
| `lineHeight` is always a px FLOAT in the variable, never `PERCENT` | binding a `%` style converts it with the *variable's* value, so the variable must hold the final px |
| every value on a 4 px grid, integer and even | rows, cards and grids stay predictable |
| formula is re-runnable and skips variables whose `description` contains `manual` | hand-tuned roles survive a re-run |

```js
// the only line-height code this skill runs: push the table from ds-typography into the collection
for (const v of typoVars.filter(v => /^Size\/\d+\/LineHeight$/.test(v.name))) {
  const px = Number(v.name.split('/')[1]);
  if (/manual/i.test(v.description || '')) continue;
  v.setValueForMode(mode, lhFor(px));            // lhFor() is defined in ds-typography
}
```

- **Manual overrides** live in the variable's `description` (`manual — display-xl kept at 88`), so the formula can be re-run idempotently without clobbering them.
- Re-run the table after any size change; changing a `LineHeight` value ripples to **every layer bound to it** (14 988 layers in the reference file), so treat it as a global change and screenshot afterwards.
- Component-level line-heights (`Component/<Cmp>/LineHeight`) use the same table against their paired `…/Size`, or components and pages disagree.

#### Validate the scale — in the file, with real diacritics

The validation *frame* is the deliverable that proves the numbers; the copy, the diacritic sets and the acceptance rule live in `ds-typography` ([validate with real diacritics](../ds-typography/SKILL.md)). Mechanics that belong here, because they are Figma traps rather than typography rules:

- build one row per text style: `name` column (tertiary) + sample using the real `textStyleId` + `size / lineHeight` metrics;
- rows `counterAxisSizingMode = 'AUTO'`, and each sample `textAutoResize = 'HEIGHT'` **after** `resize()` — `resize()` pins a text node to a fixed height, silently clipping the sample and faking a pass;
- assert `sample.height + 0.5 >= lineHeight` for every row, then screenshot and read it: clipped hook marks are visible to the eye and invisible to the assertion.

#### Font family = collection mode, weight = string, size = px group

`fontName` is **not** bindable, but its halves are: `fontFamily` (STRING) and `fontStyle` (STRING). Give the `Typo` collection **one mode per font family** — the mode *is* the font name — and put the family name in `Family/Base` per mode. Switching a frame's `Typo` mode then re-typesets everything bound to those styles.

Every weight variable must hold a **per-mode** value, because families name their styles differently: `Inter` → `"Semi Bold"`, `Noto Sans` → `"SemiBold"`. Copy the numeric sizes into every mode as well, or the mode resolves size/line-height to `0`/`1` and the text collapses.

```js
// one family variable + one variable per weight level
const family = ensureVar('Family/Base', 'STRING');   family.setValueForMode(mode, 'Inter');
for (const [name, styleName] of [['Light','Light'], ['Regular','Regular'], ['Medium','Medium'],
                                 ['Semi Bold','Semi Bold'], ['Bold','Bold'], ['Extra Bold','Extra Bold']])
  ensureVar('Weight/' + name, 'STRING').setValueForMode(mode, styleName);

t.setBoundVariable('fontFamily', family);
t.setBoundVariable('fontStyle',  byName['Weight/' + weightOf(t)]);
```

- `'fontName'` is rejected by the field enum — the valid set is `fontFamily | fontSize | fontStyle | fontWeight | letterSpacing | lineHeight | paragraphSpacing | paragraphIndent`.
- The **style** string must match the family's real style name (`Inter` uses `"Semi Bold"`, `Noto Sans` uses `"SemiBold"`). Switching family to one with different naming needs the weight variables updated in the same move — keep the numeric weight in each variable's description (`400 / 500 / 600`) so whoever switches knows the target.
- Prove it works before shipping: add a second mode, set a frame's mode, read one style's `fontName`, then switch back. If the styles follow and return, the binding is real.
- **Load every weight of the new family before judging the result.** Unloaded fonts render as tiny dashes/placeholder boxes in `get_screenshot` and look exactly like a broken binding; `await figma.loadFontAsync({family:'Noto Sans', style:'SemiBold'})` fixed a screenshot that looked destroyed while the data was already correct.

#### Size tokens are shared, not per style

One variable per **size step** (`Size/14/Size` + `Size/14/LineHeight`), with every text style pointing at the same pair. 48 styles collapse to ~12 size pairs; the per-style `Scale/<style>/Size` pattern generates 3 variables × 48 styles of noise and guarantees the same 14px ends up defined five times with three different line-heights.

- Name the group by its px value and give the group a leaf per property: `Size/14/Size` = 14 and `Size/14/LineHeight` = 20. Designers search for "14", not for "sm", and the pair stays together in the panel.
- **Never let a variable and a group share a path.** `Size/14` as a variable plus `Size/14/LineHeight` as a variable creates a name collision: Figma folds the group into the variable path and the line-height disappears from the panel. Every level that also has children must end in a leaf name (`/Size`, `/LineHeight`). Audit with `names.some(n => names.includes(n + '/'))`.
- Same for tracking: `LetterSpacing/none` (0) and `LetterSpacing/tight` (−2) beat 48 near-identical floats.
- When migrating an existing per-style set, build the old→new map by **value** (`oldSizeValue → Size/<step>`), and for line-heights resolve the paired size through the style name (or the sibling `…/Size` variable) — line-height values alone are ambiguous (18px and 20px both map to 28).
- Rebinding caveat, in order of preference:
  1. `node.setBoundVariable(field, newVar)` — works on instance children, but **appends** a second alias when the text already has per-range bindings.
  2. `node[field] = node[field]`, then `setBoundVariable` — collapses ranges but **detaches the text style**. Only acceptable on nodes that must not carry a style (e.g. one-off annotations).
  3. `node.setRangeBoundVariable(0, characters.length, field, newVar)` — the only call that **replaces** an existing per-range binding, and it works on instance children. Use it for every TEXT node that still shows an old alias.
  4. Instance children mirror their base node: collect the base ids (`id.split(';').pop()`), rebind those, and the instances follow. Do not try to rebind the mirrored copy alone.

### 4. Rebind every node binding

Deterministic, idempotent, batched. Re-derive the name→target map on every run so a half-finished migration can simply be re-run.

```js
// use_figma — rebind pass (pages __START__ .. __END__)
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const byName = Object.fromEntries(cols.map(c => [c.name, c]));
const OLD = ['Hải Vân Color Tokens', 'Component Tokens', 'Border Radius', 'Legacy Colors (temp)'];
const oldIds = Object.fromEntries(cols.filter(c => OLD.includes(c.name)).map(c => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const varBy = Object.fromEntries(all.map(v => [v.id, v]));
const inCol = c => Object.fromEntries(all.filter(v => v.variableCollectionId === c.id).map(v => [v.name, v]));
const colorsCol = byName['Colors'], themeByName = inCol(byName['Themes']);
const typoByName = inCol(byName['Typo']), spByName = inCol(byName['Spacing']);
const themeModes = { light: byName['Themes'].modes[0].modeId, dark: byName['Themes'].modes[1]?.modeId };

const map = {};                                   // old id -> new variable
for (const v of all) {
  if (!oldIds[v.variableCollectionId]) continue;
  let t = null;
  if (v.resolvedType === 'COLOR') {
    const prim = v.name.replace(/^Primitive\//, '').replace(/^Hải Vân /, '');
    t = themeByName[v.name.replace(/^Color\//, '')] || themeByName[v.name] || inCol(colorsCol)[prim];
  } else if (v.resolvedType === 'FLOAT') {
    const n = v.name;
    t = typoByName[n.replace(/^Components\/(.+)\/Typography\/(.+)\/(FontSize|LineHeight)$/, 'Component/$1/$2/' + (n.endsWith('FontSize') ? 'Size' : 'LineHeight'))]
     || typoByName[n.replace(/^Components\/(.+)\/Typography\/(.+)\/(FontSize|LineHeight)$/, 'Component/$1/$2/Size')]
     || spByName[n.replace(/^Components\//, '')]
     || spByName['Radius/' + (n.split('/').pop())]
     || spByName[n];
  }
  if (t && t.id !== v.id) map[v.id] = t;
}

let remapped = 0, failed = 0, unmapped = new Set();
for (const p of figma.root.children.slice(__START__, __END__)) {
  for (const node of p.findAll(() => true)) {
    const bv = node.boundVariables; if (!bv) continue;
    for (const field of Object.keys(bv)) {
      const entry = bv[field];

      /* ---- scalar field with per-range array bindings (fontSize, lineHeight) ---- */
      if (Array.isArray(entry)) {
        let cur = null, scalar = false;
        try { cur = node[field]; scalar = !Array.isArray(cur) && cur !== figma.mixed; } catch (e) {}
        if (scalar) {
          const oldA = entry.filter(a => a && a.type === 'VARIABLE_ALIAS').find(a => map[a.id]);
          if (oldA) {
            try { node[field] = cur; node.setBoundVariable(field, map[oldA.id]); remapped++; }
            catch (e) { failed++; }
            continue;
          }
        }
      }

      /* ---- effects: recreate the object, never mutate in place ---- */
      if (field === 'effects' && Array.isArray(entry)) {
        const eff = node.effects; if (!Array.isArray(eff)) continue;
        let changed = false;
        for (let i = 0; i < eff.length; i++) {
          const b = eff[i].boundVariables && eff[i].boundVariables.color;
          if (!b || !map[b.id]) continue;
          let t = map[b.id];
          if (t.variableCollectionId === colorsCol.id) {      // effects must live in Themes
            const nm = 'Effect/' + t.name;
            t = themeByName[nm] || (() => {
              const e = figma.variables.createVariable(nm, byName['Themes'], 'COLOR');
              e.setValueForMode(themeModes.light, figma.variables.createVariableAlias(t));
              e.setValueForMode(themeModes.dark,  figma.variables.createVariableAlias(t));
              return (themeByName[nm] = e);
            })();
          }
          const e = eff[i];
          const copy = { type: e.type, color: e.color, offset: { x: e.offset.x, y: e.offset.y },
                         radius: e.radius, spread: e.spread, visible: e.visible };
          if (e.blendMode) copy.blendMode = e.blendMode;
          eff[i] = figma.variables.setBoundVariableForEffect(copy, 'color', t);
          changed = true;
        }
        if (changed) { try { node.effects = eff; remapped++; } catch (e) { failed++; } }
        continue;
      }

      /* ---- text ranges (TEXT.fills is figma.mixed) ---- */
      if ((field === 'textRangeFills' || field === 'fills') && node.type === 'TEXT') {
        let mixedFills = false;
        try { mixedFills = node.fills === figma.mixed; } catch (e) {}
        if (mixedFills || field === 'textRangeFills') {
          try {
            for (const seg of node.getStyledTextSegments(['fills'])) {
              for (const paint of seg.fills || []) {
                const b = paint.boundVariables && paint.boundVariables.color;
                if (!b || !map[b.id]) continue;
                node.setRangeBoundVariable(seg.start, seg.end, 'fills', map[b.id]);
                remapped++; break;
              }
            }
          } catch (e) { failed++; }
          continue;
        }
      }

      /* ---- paints (fills / strokes) ---- */
      if (Array.isArray(entry)) {
        let arr; try { arr = node[field]; } catch (e) { continue; }
        if (!Array.isArray(arr)) continue;
        let changed = false;
        for (let i = 0; i < entry.length; i++) {
          const a = entry[i];
          if (!a || a.type !== 'VARIABLE_ALIAS') continue;
          if (!map[a.id]) { unmapped.add(a.id); continue; }
          try {
            arr[i] = figma.variables.setBoundVariableForPaint(arr[i], 'color', map[a.id]);
            changed = true; remapped++;
          } catch (e) { failed++; }
        }
        if (changed) { try { node[field] = arr; } catch (e) { failed++; } }
        continue;
      }

      /* ---- single alias ---- */
      if (entry && entry.type === 'VARIABLE_ALIAS' && map[entry.id]) {
        try { node.setBoundVariable(field, map[entry.id]); remapped++; } catch (e) { failed++; }
      }
    }
  }
}
return { range: [__START__, __END__], remapped, failed, unmappedCount: unmapped.size };
```

Run it in **batches of ~6 pages** — one giant pass times out, and a timeout mid-page leaves you unsure what ran. Batch again from page 0 after fixing any bug: the pass is idempotent, so re-runs only touch what is still old.

### 5. Verify to zero before deleting

```js
// use_figma — verify (same page range)
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const OLD = ['Hải Vân Color Tokens', 'Component Tokens', 'Border Radius', 'Legacy Colors (temp)'];
const oldIds = Object.fromEntries(cols.filter(c => OLD.includes(c.name)).map(c => [c.id, c.name]));
const varBy = Object.fromEntries((await figma.variables.getLocalVariablesAsync()).map(v => [v.id, v]));
const left = {};
for (const p of figma.root.children.slice(__START__, __END__)) {
  for (const n of p.findAll(() => true)) {
    const bv = n.boundVariables; if (!bv) continue;
    for (const k in bv) {
      const list = Array.isArray(bv[k]) ? bv[k] : [bv[k]];
      for (const a of list) {
        if (!a || a.type !== 'VARIABLE_ALIAS') continue;
        const v = varBy[a.id];
        if (v && oldIds[v.variableCollectionId]) {
          const key = oldIds[v.variableCollectionId] + ' / ' + v.name;
          left[key] = (left[key] || 0) + 1;
        }
      }
    }
  }
}
return { left };
```

Iterate steps 4–5 until the counter stops moving. Expect a long tail: the last few dozen are usually `figma.mixed` text fills, gradient stops (no setter — see below) and instance-level overrides.

### 6. Delete the old collections — only now

```js
for (const nm of OLD) {
  const c = (await figma.variables.getLocalVariableCollectionsAsync()).find(x => x.name === nm);
  if (c) c.remove();
}
```

Guard first: assert the four new collections exist, and that no variable's alias points at a variable that is about to disappear:

```js
let broken = 0;
const ids = new Set(all.map(v => v.id));
for (const v of all) for (const m in v.valuesByMode) {
  const val = v.valuesByMode[m];
  for (const x of (Array.isArray(val) ? val : [val]))
    if (x && x.type === 'VARIABLE_ALIAS' && !ids.has(x.id)) broken++;
}
```

Rename leftover auto-generated mode names (`Mode 1` → `Value`, `Value` → `Default`) so the file reads professionally.

### 7. Prove it visually

Screenshots before/after of one component set and one real screen. A migration that shifts a shade is worse than the mess it replaced:

```
get_screenshot { nodeId } → image_url → curl -sL "<url>" -o out.png
```

Then report: final collection table, count of remapped bindings, list of anything frozen (with `page + nodeId`), and what was intentionally dropped.

## Contrast & adaptive colour — variable-first

Chuẩn đầy đủ: `.opencode/skills/design-system/references/contrast-adaptive-color.md`. Section này là phần **bắt buộc khi sửa biến màu**, không chép lại bảng ngưỡng.

Khi phát hiện một cặp màu fail (text/icon/border/button/input/badge/tab), xử lý theo đúng thứ tự — **không sửa node bằng hex**:

1. Resolve variable đang dùng (đi hết alias tới primitive) và ghi lại ratio hiện tại.
2. Kiểm semantic mapping: token có đúng vai trò, có bind nhầm primitive thay semantic không.
3. Tính màu thay thế trên nền **thực tế** (light / dark / brand) — chọn foreground theo ratio, không mặc định `#FFFFFF`.
4. Cập nhật variable hoặc alias. **Không tạo variable trùng chức năng**; nếu phải thêm, thêm vào đúng collection và đúng họ ramp.
5. Kiểm lại mọi component instance bind vào biến đó.
6. Kiểm lại **cả Light và Dark**.

Khi đổi Primary/Brand: chạy danh sách **Adaptive Color** trong file chuẩn (scale → on-primary → text/icon/border on brand → button 5 state → semantic liên quan), rồi mới verify. Không đổi màu nhận diện gốc chỉ để đạt contrast — đổi bậc ramp dùng cho vai trò đó trước.

Báo cáo phải có bảng `Background | Foreground | Contrast Ratio | Expected Ratio | Result` + danh sách token đổi (mode · trước → sau · lý do).

## API traps (these are the ones that cost hours)

| Symptom | Cause | Fix |
|---|---|---|
| `setBoundVariable('fontSize', v)` reports success but nothing changes | `boundVariables.fontSize` is an **array of per-range aliases**; `boundVariables.fontSize.id` is `undefined` so lookups never match | On TEXT nodes use `setRangeBoundVariable(0, characters.length, field, v)`. Do **not** assign the value first (next row) |
| Text layers silently stop following their style; `textStyleId` reads `''` | You assigned a value property on the node (`n.fontSize = n.fontSize`) to collapse ranges — that **detaches the style** | Never value-assign on styled text. `setRangeBoundVariable` replaces the alias in place. Detachment is not recoverable via the API |
| Style binding audit says `bad: []` but the panel shows the wrong variable | The check compared `t.fontSize` against `Size/${t.fontSize}/Size` — **circular**, and a missing field passes a loose comparison | Validate against an *expected* table (role → px) + assert all 5 fields present + assert the alias resolves inside `Typo` |
| A text style has no line-height binding at all and nobody noticed | The style was bound before the size token was renamed/re-created; a missing field is invisible when values match | `FIVE.some(f => !bv[f])` on all styles after every rebuild; a style can be 100 % correct in values and 0 % bound |
| Rebinding a style produced `[old, new]` or `undefined` | Same append semantics as nodes, or an unresolved variable was passed | `setBoundVariable(field, null)` first, then bind; resolve every variable through the collection name map and throw on `undefined` |
| Renamed variables, all bindings lost (expected) — or none lost (expected!) | Bindings store variable **ids** | Rename is free: settle names, then bind once. Only re-creation (collection/type change) forces a rebind |
| Binding ends up as `[oldAlias, newAlias]` | You appended to a bound effect instead of replacing the object | Build a **fresh effect object** and pass it to `setBoundVariableForEffect`, then `node.effects = [ … ]` |
| `node.fills.findIndex is not a function` | TEXT nodes return `figma.mixed` for fills | `node.getStyledTextSegments(['fills'])` + `setRangeBoundVariable(start, end, 'fills', v)` |
| Rebind "works" but verify still finds thousands | Mixed `fills` / `textRangeFills` / `effects` fell through the array branch | Branch on `field` and `node.type` **before** the paint branch |
| Gradient fill keeps the old binding | No API to bind an individual `gradientStops[i]` | Accept and document it, or replace the gradient with a flat variable-bound fill |
| Writes on instance children silently no-op | Instance overrides are read-mostly for some fields | Rebind the main component; list instance-level leftovers for manual fix |
| "Fixed" every instance but the next token change misses them | The value was written **on the instance**, so it became an override instead of inheriting | Fix the master and **reset** the override (type (a)); keep only per-instance data (type (b)). Measure with `ds-component-builder/scripts/audit-master-inheritance.js`; see `.opencode/skills/design-system/references/fix-at-source.md` |
| `figma.loadAllPagesAsync()` is not a function | Removed in remote/sandboxed runtimes | Iterate `figma.root.children` |
| Code block rejected | `use_figma` code cap (~50 000 chars) | Batch pages, keep the script template in a file and inject `__START__` / `__END__` |
| Variables created earlier look stale | `getLocalVariablesAsync()` snapshot taken before a collection was recreated | Re-fetch inside every call; never cache across calls |
| `Cannot call setBoundVariable with a non-variable node` on a `TextStyle` | You passed `undefined`/a non-existent variable — styles *do* support binding | Verify the variable id from the `Typo` collection first, then call again |
| Some text styles refuse to bind, others are fine | Their font (usually Noto Sans SemiBold / Noto Sans Symbols) is not loaded | `await figma.loadFontAsync(t.fontName)` + the Noto fallbacks in the same weight |
| Binding `lineHeight` shifted every line by a fraction | Styles store `PERCENT`, variables store px; a rounded int loses the fraction | Write the exact converted px into the variable **before** binding |
| An auto-layout frame collapses to its padding after `resize()` | `resize()` resets `primaryAxisSizingMode` / `counterAxisSizingMode` to `FIXED`, even when you set them to `AUTO` a line earlier | Set `primaryAxisSizingMode = 'AUTO'` **after** `resize()`, then read `height` for the parent |
| A validation sample is clipped by a few pixels | `resize()` on a TEXT node pins it to a fixed height | Set `textAutoResize = 'HEIGHT'` after every `resize()`/width change |

## Checklist

- [ ] Audit dumped and archived (collections, counts, modes, per-token reference counts)
- [ ] File duplicated or version snapshot taken
- [ ] `Colors`: one ramp per hue, uniform steps, ugly prefixes stripped
- [ ] `Themes`: Light + Dark, every value aliases `Colors`, `Components/*` and `Effect/*` present, legacy parked under `Legacy/*`
- [ ] `Typo`: one `Size/<px>` group per step holding `Size` + `LineHeight`, plus `Family/Base`, `Weight/*`, `LetterSpacing/*`
- [ ] All text styles bound on **all five** fields (`fontFamily`, `fontStyle`, `fontSize`, `lineHeight`, `letterSpacing`), fonts loaded, 0 value drift between style and variable
- [ ] Text-style audit run against an **expected size table** (not against the bound value), 0 cross-collection aliases, 0 styles with a missing field
- [ ] No text node was value-assigned during the pass (detach guard): every TEXT node that had `textStyleId` still has it
- [ ] Rebuild done in the safe order: final variables → unbind all styles (`setBoundVariable(f, null)`) → rebind all styles → verify
- [ ] Remaining unbound TEXT layers swept (style → variables, else exact-value match); exceptions counted and reported
- [ ] Every typography number is an integer and even (size, line-height, letter-spacing), no `PERCENT` line-height left; layer-level leftovers inside instances listed
- [ ] `Typo` uses shared `Size/<step>` + `Size/<step>/LineHeight` tokens (not one pair per text style), and `Family/Base` + `Weight/*` are bound to every style with a verified family-switch test
- [ ] `Spacing`: scale + radius + border widths + component sizes, zero unmapped floats
- [ ] Rebind pass re-run to convergence, batched, idempotent
- [ ] Verify pass reports **0** (or a documented, screenshot-verified exception list)
- [ ] Broken-alias guard = 0
- [ ] Old collections deleted, mode names humanised
- [ ] Screenshots compared; no colour shifts
- [ ] Every colour pair checked on light / dark / brand background with a measured ratio; 0 failing pairs, or each exception documented with reason
- [ ] Foreground on brand was computed from the real background (not hardcoded `#FFFFFF`); chosen shade recorded
- [ ] Any Primary/Brand change ran the Adaptive Color list (scale → on-primary → text/icon/border → button states → related semantic) and was re-checked in both modes
- [ ] 0 raw hex inside `Themes` — every semantic value is a `VARIABLE_ALIAS`
- [ ] 0 colour from a previous brand ramp left in `Themes` (residue sweep run)
- [ ] 0 duplicate-role tokens resolving to the same value in both modes (kept / aliased / deprecated explicitly)
- [ ] Report written: structure table, mapping summary, frozen spots with node ids
