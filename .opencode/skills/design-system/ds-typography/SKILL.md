---
name: DS Typography
description: Thang typography 12 bậc: cặp size/line-height, quy tắc 4px grid, tracking, kiểm tra bằng dấu tiếng Việt.
---

# DS Typography — the numbers

> **Dùng khi:** Define and maintain the numeric side of a Figma design-system typography scale — which px sizes exist, the line-height formula derived from size (Vietnamese-diacritic safe, 4px grid), the gap formula between a title and its body, letter-spacing rules, and (when needed) paragraph spacing. Use when building or auditing text styles, when line-heights or title-to-body spacing are hand-picked and drifting, when a size scale must be even integers on a 4px grid, or when new spacing rules between typography roles must be added without breaking existing tokens. Binding those tokens into Figma styles/nodes is owned by `ds-token-builder`. Use when building or auditing text styles, when line-heights are hand-picked and drifting, when a size scale must be even integers on a 4px grid, when type tokens need to survive an extra family or mode, or when new spacing rules between typography roles must be added without breaking existing tokens. Binding those tokens into Figma styles/nodes is owned by `ds-token-builder`.
>
> **Đường dẫn:** `.opencode/skills/design-system/ds-typography/SKILL.md` · **Nhóm:** Design System · **Tên gốc:** `ds-typography` · **Vai trò:** Con số typography: bậc size, line-height, tracking, gap title↔body

`ds-token-builder` owns *how* typography tokens are bound into Figma. This skill owns *which numbers exist and why*: the size ladder, the line-height derived from each size, tracking, and the spacing that may later sit between type roles.

Every rule here is deterministic, re-runnable and idempotent, so a scale can be regenerated after any change instead of being re-drawn by hand.

