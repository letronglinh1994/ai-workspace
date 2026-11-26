---
name: DS Component Builder
description: Tạo/sửa component Design System trong Figma: audit, phân loại, anatomy, variants, component properties, auto layout, token-only, validate.
---

# DS Component Builder

> **Dùng khi:** Design, architect, build and validate reusable Design System components in Figma using native components, variants, component properties, Auto Layout and design tokens. Use when creating a new component, rebuilding or extending an existing one, consolidating duplicates, or auditing component architecture. Enforces inspect-before-create, reuse-before-rebuild, token-only values, semantic layer naming, minimal variant sets, and honest validation. Token/variable systems themselves belong to `ds-token-builder`; type scales and spacing formulas belong to `ds-typography`.
>
> **Đường dẫn:** `.opencode/skills/design-system/ds-component-builder/SKILL.md` · **Nhóm:** Design System · **Tên gốc:** `ds-component-builder` · **Vai trò:** Kiến trúc component: audit → anatomy → variant → property → auto layout → validate

Build production-ready, reusable Design System components in Figma.

**Jump to:** [objective](#1-objective) · [execution principles](#2-execution-principles) · [audit](#3-component-audit) · [classification](#4-component-classification) · [anatomy](#5-component-anatomy) · [variants](#6-variant-architecture) · [properties](#7-component-properties) · [auto layout](#8-auto-layout--responsive-structure) · [tokens](#9-design-token-integration) · [construction](#10-figma-construction) · [validation](#11-component-validation) · [failure handling](#12-failure-handling) · [output](#13-output-requirements) · [checklist](#checklist)

## 1. OBJECTIVE

The goal is to create components that are:

- Consistent with the existing Design System.
- Reusable across multiple screens and products.
- Easy to customize and maintain.
- Responsive and adaptable.
- Structured using native Figma capabilities.
- Built with scalable variants and component properties.

**Do not create components before understanding the existing Design System and component library.**

## 2. EXECUTION PRINCIPLES

1. Inspect before creating.
2. Reuse before rebuilding.
3. Use existing design tokens instead of hardcoded values.
4. Prefer native Figma components and properties.
5. Use Auto Layout for flexible structures.
6. Avoid unnecessary variants and component duplication.
7. Keep component hierarchy simple and understandable.
8. Validate component behavior before finalizing.
9. Preserve existing components unless modification is explicitly requested.
10. Never claim successful Figma execution without verifying the actual result.
11. **Never repaint a copied asset** (pasted / imported / library copy) — tokenising a copy forks it and future updates of the source stop applying. Report it instead; see §5.
12. **Fix at the source component, never at the instance.** The master owns style, tokens and structure; instances only inherit. Setting `textStyleId` / `fills` / `boundVariables` on an instance to mask a master defect is forbidden — the next master change leaves those instances behind. Read `.opencode/skills/design-system/references/fix-at-source.md` before touching any component.

## 3. COMPONENT AUDIT

Before building a component:

- Inspect the current Figma page and component library.
- Search for existing components with similar functionality.
- Identify reusable nested components.
- Inspect existing variants and properties.
- Check available color, typography, spacing, radius and elevation variables.
- Identify naming conventions.
- Determine whether the requested component should be new, reused, extended or refactored.

Decision rules:

- If an equivalent component exists, **reuse** it.
- If an existing component is close but incomplete, **extend** it when safe.
- If multiple components duplicate the same purpose, evaluate **consolidation**.
- Create a **new** component only when existing components cannot satisfy the requirement.

Record the audit before touching the file: component name, level, existing variants, existing properties, tokens in use, and the verdict (reuse / extend / consolidate / create).

## 4. COMPONENT CLASSIFICATION

Classify components into four levels:

| Level | Meaning | Examples |
|---|---|---|
| 1 — Primitive | Basic visual building blocks | Icon, Text, Divider, Surface, Shape |
| 2 — Element | Simple functional UI elements | Button, Input, Checkbox, Radio, Switch, Avatar, Badge |
| 3 — Component | Reusable interface components composed of multiple elements | Search Bar, Select, Date Picker, Price Card, Notification Item, Data Table |
| 4 — Composite | Complex component groups combining multiple components | Filter Panel, Form Section, Navigation System, Trading Widget, Dashboard Card Group |

Do not create unnecessary hierarchy. Select the **lowest appropriate level** that supports reuse and maintenance.

## 5. COMPONENT ANATOMY

Before construction, define:

- Root container.
- Main content.
- Supporting content.
- Leading elements.
- Trailing elements.
- Optional elements.
- Interactive areas.
- Responsive behavior.

Use semantic layer names that describe each layer's role — chuẩn đầy đủ ở `.opencode/skills/design-system/references/layer-naming.md` (§3 từ vựng, §4 cú pháp, §7 danh sách cấm). Đặt tên **ngay khi tạo** layer, không để `Frame 123` rồi dọn sau.

Example — Button (`Components/Button`):

- Container
- Leading Icon
- Label
- Trailing Icon
- Loading Indicator

Component/Set name: `Components/<Group>/<Name>` (`Components/Button`, `Components/Table/Cell`). Trạng thái là property `State=`, không nằm trong tên layer/component.

### Copied assets are read-only — never repaint them

A node that was **pasted / duplicated / imported from another file, library or asset** is not part of this DS. Re-binding its colours to local tokens does not improve it — it **forks** it: the copy stops tracking its source, so the next update of the original component (colour, radius, spacing, states) never reaches this copy, and nobody finds out until a visual review.

Identify a copied asset before touching it:

- generic name (`Component 1`, `Component 4`, `Frame 2147227598`, `Slot 8`) or a layer path that repeats itself (`Frame …/Frame …`);
- `COMPONENT` with no `COMPONENT_SET` parent, or an `INSTANCE` whose `mainComponent` lives outside this file (a library component);
- used exactly once, nothing else consumes it;
- palette that is not on the ramp — a second grey, a second yellow, a second blue.

Rule: **report, don't repaint.** You may read its colours (to compare, or to seed a token value), but leave the asset as it is. If the look must change, raise it as a decision: replace it with a DS component, re-link it to the source library, or accept the fork explicitly.

Applies to icons and illustrations too: an imported SVG node keeps its literal hex; tokenising it makes future icon updates silent-fail.

### Fill discipline — one surface, one owner

The most common AI-built defect is **stacked fills**: the same background painted on the root, on a wrapper, and again on the control inside it. Three layers, one visible result, three places to break when the theme changes.

Rule: **a fill belongs to the node that actually renders it, and to only one node in any ancestor→descendant chain.**

Audit procedure:

1. Walk each variant top-down and record the fill of every node (token name, not hex).
2. Flag any node whose fill equals an ancestor's or a descendant's fill — that is a duplicate, delete the outer one.
3. Flag any **root** (variant container) fill whose only job is to paint a background the parent block already provides. Components are placed inside a section, card, block or container that owns the surface — so the component root is transparent by default.
4. Flag any node whose fill exists only to "look complete" in isolation (wrapper frames, label rows, spacing frames). Groups get no fill. Ever.
5. Only these nodes legitimately keep a fill: the control surface itself (input field, button body, card), text, icons/vectors, and semantic chips/badges (error notice, tag).

Test that catches it: *if I place this component on a dark page, which layers light up?* Only the intended surface should.

In Figma, a component set's own frame fill is always decorative — remove it (it is a canvas aid, not part of the component).

```js
// duplicate-fill audit (token-level, catches aliases that resolve to the same value)
const token = p => p?.boundVariables?.color?.id ?? 'RAW:' + JSON.stringify(p?.color);
function audit(node, ancestors = [], dupes = []) {
  const f = (node.fills || [])[0];
  if (f) {
    const k = token(f);
    for (const a of ancestors) if (a.k === k) dupes.push(`${a.path} == ${node.name} (${k})`);
    ancestors = [...ancestors, { k, path: node.name }];
  }
  for (const c of node.children || []) audit(c, ancestors, dupes);
  return dupes;
}
```

Expected result on a healthy set: `dupes = []`, and each variant has exactly the fills its anatomy needs (e.g. form field: `field` only — nothing on the root, nothing on `label-row`).

### Control height = line-height + padding + stroke

When a variant root hugs, the size is decided by the **control**, so the control must be built from the type scale, not from a magic height:

```
field.height = lineHeight + 2 × padding + 2 × strokeWeight   (INSIDE stroke)
```

Worked example (form field, 1 px border):

| Size | Text | LH | padding V | stroke | Height |
|---|---|---|---|---|---|
| 40 | 14/20 | 20 | 9 | 2 (1×2) | 40 |
| 32 | 13/20 | 20 | 5 | 2 | 32 |
| 28 | 12/16 | 16 | 5 | 2 | 28 |

Set the control to **HUG height** and derive the number; never set both `height` and padding or the two fight.

Two things break this silently:

1. **Stroke weight drifting between states.** A `Focused`/`Error` variant left at `strokeWeight = 1.5` swallows 3 px instead of 2 and that state ends up exactly 1 px taller than its siblings — the whole row looks crooked. Normalise `strokeWeight` across all states first, then compute padding.
2. **Decorative effects inside the control.** A `DROP_SHADOW` with `radius = 0` and no spread does nothing visually but signals the designer expected a ring; if the ring is real, implement it as a thicker stroke *and* subtract it from padding, otherwise delete it.

### Hidden children keep stale coordinates

A legacy child that has always been `visible = false` (a required-marker, helper line, error icon) is **not** re-positioned by auto layout while hidden — it keeps whatever `x` it had before. Making the label `HUG` therefore does nothing on its own; the marker still sits at its old absolute-looking offset.

Force a layout pass per variant: make it visible, set sizing, read the geometry, restore visibility.

```js
const vis = req.visible;
req.visible = true;                       // participates in layout now
req.layoutSizingHorizontal = 'HUG';
req.layoutGrow = 0;
const gap = req.x - (label.x + label.width);  // must equal the row's itemSpacing
req.visible = vis;
```

Verify numerically across the whole set (`gap === itemSpacing` for all 180 variants), not on one example.

### Semantic state colours: stroke + message only

In a form control the state colour belongs to **two things**: the control's stroke and the helper/notice line under it. The label and the value stay on `Text/Primary` — colouring the whole row red is what makes a form look cheap and hurts readability of the content the user is trying to fix.

| Part of the field | Error/Success | Why |
|---|---|---|
| `Border` (stroke) | semantic token | marks the control |
| `Notice` (helper) | semantic token | carries the message |
| `Label` | `Text/Primary` | still readable, still the same label |
| `Value` (typed content) | `Text/Primary` | must stay legible while being corrected |
| `Background` | surface token | never tint the field unless the DS says so |
| required `*` | `Components/Form/Required` | one token, red in every state |

Pick the ramp step by WCAG, not by eye:

| Role | Light surface `#FFFFFF` | ratio | Dark surface `#242320` | ratio |
|---|---|---|---|---|
| Error | `Red/600` `#CF1322` | 5.57 ✓ | `Red/400` `#FF4D4F` | 4.81 ✓ |
| Success | `Green/700` `#237804` | 5.59 ✓ | `Green/400` `#73D13D` | 8.17 ✓ |

Rejected candidates: `Red/400` 3.27 ✗, `Red/500` 4.08 ✗, `Green/500` 2.27 ✗, `Green/600` 3.46 ✗ (all fail 4.5:1 as *text* on white). A vivid colour that fails contrast is not a candidate; a deep one that passes is.

Audit non-text UI borders against the 3:1 rule and say so instead of silently keeping them. A resting border that is too pale to see is a real defect even at 1.87:1 — bump it one ramp step (`Neutral/300 → Neutral/400`) and keep `Filled` one step lighter than `Default`.

### Multi-line controls align to the top

A single-line field centres its content vertically (`counterAxisAlignItems = CENTER`) because the height is `LH + 2·padding`. A textarea must **not** inherit that: it has a fixed height for several lines, so centring pushes the first line into the middle of the box.

```js
field.counterAxisAlignItems = type === 'Textarea' ? 'MIN' : 'CENTER';
```

Leave the textarea's height fixed (it encodes the row count) while every other control hugs.

### Nested radius and chip rows

`inner = MAX(4, outer − spacing)` (the file's "Nested Border Radius System", frame `8059:96562`) decides the radius of a chip sitting inside a bordered control. Two rules override the arithmetic:

1. **The outer radius is shared, not derived.** An input, a select and a button placed next to each other must all be `Radius/md` (8). Do not shrink the container to chase a formula: with a 20 px chip, 3 px inset and radius 8 the formula asks for 5 while the chip is 4 — accept the 1 px and keep 8. Component-to-component rhythm beats a single corner.
2. **Negative subtraction ⇒ pick the square chip, not a new container.** When `outer − spacing ≤ 0` (40 px field, 24 px chip, 7 px inset ⇒ `8 − 7 = 1`, clamped to 4) the answer is the chip's own **square** variant (`Type=Square`, r4), not a rounder field. A r8 chip inside an r8 field is the mismatch that looks "wrong" even when nothing is measurably broken.

Chip-row geometry that survived review (`Components/Mutil Select`, 40/32/28):

| Control | Chip | Left inset | Gap | Right pad |
|---|---|---|---|---|
| 40 px | Tag Medium 24 | 8 | 6 | 12 |
| 32 px | Tag Medium 24 | 3 | 6 | 10 |
| 28 px | Tag Small 20 | 3 | 4 | 8 |

- **Left inset = vertical inset** (`(H − 2·stroke − chipH)/2`), so the chip block is optically inset equally on all four sides instead of inheriting the text padding.
- **Right padding stays the control's own** (12/10/8) because the caret owns that edge — the row is deliberately asymmetric.
- **Gap between chips is 6 (large chips) or 4 (small chips)** — never the 8 px default; 8 makes a chip row read as separate buttons.
- Chip height steps with the control (24 for 40/32, 20 for 28); the tag set's `Medium`/`Small` are the only usable steps, so the 32 px control takes the same chip as the 40 px one.

## 6. VARIANT ARCHITECTURE

Use variants to represent meaningful visual or behavioral differences.

Common variant dimensions:

- **Type**: Primary, Secondary, Tertiary, Outline, Ghost, Destructive.
- **Size**: XS, SM, MD, LG, XL.
- **State**: Default, Hover, Pressed, Focused, Disabled, Loading.
- **Appearance**: Filled, Outlined, Subtle.
- **Width**: Hug, Fill.

Rules:

- Only add dimensions that are genuinely necessary.
- Avoid creating every possible combination without a practical use case.
- Separate independent properties where appropriate.
- Avoid redundant variants.
- Do not create variants for text-only differences.
- Ensure naming is consistent across the library.

### Variant axes come from design intent, not from the current set

Before building, list the axes the design needs (role/type/style/size/state), then compare with what the set already has. A missing axis is the most expensive defect: it forces a rebuild of every instance.

Real case: `Tab` had **one** Active colour (brand) for every tab. The design needs `Active × {Primary, Secondary}`, with Secondary active = neutral, not brand. Adding `Type=Primary|Secondary` after ship meant 18 new variants and remapping every active instance.

Rules:

- If the design differentiates a state **by role** (primary / secondary / neutral / danger), the role must be an **axis**, not a colour baked into the state.
- Never encode a second meaning by overriding an instance fill — the override is lost on theme switch, instance swap and library update.
- Each `(Type, State)` pair must resolve its **own** token pair. Sharing one state token across types is valid only when the design truly looks identical.

### One component per concept, `Type` as a variant

Ten separate sets (`Input`, `Email Input`, `Select`, `Textarea`…) are ten assets a designer has to remember. If they share anatomy and differ only in which control renders, they are **one** component with a `Type` variant. The library then exposes a single asset: pick `Type`, done.

Signals they should be merged:

- Same anatomy (`label-row` → `field` → `notice`) and same variant axes (`State`, `Size`).
- Differences are only the inner control (plain text, icon, caret, stepper, textarea height).
- Consumer always has to search the assets panel to find the right one.

Keep them separate only when the axes genuinely differ (a `Textarea` with `rows` × `resize` dimensions is not a `Text Input`).

Rename the variant axes so the merged set reads `Type=…, State=…, Size=…`.

**API trap — renaming a variant inside a set with a new key mangles the name.**

```js
// WRONG: component is still a child of its set
v.name = 'Type=Input, State=Default, Size=40px';
// → Figma re-maps values onto the set's existing keys and the result is
//   '=Input, =Input, =Default, =40px' — empty keys, no variant property created
```

Correct sequence — rename **outside** any set, then combine:

```js
const items = [];
for (const s of sets) for (const v of s.children) items.push({ type: s.name, node: v, state: /* parsed */, size: /* parsed */ });
for (const it of items) section.appendChild(it.node);              // 1. leave the old set (empty set self-deletes)
for (const it of items) it.node.name = `Type=${it.type}, State=${it.state}, Size=${it.size}`;  // 2. rename standalone
const merged = figma.combineAsVariants(items.map(i => i.node), section);  // 3. combine
merged.name = 'Form Field';
```

Notes:

- `combineAsVariants` dedupes component properties by name+type (`Label`, `Required`, `Icon` collapse into one definition each) — variant axes are created fresh from the names.
- Node ids are preserved, so existing instances survive the merge (they keep rendering; only their variant property set changes).
- Order children with `insertChild(i, node)` **before** switching to grid, and sort by `Type → Size → State` so the grid reads as row = type×size, column = state.
- After combining, re-apply layout (`layoutMode='GRID'`, `gridItemsPositioning='ROW_AUTO_FLOW'`, then column/row counts and gaps) and re-run sizing — the merged set inherits a stale width/height.
- Deleting the empty source sets also deletes their annotation labels' meaning: reposition per-type text labels beside the merged set or drop them, never leave them floating over the grid.

### Variant set traps (each one cost a rebuild)

**1. Root must be HUG, or booleans do nothing.**
A variant whose root is `FIXED/FIXED` keeps its height when a boolean hides the label row — the frame looks broken and the padding collapses to nothing useful. Set the variant root to `FIXED width / HUG height` **and** its inner rows to `FILL/HUG` (only the size-bearing control keeps a fixed height, e.g. the input field = 40/32/28). Verify by toggling the boolean on a real instance:

```js
const i = comp.createInstance(); page.appendChild(i);
const k = n => Object.keys(i.componentProperties).find(p => p.startsWith(n + '#'));
const h = () => Math.round(i.height);
record(h());                                  // 66
i.setProperties({ [k('Label')]: false }); record(h());   // must be 40, not 66
i.remove();
```

**2. Grid mode pins row heights — use WRAP for variable-height variants.**
Figma grid tracks in this runtime are fixed once created: a variant that grows (error/success states carrying a helper line) overflows its row and paints on top of the row below (`gridRowCount` cannot be shrunk, and there is no row-height API). Wrap auto-layout is the correct host for such a set:

```js
set.layoutMode = 'HORIZONTAL'; set.layoutWrap = 'WRAP';
set.itemSpacing = 24; set.counterAxisSpacing = 24;
set.resize(innerWidth, set.height); set.primaryAxisSizingMode = 'FIXED'; set.counterAxisSizingMode = 'AUTO';
```

Make every variant the **same width** so the wrap produces an exact column count: `n` columns ⇔ `n × width + (n−1) × gap ≤ innerWidth` and `(n+1) × width + n × gap > innerWidth`.

Measure before trusting it: 0 overlapping bounding boxes, constant `perRow`, and every variant height present in the expected set (e.g. 66 default vs 88 error).

**3. Instance-swap properties cannot hold a different value per Type.**
Binding a nested icon to an instance-swap property (`layer.componentPropertyReferences = { mainComponent: 'Icon#…' }`) **stamps the property default onto every variant**, wiping the per-type glyphs. `swapComponent()` afterwards looks like it works, but instances still resolve to the property value — the per-variant value is not reachable through this API.

If each `Type` needs its own icon, **do not expose an instance-swap property for it**. Keep plain nested instances and let the designer swap the nested layer manually. Delete the property after unbinding, or the panel keeps a control that rewrites every variant back to one glyph:

```js
for (const v of set.children) for (const icon of iconsOf(v)) icon.componentPropertyReferences = {};
for (const k of Object.keys(set.componentPropertyDefinitions).filter(k => /^Icon/.test(k))) set.deleteComponentProperty(k);
// then, and only then, swap each variant's icon to its own glyph
icon.swapComponent(componentForType[type]);
```

**4. Moving a variant out of a set strips the keys from its name.**
`Type=Input, State=Default, Size=40px` becomes `=Input, =Default, =40px` (and the set ends up with no variant properties at all). Always **rename immediately after the move and before `combineAsVariants`**:

```js
for (const c of comps) section.appendChild(c);            // names now have empty keys
for (const it of parsed) it.node.name = `Type=${it.type}, State=${it.state}, Size=${it.size}`;
const merged = figma.combineAsVariants(comps, section);    // variant axes are rebuilt here
```

Verify the outcome, not the intent: `defs` must contain `Type:VARIANT`, `State:VARIANT`, `Size:VARIANT`, and `set.children[0].name` must read back with the keys intact.

## 7. COMPONENT PROPERTIES

Use native Figma component properties appropriately.

| Property type | Use for | Examples |
|---|---|---|
| Boolean | Optional visibility | Show Icon, Show Description, Show Badge, Show Supporting Text |
| Text | Editable content | Label, Title, Description, Helper Text |
| Instance Swap | Interchangeable nested components | Leading Icon, Trailing Icon, Avatar, Status Icon |
| Variant | Design or state differences | Type, Size, State, Density |

Use the simplest property architecture that supports the required flexibility.

## 8. AUTO LAYOUT & RESPONSIVE STRUCTURE

Use Auto Layout as the default layout method.

Configure:

- Horizontal or vertical direction.
- Appropriate alignment.
- Hug, Fill or Fixed sizing.
- Padding.
- Item spacing.
- Min/max dimensions when necessary.
- Wrapping when supported and appropriate.

Rules:

- Avoid unnecessary absolute positioning.
- Avoid fixed dimensions when content should expand.
- Prevent text clipping and overflow.
- Ensure nested components resize correctly.
- Test long text and different content lengths.
- Test icon visibility combinations.
- Support appropriate desktop, tablet and mobile behavior.

## 9. DESIGN TOKEN INTEGRATION

Use existing Design System tokens for:

- Color.
- Typography.
- Line Height.
- Spacing.
- Padding.
- Radius.
- Border.
- Stroke.
- Elevation.
- Opacity.

Do not introduce arbitrary values if equivalent tokens already exist.

If a required token is missing:

1. Check whether an existing token can be reused.
2. Determine whether a new token is necessary.
3. Follow the existing naming and scale.
4. Request clarification if introducing the token could affect the broader system.

### Contrast check per state (mandatory)

Chuẩn đầy đủ: `.opencode/skills/design-system/references/contrast-adaptive-color.md`.

Before reporting a component done, measure every pair it produces — text, icon, border, fill — against **three background groups** (Light · Dark · Brand) and for **every state** (`Default · Hover · Active · Focus · Disabled`):

| Role | Target |
|---|---|
| Normal text | ≥ 4.5:1 |
| Large text (≥ 24 px, or ≥ 18.66 px bold) | ≥ 3:1 |
| UI boundary / focus ring / meaningful icon | ≥ 3:1 |

*(Bảng tóm tắt tại điểm dùng — đối chiếu §3 của file chuẩn; lệch số thì sửa theo file chuẩn.)*

Rules:

- Measure on **resolved** colours (follow the alias chain), not on token names; composite opacity first.
- A `Disabled` state is exempt from text ratios but must stay visible and be distinguishable from the enabled state.
- If a pair fails: fix the **variable or its semantic mapping** first (see `ds-token-builder` §variable-first) — never patch the component with a hex override.
- Never assume `#FFFFFF` is the correct foreground on a brand fill; compute it.
- On a solid brand/semantic fill, the foreground must come from an **on-solid token** (`Brand/On Brand` or `Text/On …`), not from a neutral text token and never a raw `#FFFFFF` typed into the layer.
- Verify the pair on **every** state (Default / Hover / Active / Focus / Disabled) and **both** modes. A fill that aliases a primitive instead of a semantic token will not change step in Dark — check resolved values, not token names.
- If the component paints a pair that fails because the *design system itself* is wrong, report it as a DS defect — do not repaint the component to hide it.

## 10. FIGMA CONSTRUCTION

Use available Figma MCP tools and installed Figma Skills.

Construction workflow:

1. Inspect the target file and page.
2. Identify the correct component location.
3. Reuse available components and variables.
4. Create the component structure.
5. Apply Auto Layout.
6. Apply design tokens.
7. Create variants and component properties.
8. Configure nested components.
9. Apply semantic layer naming.
10. Create representative component examples.
11. Verify the resulting component structure.
12. Prove inheritance: build a fresh instance from the master, compare its text styles and bound fills to the master, then delete it (see `.opencode/skills/design-system/references/fix-at-source.md`).

Use native Figma components rather than flattening reusable elements into images or static shapes.

Do not modify unrelated components or pages.

## 11. COMPONENT VALIDATION

Validate the following:

**Structure**
- Correct component hierarchy.
- Clear semantic layer names.
- No unnecessary nested frames.
- No duplicated components.

**Design**
- Correct color and typography tokens.
- Consistent spacing and radius.
- Correct icon sizing.
- Consistent alignment.
- Every text/icon/border pair passes its WCAG target on light, dark and brand backgrounds, in all five states (measured, not eyeballed).

**Behavior**
- Variants switch correctly.
- Component properties work.
- Nested components remain editable.
- Auto Layout responds to content changes.

**Responsive**
- No text clipping.
- No unexpected overflow.
- Hug and Fill behaviors are correct.
- Components adapt to supported viewport sizes.

**Reusability**
- Component works with different content.
- Optional elements can be controlled.
- Instances remain easy to customize.
- No unnecessary variant combinations.

**Master vs instance (hard gate)**
- 0 defects in the master: every text has `textStyleId`, every paint binds the right token — measured on the master, never inferred from instances.
- Overrides of type (a) — paint/style set on an instance with no content difference — are `0`; type (b) (per-instance data) carries a reason; type (c) (variant / swap / property) is fine.
- Proof by fresh instance: create a new instance from the master, read its text styles and bound fills, compare to the master, delete it. Every row must match. A fixed instance with an unfixed master is a **fail**.
- Measured with `scripts/audit-master-inheritance.js` (`CREATE_TEST_INSTANCE = true`) — not eyeballed. See `.opencode/skills/design-system/references/fix-at-source.md`.

## 12. FAILURE HANDLING

If the existing Figma structure is unclear:
- Inspect more context before editing.

If a component already exists:
- Prefer reuse or extension.

If a required variable is unavailable:
- Do not silently substitute arbitrary values.

If MCP operations fail:
- Retry only when safe.
- Inspect the current document state before repeating potentially destructive operations.

If the resulting component cannot be verified:
- Report the limitation accurately.
- Do not claim successful completion.

## 13. OUTPUT REQUIREMENTS

After execution, provide:

1. Component name.
2. Component classification.
3. Component anatomy.
4. Created variants and properties.
5. Design tokens used.
6. Auto Layout configuration.
7. Components reused.
8. Validation results.
9. Known limitations.

The final component must be reusable, maintainable, editable and consistent with the existing Design System.

## Relationship to sibling skills

| Concern | Skill |
|---|---|
| Variable collections, alias chains, Light/Dark modes, migrating or rebinding tokens, binding tokens into text styles | `ds-token-builder` |
| Type scale, line-height formula, title↔body gap, article/typography composition | `ds-typography` |
| Dark-mode values, per-mode contrast targets, proving a component survives the second mode | `ds-dark-mode` |
| **Component structure, variants, properties, Auto Layout, anatomy, validation** | **this skill** |

Adding a variant dimension (e.g. a new `Size`) does not need a rebuild: rename every variant **appending the new key last** (`…, Type=Square` → `…, Type=Square, Size=Medium`), then `clone()` + rename for the new value. Appending is safe; inserting the key first mangles all names. Clones lose `componentPropertyReferences` — re-bind `characters` and verify `bad == 0`.

Order of operations when all four are involved: tokens first (`ds-token-builder`), scale and spacing rules second (`ds-typography`), components last — a component built on unfinished tokens always gets rebuilt.

## Checklist

- [ ] Audit recorded: existing components searched, verdict (reuse / extend / consolidate / create) written down
- [ ] Classification level chosen (1 Primitive / 2 Element / 3 Component / 4 Composite) and justified
- [ ] Anatomy defined before drawing: container, main, supporting, leading, trailing, optional, interactive, responsive
- [ ] Auto Layout used; no absolute positioning unless unavoidable; Hug/Fill chosen deliberately
- [ ] Every color, type, spacing, radius, border, stroke, elevation value bound to an existing token
- [ ] Contrast measured for text, icon, border and fill on light / dark / brand background, for Default, Hover, Active, Focus, Disabled — 0 failing pairs or each one reported as a DS defect
- [ ] Foreground on a brand fill was computed from the real background, not defaulted to `#FFFFFF`
- [ ] Missing token reported, not silently replaced with an arbitrary value
- [ ] Variants limited to meaningful differences; no text-only variants; no combinatorial explosion
- [ ] Properties use the simplest type that works (Boolean / Text / Instance Swap / Variant)
- [ ] Root is `FIXED width / HUG height`, inner rows `FILL/HUG`, and toggling every boolean on a real instance changes the frame size (verified numerically, not assumed)
- [ ] Wrap auto-layout (not grid) used when variant heights differ; 0 overlapping bounding boxes measured
- [ ] Every text node carries a text style that matches its role and its size variant — 0 unstyled text nodes. Đo bằng `.opencode/skills/ui-design/figma-designer/scripts/audit-text-styles.js` (`unstyled = 0`); 1 text rời = **blocker**, không bàn giao component.
- [ ] **Sửa ở gốc:** mọi style/token được gán cho **master**, không gán cho instance để che lỗi master. Đo bằng `scripts/audit-master-inheritance.js` (`CREATE_TEST_INSTANCE = true`): master `unstyled = 0`, override loại (a) = 0, mọi dòng "instance mới vs master" = PASS. Nested text (Tag/Button/Avatar lồng) sửa ở component của chính nó — xem `.opencode/skills/design-system/references/fix-at-source.md`.
- [ ] Instance-swap properties exist only where every variant can meaningfully use the same slot; otherwise plain nested instances
- [ ] Variant names read back with keys intact after any move/combine (`Type=…, State=…, Size=…`), and the set exposes the expected variant properties
- [ ] Fill discipline: one fill per ancestor→descendant chain; component root transparent; no decorative fills on sets, wrappers, label rows or spacers
- [ ] Duplicate-fill audit run (`audit()` above) returns `dupes = []`
- [ ] No copied asset (`Component N`, detached frame, imported SVG/icon, foreign palette) was repainted — each one listed in the report as untouched
- [ ] Related sets sharing anatomy consolidated into one component with a `Type` variant — not shipped as N separate assets
- [ ] Semantic layer names; no unnecessary nested frames; no duplicated components
- [ ] Naming đúng `.opencode/skills/design-system/references/layer-naming.md`: `Components/<Group>/<Name>`, layer con theo vai trò, 0 tên mặc định — đo bằng `ui-naming/scripts/audit-naming.js`
- [ ] Nested components stay editable; instances remain easy to customize
- [ ] Long text, icon toggles and content variation tested — no clipping, no overflow
- [ ] Variants switch correctly and properties work, verified in the file (not assumed)
- [ ] Nothing unrelated modified
- [ ] Report delivered: name, classification, anatomy, variants/properties, tokens, Auto Layout config, reused components, validation, limitations
