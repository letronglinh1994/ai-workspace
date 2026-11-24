---
name: DS Dark Mode
description: Dark mode bằng variable mode: sáu nhóm lỗi (bypass, copy-paste, sai hướng, mất contrast, ownership, thiếu) và cách audit light/dark.
---

# DS Dark Mode — making the second mode real

> **Dùng khi:** Give a light-mode Figma design system a trustworthy dark mode — which semantic tokens need a dark value, how to derive it from the primitive ramps (background/ border / text / on-solid), which contrast targets to hit, and how to prove it with an audit + a rendered dark screenshot. Use when a file has a Dark mode in the Themes collection but components still look wrong in it, when tokens were duplicated from light to dark and nobody noticed, when components paint raw hex instead of variables (so they ignore the mode entirely), or before shipping any new component with colour. Token naming/binding is owned by `ds-token-builder`; type sizes by `ds-typography`.
>
> **Đường dẫn:** `.opencode/skills/design-system/ds-dark-mode/SKILL.md` · **Nhóm:** Design System · **Tên gốc:** `ds-dark-mode` · **Vai trò:** Dark mode: token nào cần value dark, công thức suy ra, contrast, audit

A file "has dark mode" the moment the Themes collection gets a second mode. That guarantees nothing. The mode is only real if **every** colour a user can see resolves, in dark, to a value that was *chosen* for dark — not copied, not missing, not bypassed by a raw hex.

This skill owns *which dark values exist and why*. Declaring variables, aliasing and binding them to nodes stays with `ds-token-builder`; type sizes with `ds-typography`.