**Jump to:** [canonical scale](#the-canonical-scale) · [line-height formula](#line-height-formula) · [title ↔ body gap](#title--body-gap-formula) · [article composition](#article-composition-news--long-form) · [tracking](#letter-spacing-tracking) · [validation](#validate-with-real-diacritics) · [extending with spacing](#extending-paragraph-spacing-reserved) · [checklist](#checklist)

## Ownership split

| Concern | Skill |
|---|---|
| Which sizes / line-heights / tracking exist, formulas, validation copy | **this one** |
| Naming the variables, binding them to text styles and layers, unbinding, modes per family, migration from legacy collections | `ds-token-builder` |

Contract between them:

- the size ladder lives in one collection (`Typo`) as **one group per px step**: `Size/14/Size` and `Size/14/LineHeight`;
- every value is a **px FLOAT**, never `PERCENT`, never `AUTO`;
- group names are the px number, never t-shirt names (`Size/14`, not `Size/md`);
- a variable and a group may never share a path — that is why each step carries leaf variables (`/Size`, `/LineHeight`) instead of naming the variable `Size/14`.

## The canonical scale

Twelve steps. Sizes are even integers, line-heights sit on a 4 px grid, and the pair is always shipped together.

| Step | Line height | Ratio | Typical roles |
|---|---|---|---|
| 10 | 14 | 1.40 | `Avatar/XS`, `Chart/Center Label`, dense meta |
| 12 | **16** | 1.33 | captions, table header/cells, tabs (small), tags, stepper text |
| 14 | 20 | 1.43 | body default, buttons, form, table body, nav-link, code |
| 16 | 24 | 1.50 | body large, title-sm, avatar MD |
| 18 | 28 | 1.56 | title-md, avatar LG |
| 20 | 28 | 1.40 | chart center value |
| 22 | 32 | 1.45 | title-lg |
| 24 | 36 | 1.50 | avatar XL |
| 28 | 40 | 1.43 | display-sm |
| 36 | 52 | 1.44 | display-md |
| 48 | 68 | 1.42 | display-lg (tracking −2) |
| 64 | 88 | 1.38 | display-xl (tracking −2) |

Rules that make this table trustworthy:

- **Even integers only** — odd values (`13`, `11`) round to the neighbour, minimum 10. Odd sizes are how a scale starts drifting. The one sanctioned exception is the component ladder below.
- **Line-height on a 4 px multiple** — rows, cards and 8 px grids then stack without half-pixels.
- **Never `PERCENT`** — a percentage re-derives every time the size changes and silently reshuffles baselines. Resolve to px once.
- **12 → 16, not 14.** The single most-debated cell in the table: 12 px text with 14 px line-height clips stacked Vietnamese diacritics in dense tables. 16 is the smallest value that keeps the tone marks clear while still fitting a 32 px table header.
- Ratios are an *output*, not an input. Do not start from "1.5 everywhere" — start from the size and let the formula (below) place the line-height.

## Line-height formula

The table above is generated, not memorised. The formula is the one specced in the file (`Công thức Typo`, frame `8030:239619`) — **one ratio above 16 px, fixed values below**:

```
FS ≤ 12        → LH 14
12 < FS ≤ 14   → LH 20
14 < FS ≤ 16   → LH 24
FS > 16        → CEIL(FS × 1.35 / 4) × 4
```

```js
// ds-typography — canonical line-height from font size
const lhFor = fs =>
  fs <= 10 ? 14 :                       // compact floor (10)
  fs <= 12 ? 16 :                       // 12 → 16: file decision, overrides the spec's 14 (see note)
  fs <= 14 ? 20 :                       // 13, 14
  fs <= 16 ? 24 :                       // 15, 16
  4 * Math.ceil(fs * 1.35 / 4);         // 18→28 20→28 22→32 24→36 28→40 36→52 48→68 64→88 80→108 90→124 100→136
```

How to read it:

1. **Up to 16 px the values are fixed, not ratio-derived** — 14 / 16 / 20 / 24. Ratio maths at small sizes produces either cramped (1.15) or loose (1.6) text, and body sizes must stay predictable in dense tables.
2. **Above 16 px there is exactly one ratio: `1.35`, rounded up to the next multiple of 4.** 1.35 is the smallest ratio that still clears stacked Vietnamese marks above and descenders below (`Ắ Ố Ự Ợ`) at display sizes. Do not "improve" it per range — that is how 80/90/100 end up at 1.40 / 1.378 / 1.40 with no rule behind it.
3. **`CEIL`, never `round`** — rounding down clips diacritics at the margin, which is the one failure that is invisible in numbers and obvious to a Vietnamese reader.

> **Spec drift to keep in mind:** the in-file spec still reads `FS ≤ 12 → LH 14`. The build decision for this system is **12 → 16** (12 px text with 14 px line-height clipped stacked marks in 32 px table headers). Treat the code above as canonical and update the spec text when the frame is next edited; never let the two diverge silently.

Assert the formula against the table in one line, so a "small tweak" cannot silently change eight steps:

```js
const TABLE = { 10:14, 12:16, 14:20, 16:24, 18:28, 20:28, 22:32, 24:36, 28:40, 36:52, 48:68, 64:88 };
return Object.entries(TABLE).filter(([s, lh]) => lhFor(+s) !== lh);   // expect []
```

Sizes above 64 are not part of the ladder yet; if they are added, they inherit the `×1.35` rule unchanged (`80 → 108`, `90 → 124`, `100 → 136`).

### Manual overrides

Some roles are deliberately off-formula (a hero display, a one-line badge). Do not special-case the formula — put `manual` in the **variable's description** and let the generator skip it:

```js
if (/manual/i.test(v.description || '')) continue;
```

Keep the description self-documenting: `manual — display-xl kept at 88 (hero lockup)`. This makes re-running the formula safe forever.

### Sizes outside the ladder

Never invent a 13 px role for **copy**. If a design "needs" a size between steps, the design needs a different line-height relationship — pick the nearest step, or add a **new even step** and regenerate. Adding a step means: create `Size/<px>/Size` + `Size/<px>/LineHeight` in the same group, run `lhFor`, bind, validate. Nothing else in the system changes.

### Component-relative scale (the one sanctioned odd step)

Controls are sized by the *control*, not by the text: a 28 / 32 / 40 px field ladder reads as even only if the text steps **12 / 13 / 14**. Use 14 for both the 32 and 40 px control and the three sizes look like two.

| Control | Text | LH | Field padding (1 px stroke) |
|---|---|---|---|
| 28 | 12 | 16 | 5 |
| 32 | 13 | 20 | 5 |
| 40 | 14 | 20 | 9 |

Rules for this ladder:

- 13 exists **only** inside the component family (`Form/*`); body copy, titles and editorial text keep to the even ladder.
- Ship it properly: `Size/13/Size` = 13 and `Size/13/LineHeight` = 20 (formula: `12 < FS ≤ 14 → 20`), same `Size/<n>` group naming as every other step.
- Style set is 3 sizes × 2 weights: `Form/Large`, `Form/Medium`, `Form/Small` (Regular — values, placeholders) plus `Form/Large 500`, `Form/Medium 500`, `Form/Small 500` (labels, required marker). Keeping the `500` names aligned with the `Body/body-M 500` convention means a designer never has to guess.
- `Form/Medium` must actually be 13. A 14/20 copy of `Form/Large` hiding behind the name is the exact bug that makes a form look uneven at three sizes.
- Helper/notice text does **not** follow this ladder: it stays 12/16 at every control size (`Body/body-S 400`), so the message never grows louder than the field.

## Letter-spacing (tracking)

Two tokens cover a whole product:

| Token | Value | Applies to |
|---|---|---|
| `LetterSpacing/none` | 0 px | every size ≤ 36 |
| `LetterSpacing/tight` | −2 px | display sizes (48, 64) |

- Tracking is a *display* correction: large text set at default tracking looks gappy, small text never needs negative tracking.
- Keep it in the same collection as the sizes so a family-mode switch carries it along.
- Resist a token per size: `48/−2` and `64/−2.5` is a designer opinion, not a system, until three products ask for it.

## Validate with real diacritics

A formula is only correct if the tallest glyph stack still fits. Validate **in the file**, with the real text styles:

- one row per text style: `name` (tertiary) + sample + `size / lineHeight` metrics;
- sample copy must carry every Vietnamese tone on tall vowels: `ẮẰẲẴẶ Đđ ỐỒỔỖỘ ỨỪỬỮỰ ỢỚỜỞỠ ỸỶỴỲ`, plus a normal sentence;
- rows `counterAxisSizingMode = 'AUTO'`; each sample `textAutoResize = 'HEIGHT'` **after** `resize()`, because `resize()` pins a text node to a fixed height and clips the sample — which fakes a passing check;
- assert `sample.height + 0.5 >= lineHeight` for every row, then screenshot and read it. Numbers miss clipped hook marks; eyes do not.

Repeat on a second font family before shipping the scale — `Noto Sans` is ~4 % wider than `Inter` and its tone marks sit higher; a scale that only works for one family is a scale that will break on the next.

## Title ↔ body gap formula

Space between a title and the body under it is not a fixed number — a 100 px title needs more air above a 50 px body than a 24 px title needs above a 14 px body, and the honest reference is the **body's line height**, not the title's size. The formula specced in the file (`Công thức Gap cho text văn bản`, frame `8059:87388`):

```
relationship = bodyFS / titleFS
gapRatio     = CLAMP(0.5 + 0.5 × relationship, 0.5, 1.0)
Gap          = CEIL(bodyLH × gapRatio / 4) × 4
```

```js
// ds-typography — gap between a title and the body that follows it
const gapFor = (titleFS, bodyFS, bodyLH) =>
  4 * Math.ceil((bodyLH * Math.min(1, Math.max(0.5, 0.5 + 0.5 * bodyFS / titleFS))) / 4);
```

Reference values for the title/body pairs used in the scale demo:

| Title FS | Body FS (1/2) | Body LH | Gap | Body FS (1/3) | Body LH | Gap |
|---|---|---|---|---|---|---|
| 100 | 50 | 68 | **52** | 34 | 48 | **36** |
| 90 | 46 | 64 | **52** | 30 | 44 | **32** |
| 80 | 40 | 56 | **44** | 26 | 36 | **24** |

Why it behaves the way it does:

- **Ratio, not pixels.** `bodyFS / titleFS` is the hierarchy signal: a body at half the title's size is a clear subtitle (gap ≈ 0.75 × bodyLH); a body at a third is a supporting block (gap ≈ 0.67 × bodyLH).
- **The clamp matters.** Without `0.5` a tiny caption under a huge title would produce almost no gap; without `1.0` a body as large as the title would produce a gap larger than a paragraph.
- **`bodyLH` is the unit of measurement**, so the gap always scales with reading rhythm, and it stays correct when the body's line-height changes.
- **CEIL to 4 px**, same grid rule as line-height. Never `round`.
- **Override escape hatch** for special layouts (hero lockups, full-bleed cards): keep the computed value in the spec table and note the manual value next to it.

How to apply it in a Figma demo/layout without inventing a token: a vertical auto-layout stack with `itemSpacing = 0` and a fixed-height **spacer frame** per relationship (`gap 52`, `gap 36`). It keeps every number visible in the layer list, which is exactly what a review needs.

## Article composition (news / long-form)

Once body size is fixed, every other role on the page is derived from it — that is the test of whether the scale is a system or a pile of opinions. Reference composition with **body 18**:

| Role | Size | LH | Relationship to body | Notes |
|---|---|---|---|---|
| Category / eyebrow | 12 | 16 | 0.67× | semi-bold, tertiary colour, no tracking |
| Title | 48 | 68 | 2.67× (~2× deck) | semi-bold, tracking −2 (display rule) |
| Deck / standfirst | 24 | 36 | 1.33× | medium weight, ink colour |
| Byline · date · read time | 14 | 20 | 0.78× | regular, tertiary, one text node with separators |
| Section heading (H2) | 28 | 40 | 1.56× | semi-bold; the only role that repeats inside the article |
| Body | **18** | **28** | 1× | the anchor; everything above is a multiple of it |
| Image | — | — | — | 16:9, radius 8, 1 px border `#E7E7E5` |
| Image caption | 14 | 20 | 0.78× | regular, tertiary, credits last (`Ảnh: …`) |

Gap chain, straight from `gapFor(titleFS, childFS, childLH)` — no fixed 16/24 anywhere:

| Between | Gap | Why |
|---|---|---|
| eyebrow → title | 12 | `gapFor(48, 12, 16)` — clamp floor, the eyebrow must hug the headline |
| title → deck | 28 | `gapFor(48, 24, 36)` — 0.75 × deck LH |
| deck → byline | 16 | `gapFor(24, 14, 20)` — metadata belongs to the deck, not to the body |
| byline → image | 28 | `gapFor(14, 18, 28)` — image is body-level content |
| image → caption | 20 | `gapFor(18, 14, 20)` — caption is bound to its image |
| caption → body | 28 | `gapFor(14, 18, 28)` — one body line before reading starts |
| body ¶ → body ¶ | 28 | `gapFor(18, 18, 28)` — one line of air, no `paragraphSpacing` token yet |
| body ¶ → H2 | 40 | **one full line of the heading itself** (`= LH.h2`), not the gap formula |
| H2 → body ¶ | 24 | `gapFor(28, 18, 28)` — the heading is the "title", the paragraph is the "body" |

Section headings are the one asymmetric case: the formula is symmetric, but a heading must **attach to the paragraph below it, not to the paragraph above**. So the gap above a heading is its own line-height (40) and the gap below is `gapFor(h2, body, bodyLH)` (24) — a 40/24 pair that reads as "new section here". Do not push the asymmetry into the formula; keep it as an explicit rule in the composition table, or the next heading in the system will disagree.

Rules that keep the composition honest:

- **Body is the anchor.** Pick it first (here 18 because the column is ~65 characters wide at 772 px), then derive: deck ≈ 1.33 × body, title ≈ 2 × deck, meta/caption ≈ 0.78 × body.
- **One column width.** 772 px content width at 18 px gives 60–70 characters per line; wider than that and the reader loses the line.
- **Image is a layout block, not a text role** — its 16:9 box and caption gap are the only typographic decisions.
- **Every gap is a named spacer** in the layer list (`gap 28`), so a review can check the formula without opening a spec.
- **Split long copy into sections of 2–3 paragraphs**, each under an H2: a 900 px column of uninterrupted 18 px text is unreadable past ~6 paragraphs, and the H2 gives the reader a re-entry point.
- **Images in this MCP runtime:** `figma.createImageAsync(url)` is not supported (`createImageAsync is not a supported API`). Use a 16:9 frame with a neutral fill and a small label instead of a broken image; if a real photo is needed, the file owner must place it.

## Extending: paragraph spacing (reserved)

Paragraph spacing *inside* one style is still a reserved slot — the title↔body gap above is the only relationship specced so far.

| Need | Token | Where | Notes |
|---|---|---|---|
| Space between paragraphs **inside one style** | `Size/<px>/ParagraphSpacing` | `Typo`, third leaf of the existing group | keeps the "variable + group never share a path" rule intact; bound with `setBoundVariable('paragraphSpacing', …)` |
| Space between **roles** (title → body, label → value) | `TypeGap/<role>` (e.g. `TypeGap/TitleToBody`) | `Typo` | role-to-role, not size-to-size: the pair matters, not the numbers. Derive from the gap formula above, never eyeball it |
| Space in a **layout stack** around text | `Spacing/Section/*`, `Spacing/Component/*` | `Spacing` | layout concern; do not duplicate it as a type token |

Guidance:

- spacing tokens are px, even, and on the same 4 px grid as line-heights;
- a gap between roles is expressed once and reused — never per component, or `Dialog` and `Card` drift apart;
- `paragraphSpacing` is **not** a line-height fix. If a paragraph looks tight, the line-height is wrong, not the paragraph gap;
- every new token must arrive with a validation row in the same frame as the size samples, so the visual check stays a single screenshot.

## Reference implementation (Figma file state this was derived from)

- 48 text styles → 12 size pairs, 5 bound fields each (`fontFamily`, `fontStyle`, `fontSize`, `lineHeight`, `letterSpacing`).
- `Typo` collection: `Family/Base`, `Weight/{Light,Regular,Medium,Semi Bold,Bold,Extra Bold}`, 12 × (`Size/<px>/Size` + `Size/<px>/LineHeight`), `LetterSpacing/{none,tight}`.
- Font family is expressed as **collection modes** (`Inter`, `Noto Sans`); the mode *is* the family name, weights are per-mode strings.
- Known open items: `Size/10` sits below the documented 10–64 range floor used by two roles (`Avatar/XS`, `Chart/Center Label`) — bump to 12 or keep 10 as a documented exception; `Title/display-xl` at 64/88 may be manually tightened to 80 for hero layouts.

## Checklist

- [ ] Size ladder is even integers, 10–64, one group per step with `Size` + `LineHeight` leaves
- [ ] Every line-height produced by `lhFor()` (assert against the table, 0 diffs)
- [ ] No `PERCENT` / `AUTO` line-height anywhere in the collection
- [ ] Tracking reduced to `none` / `tight`, applied only to display sizes
- [ ] Manual overrides marked in variable `description` with a reason
- [ ] Validation frame built with real diacritics, 0 clipping, screenshot reviewed, re-checked on the second family
- [ ] Contract with `ds-token-builder` respected: px FLOATs, group per step, no variable/group path collision
- [ ] Title ↔ body gap derived from `gapFor(titleFS, bodyFS, bodyLH)` — never a fixed 16/24, never eyeballed
- [ ] If paragraph spacing was added: `ParagraphSpacing` leaf or `TypeGap/<role>` tokens, same 4 px grid, validated in the same frame