**Jump to:** [mode architecture](#1-mode-architecture) · [six failure classes](#2-the-six-failure-classes) · [derivation rule](#3-derivation-rule-one-hue-family) · [surfaces](#4-surfaces-and-elevation) · [contrast targets](#5-contrast-targets) · [audit](#6-audit-script) · [visual proof](#7-visual-proof) · [traps](#8-traps) · [checklist](#9-checklist) · [reference](#10-reference-implementation-tag)

## 1. Mode architecture

| Collection | Modes | Holds |
|---|---|---|
| `Colors` | one (`Value`) | primitives — `Blue/500`, `Neutral/800`, `Red/600`. Mode-agnostic by definition. |
| `Themes` | `Light`, `Dark` | **every** colour a node may use. UI colour lives here and nowhere else. |
| `Typo` | font families | type tokens (see `ds-typography`) |
| `Spacing` | one | spacing/size tokens |

Three invariants:

1. **One direction only:** `Themes/* → Colors/*`. A primitive must never alias a theme token; a theme token must never hold a literal hex when a primitive exists.
2. **A new colour is born in `Colors`, gets used in `Themes`.** Adding a hex straight into a component is how dark mode dies (failure class 3).
3. **Both modes of every theme token are authored.** A theme token with one mode filled is a light-only colour wearing a two-mode name.

## 2. The six failure classes

Check for these in this order — each one hides the next.

### 2.1 Bypass — components painting raw hex

A hard-coded `#fff0f6` never consults the mode. The component simply *cannot* have a dark mode.

Real case (this file, `Tag / Colorful`, node `2002:11747`): 33 variants, 50 instances, **every** fill/stroke a raw Ant-v4 hex — `#fff0f6` / `#ffadd2` / `#c41d7f`. On a dark canvas the whole set renders as pastel chips; `Preset=Solid` adds white text on `#eb2f96` (≈3.0:1). Fixing it is not a colour edit — it is a tokenisation job (new primitives + theme tokens), which is why bypass is failure class one: it must be caught by *counting unbound paints*, not by looking at the design.

### 2.2 Copy-paste — dark value equals light value

Cheapest to detect, most common. Measured on this file: **97 of 466** theme tokens resolve to the same colour in both modes. Roughly 43 of those are legitimate:

| Legitimately identical | Example | Why |
|---|---|---|
| on-solid text | `Text/On Brand` `#FFFFFF` | text that sits on a saturated fill in both modes |
| overlay / scrim | `Background/Overlay` `#000000` | scrims darken in both modes |
| transparent | `Components/Button/Ghost/Default/Background` `#000000@0` | absence of paint |
| deliberately shared solids | `Components/Tag/Blue/Solid` `#0958D9` | white text clears 4.5 in both modes |

The remaining ~54 are defects, e.g. `Brand/Subtle #FFFCF3`, `Status/Active/Background #FFFCF3`, `Components/Tab/Active/Background #FFFCF3`, `Effect/Yellow/200 #FEE59B`, `Effect/Neutral/300 #D6D6D6` — near-white surfaces that glow on a dark page — and `Components/Chart/Color/Series1..6`, whose 600-level hues sit at 2.5–3.4:1 on a dark surface.

Triage rule: a token may keep its light value in dark **only** when its measured contrast against *both* the light and the dark surface it appears on is unchanged and passing. Otherwise it is a defect.

### 2.3 Wrong direction

A border that is *darker* than its own background in dark mode reads as a hole, not an edge. Light-mode borders live one or two steps away from the surface on the **lighter** side; in dark they must move to the **lighter** side of the surface again, not darker. Symptom in this file before the fix: `Components/Tag/Green/Border = #237804` on a `#092B00` background (1.5:1, invisible) while light mode used a clearly visible `#389E0D` on `#F6FFED`.

### 2.4 Contrast collapse on solid fills

Light-mode "solid" chips use the *600* step because dark ink sits on them. In dark mode the same token was pointed at the *300* step (the text colour) and the on-solid text stayed white → white on `#69B1FF` = 2.0:1. Solid fills must be re-picked so that whatever sits on them still passes.

### 2.5 Ownership — repainting an asset that was copied in

A component or frame that was **pasted / duplicated / copied from another file, library or asset** is not yours. Re-binding its fills to local tokens is not a fix, it is a fork: the copy stops tracking the original, so the next time the source component is updated (colour, radius, spacing) this copy keeps the stale look and nobody notices until a review.

Symptoms that you are looking at a copied asset:

- name is generic (`Component 1`, `Component 4`, `Frame 2147227598`, `Slot 8`) or the layer path repeats itself (`Frame 2147227534/Frame 2147227534`);
- no `Component set` parent, and no `mainComponent` pointing anywhere in this file;
- one of a kind — nothing else in the file consumes it;
- colours that match a *different* brand palette (greys that are not on the ramp, a second yellow, a second blue).

Rule: **report it, do not repaint it.** Copy the colours *out* (to compare / to seed a token) but leave the asset untouched; if the look must change, ask whether to (a) replace it with a DS component, (b) re-link to the source library, or (c) accept the fork explicitly. Tokens are for components this file owns.

Corollary for dark mode: a copied asset will *never* follow the mode switch. Do not "solve" that by binding its paints — flag it in the report as out of scope, with the count of unbound paints.

### 2.6 Missing / empty

`valuesByMode[modeId]` undefined resolves through the alias chain to whatever the primitive holds, frequently white. Any audit must report **missing**, not just mismatched. A variable created while dark mode was already open gets no dark value; nothing warns you.

## 3. Derivation rule (one hue family)

Do not hand-pick dark colours. For a family with a ramp `*-50 … *-950` (see `Colors`), derive four tokens mechanically. With `cr()` = WCAG contrast ratio:

| Token | Pick | Target | Rationale |
|---|---|---|---|
| `Background` | `*-900` (`Orange` → `*-950` when 900 is too vivid) | ≥ 6:1 vs `Text` | a deep tint keeps the hue readable as *identity* without glowing |
| `Border` | **darkest** step that still reaches **≥ 1.8:1 vs its own Background** | 1.8–2.8 | mirrors light mode's deliberately subtle 1.5–2.0 borders; never darker than the background |
| `Text` | `*-300` | ≥ 4.5:1 vs Background | the 300 step is the readable-on-dark end of the ramp |
| `Solid` (fill behind `OnSolid` text) | lightest step with `cr(white, fill) ≥ 4.5` (usually `*-600/700`, `Orange/800`, `Yellow/800`) | ≥ 4.5 | guarantees on-solid label legibility |
| `OnSolid` | `Neutral/0` `#FFFFFF` | — | shared across families; that is *why* Solid is constrained |

Measured result of applying it to the Tag family (light → dark, contrast in dark):

| Family | Background | Border (cr) | Text (cr) | Solid (white cr) |
|---|---|---|---|---|
| Default | `Neutral/800 #262624` | `Neutral/600` 2.11 | `Neutral/200` 12.18 | `Neutral/600` 7.19 |
| Blue | `Blue/900 #001D66` | `Blue/600` 2.49 | `Blue/300` 6.82 | `Blue/600` 6.16 |
| Green | `Green/900 #092B00` | `Green/700` 2.77 | `Green/300` 9.51 | `Green/700` 5.59 |
| Orange | `Orange/950 #612E00` | `Orange/800` 2.15 | `Orange/300` 6.84 | `Orange/800` 5.15 |
| Red | `Red/900 #5C0011` | `Red/700` 1.85 | `Red/300` 5.60 | `Red/600` 5.57 |
| Purple | `Purple/900 #120338` | `Purple/600` 1.95 | `Purple/300` 6.53 | `Purple/500` 6.94 |
| Teal | `Teal/900 #002329` | `Teal/700` 2.71 | `Teal/300` 9.85 | `Teal/700` 6.10 |
| Yellow | `Yellow/900 #332601` | `Yellow/800` 1.82 | `Yellow/300` 10.68 | `Yellow/800` 8.11 |
| Brown | `Brown/900 #341A0A` | `Brown/500` 2.83 | `Brown/300` 7.57 | `Brown/500` 5.72 |

Two things this table makes obvious that eyeballing does not:

- **Orange's 900 is too bright** to be a dark-mode background (`#873F00` next to `#1F1F1D` is a brown block); 950 is the real dark surface.
- **Yellow can never be a light solid with white text** — `#FDBD06` gives 1.69:1. Either the solid darkens to `Yellow/800`, or the label colour is split into a separate `OnSolid/Yellow`. Pick one; do not leave white-on-brand-yellow.

**Brand-hue surfaces are not the Orange family.** When a reviewer asks for "tone vàng" on a dark surface (Outline button background, Segment track, soft tag), the answer is the **Yellow ramp or brand amber at alpha** — `#FDBD06 @ 6–12%` over the surface, or `Yellow/900 #332601`. Reaching for `Orange/950 #341A0A` (the Tag "Orange" family) produces brown, and brown next to `#1A1917` reads as a dirty patch, not as the brand. Alpha is also the only version that survives a future surface change ("đổi theme thì tự ăn theo").

## 4. Surfaces and elevation

Dark mode is not an inversion. Elevation goes *up* in lightness, not down:

```
base     Neutral/900   #1F1F1D   page
raised   Neutral/800   #262624   cards, popovers, tag Soft backgrounds
border   Neutral/600   #595755   the edge that replaces a shadow
text     Neutral/200   #E8E6E4   primary ink   (Neutral/500 #8C8A88 for muted)
```

Rules:

- **Never `#000000` as a surface.** Pure black kills every shadow and makes borders the only separator; `#141412`/`#1F1F1D` keep a shadow readable.
- **Never `#FFFFFF` as body text.** Use `Neutral/0`-adjacent `#E8E6E4`; pure white on `#1F1F1D` reads as emphasised even when it is not.
- **Shadows lose meaning in dark** (5 % black on near-black is invisible). Where a light component leans on `Effect/Button/Shadow`, dark mode needs a *border* (`Neutral/600`) or a lighter overlay instead. Keep the shadow token, add the border.
- **Alpha over dark is not alpha over light.** `#000000@10` over `#FFFFFF` and over `#1F1F1D` are nothing alike; a stroke defined as black-alpha works in light and vanishes in dark. Re-point such strokes to a primitive in dark (see `Components/Button/Primary/*/Stroke`, which stays black-alpha and is therefore a *deliberate* exception only because the button fill is brand-yellow in both modes).

## 5. Contrast targets

| Role | Target | Note |
|---|---|---|
| Body / label text | 4.5:1 | apply to the *resolved* pair, not the token name |
| Large text ≥ 24 px or 18.66 px bold | 3.0:1 | |
| Interactive boundary (input, button, focus) | 3.0:1 | decorative chip borders are exempt → 1.8:1 floor |
| Icon / glyph carrying meaning | 3.0:1 | |
| Text on a solid fill | 4.5:1 | this is the constraint that fixes `Solid`, not `Text` |

Compute from sRGB with the standard relative-luminance formula, always on **fully resolved** colours (follow the alias chain to the primitive), never on the alias id.

**Ownership:** the table above is the dark-mode threshold set. The full matrix — three background groups (light / dark / brand), the eight component types, the five states, adaptive colour updates when Primary/Brand changes, and the variable-first repair order — lives in `.opencode/skills/design-system/references/contrast-adaptive-color.md`. Read it for any change that is not a pure dark-mode value swap; do not restate it here.

## 6. Audit script

Run this after any colour change. It reports missing dark values, copied values, and every text/surface pair that fails. Paste into the Figma MCP `use_figma` runner and `return` the arrays.

```js
// 1) missing + copied dark values
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const themes = cols.find(c => c.name === 'Themes');
const [lm, dm] = themes.modes;
const all = await figma.variables.getLocalVariablesAsync();
const byId = Object.fromEntries(all.map(v => [v.id, v]));

const resolve = (v, modeId, depth = 8) => {           // follow aliases across collections
  let val = v.valuesByMode[modeId];
  while (val && val.type === 'VARIABLE_ALIAS' && depth-- > 0) {
    const t = byId[val.id]; if (!t) return null;
    const c = cols.find(k => k.id === t.variableCollectionId);
    modeId = (c.modes.find(k => k.modeId === modeId) || c.modes[0]).modeId;
    val = t.valuesByMode[modeId];
  }
  return val && val.r !== undefined ? val : null;
};
const mean = (c, o) => Math.abs(c.r - o.r) < 0.002 && Math.abs(c.g - o.g) < 0.002
                    && Math.abs(c.b - o.b) < 0.002 && Math.abs((c.a ?? 1) - (o.a ?? 1)) < 0.002;

const missing = [], copied = [];
for (const v of all.filter(v => v.variableCollectionId === themes.id)) {
  const a = resolve(v, lm.modeId), b = resolve(v, dm.modeId);
  if (!a || !b) missing.push(v.name);
  else if (mean(a, b)) copied.push(v.name);
}

// 2) contrast across a resolved pair of theme tokens
const lum = c => { const f = x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
const cr = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05); };
const T = n => all.find(v => v.variableCollectionId === themes.id && v.name === n);
const pair = (fg, bg) => +cr(resolve(T(fg), dm.modeId), resolve(T(bg), dm.modeId)).toFixed(2);
```

Then tabulate the pairs you care about, e.g.

```js
[['Components/Tag/Blue/Text','Components/Tag/Blue/Background'],
 ['Components/Tag/OnSolid','Components/Tag/Blue/Solid']].map(([f, b]) => f + ' on ' + b + ' = ' + pair(f, b));
```

Expected output for a healthy family: text-on-background ≥ 4.5, on-solid ≥ 4.5, border-on-background 1.8–2.8.

Three extra counts worth reporting every time, because they catch the classes the token audit cannot:

```js
// unbound paints (bypass) — walk the component set, count SOLID paints with no boundVariables.color
// instances of a set whose variants are 100% raw  → deprecate or tokenise
// ratio of theme tokens that are copied  (97/466 here → 20.8 %, of which ~43 legit)
```

## 7. Visual proof

Numbers do not catch "the whole set still looks light". Render it:

```js
const frame = figma.createFrame();                       // throwaway, not in any component
frame.fills = [{ type: 'SOLID', color: { r: 0.094, g: 0.094, b: 0.078 } }]; // Neutral/900 stand-in
frame.setExplicitVariableModeForCollection(themes, themes.modes[1].modeId);
// …append createInstance() of the variants you want…
return { frameId: frame.id };
```

Screenshot `frameId`, look at it, then `frame.remove()`. `setExplicitVariableModeForCollection` on a *helper frame* is safe; setting it on real components silently pins them to one mode forever — do not do that.

What to look for in the screenshot: any chip that is brighter than the page (a copied light background), any label with no visible edge (wrong-direction border), any solid where the text disappears (contrast collapse), any element that lost its edge entirely (shadow-only separation).

## 8. Traps

- **`setExplicitVariableModeForCollection` persists.** It is a stored property, not a render hint. Use a temp frame.
- **`Grid`/`GRID` and other layout APIs are irrelevant here** — but `resize()` on an auto-layout frame resets sizing modes, so do not resize while previewing.
- **A clone does not inherit `componentPropertyReferences`** — cloning variants while adding a dimension silently unbinds `TEXT` properties. Re-bind and verify (`bad == 0`).
- **Adding a variant key is only safe when appended last.** `Style=A, Color=B, Type=C` → `Style=A, Color=B, Type=C, Size=Medium` works in place; inserting the new key first mangles every name (`=A, =B, =C`).
- **Renaming a variable is free; moving a value is not.** Changing a token's dark value touches every component that uses it — that is the point, and it is also why orphans (`Legacy/*`) must not be re-pointed without checking their consumers.
- **Icon vectors and image fills bypass the model too.** Vector `fills` bound to `Legacy/text/ink` stay ink-coloured in dark; SVG imports bring literal hex.
- **Alpha tokens** (`#000000@10`) are mode-blind by nature: check them against the *dark* surface, not the light one.
- **Do not invert.** Hue-rotating a light palette produces muddy dark colours; re-pick from the ramp using §3.
- **Copied assets are read-only.** If a node has no `mainComponent` in this file, or its name is `Component 1` / `Slot 8` / duplicated frame names, it came in by paste. Don't bind its paints to local tokens — you sever it from the source. Report and ask (§2.5).

## 9. Checklist

- [ ] 0 unbound SOLID paints in the component under review (or a documented reason).
- [ ] 0 missing dark values in `Themes`.
- [ ] 0 semantic value is a raw hex (all aliases) — a raw hex, especially from the previous brand ramp, silently ignores the mode switch.
- [ ] Every copied dark value triaged: legit (on-solid / overlay / transparent) or fixed.
- [ ] Text-on-background ≥ 4.5, on-solid ≥ 4.5, border-on-background 1.8–2.8, interactive boundary ≥ 3.0.
- [ ] Full 3-background × 5-state check run per `.opencode/skills/design-system/references/contrast-adaptive-color.md` when the change touches brand or shared semantic colours.
- [ ] No `#000000` surface, no `#FFFFFF` body text.
- [ ] Shadows that carry meaning have a border replacement in dark.
- [ ] Rendered dark screenshot inspected, not just numbers.
- [ ] Any set that is 100 % raw hex is flagged for tokenisation or deprecation, with its instance count.
- [ ] Copied assets (`Component N`, detached frames, foreign palettes) listed in the report and **left unmodified**.

## 10. Reference implementation (Tag)

Applied to `Components/Tag` (set `2062:96`, 108 variants = 9 colours × 3 styles × 2 shapes × 2 sizes) in file `JOaZeaPAZTGAT25QL9GgLm`:

- **Before:** `Purple`, `Teal`, `Brown` had no dark value at all (dark resolved to the light pastel `#F9F0FF` / `#E6FFFB` / `#FFFCF3`); `Green`/`Red`/`Blue`/`Orange` borders pointed *darker* than their dark background; every `Solid` token was a 300-level pastel under white text (2.0:1).
- **After:** the §3 table, plus `Orange` background moved 900 → 950 and `Yellow` solid 500 → 800. Every value is an alias to an existing primitive — **no new variables**, no new hex in `Themes`.
- **Left open, deliberately:** `Tag / Colorful` (`2002:11747`) is 100 % raw hex with 50 instances. It cannot have a dark mode until tokenised: 11 presets × 4 roles need 6 new primitive families (`Cyan`, `Magenta`, `Geekblue`, `Gold`, `Lime`, `Volcano`) that do not exist in `Colors`. Decision required: tokenise, or deprecate in favour of `Tag`.

That last line is the pattern to copy: when a component cannot be fixed without inventing primitives, stop, measure the blast radius (instances, variants, missing ramps), and report — do not start adding colours mid-task.
