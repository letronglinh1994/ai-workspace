---
name: DS Component Documentation
description: Sinh trang tài liệu component trong Figma từ content.json: audit template, plan slot, fill nội dung, kèm scripts.
---

# DS Component Documentation

> **Dùng khi:** Fill, complete and maintain a **per-component documentation page** in Figma — the "Template" sheet that holds Description, live variant library, size specs and the AI usage rules. Use when a template page still has `[AI viết content]` placeholders, when its variant grid shows the wrong `State`, when a component has more `Type`s than the template has blocks, or when the AI rules at the bottom must be written/updated. Component anatomy and variant architecture belong to `ds-component-builder`; token names and values belong to `ds-token-builder`; the sizes you quote must be **measured** from the component, never invented.
>
> **Đường dẫn:** `.opencode/skills/design-system/ds-component-documentation/SKILL.md` · **Nhóm:** Design System · **Tên gốc:** `ds-component-documentation` · **Vai trò:** Biến template doc thành trang tài liệu đúng: nội dung · variant thật · kích thước · luật cho AI

A documentation page is **not** a mockup. It is the contract an AI/dev reads before touching a component. Every slot answers one question: *what is this, what does it look like in every state, how big is it, and what am I forbidden to do.*

**Jump to:** [objective](#1-objective) · [anatomy](#2-page-anatomy) · [audit](#3-audit-before-writing) · [content](#4-content-writing-rules) · [variants](#5-putting-real-variants-in) · [sizes](#6-size-section) · [ai rules](#7-usage-guidelines-for-ai) · [dark mode](#8-dark-mode-policy) · [do-not-touch](#9-do-not-touch) · [icons](#9b-icons--semantics-not-decoration) · [traps](#10-figma-traps-that-bite) · [validation](#11-validation) · [output](#12-output) · [checklist](#checklist)

## 1. OBJECTIVE

A finished component page lets three readers work without asking questions:

| Reader | Needs |
|---|---|
| Designer | Which style to pick, when, and what every state looks like |
| Developer | Exact variant properties + measured sizes (height, padding, font, icon, radius) |
| AI agent | Hard rules: what to instantiate, what never to resize, what to fill |

Rules of engagement:

1. **Template first.** Always extend the existing template page — never design a new layout for docs.
2. **Real instances, real variants.** The grid must contain instances with `Type`/`State`/`Size` set, not copies of the default variant.
3. **Measured numbers only.** Every size you print must come from a read-back of the component.
4. **Short copy.** Each slot has a line budget (§4). Over budget = rewrite, don't shrink the font.
5. **Never restyle the template.** No new colours, no new type sizes, no moving sections. You fill slots.

## 2. PAGE ANATOMY

**Name and paint of the frame itself:**

| Rule | Why |
|---|---|
| Frame name = `Document · <Component>` (`Document · Button`, `Document · Form Elements`) | the old `Template [AI đặt tên]` name survives every copy and nobody knows which component a sheet documents |
| Dark copy = `Document · <Component> · Dark` | one doc per mode, same name + suffix |
| Root frame fill = **variable** `Background/Surface`, never a literal `#FFFFFF` | the dark copy is produced by frame-scoped dark mode; a literal white root keeps a white margin around an otherwise dark sheet |


Measured from the Hải Vân template (`Template [AI đặt tên]`, 1950 wide). Keep these numbers; they are the sheet's grid.

| Section | Frame | Sits at | Contents |
|---|---|---|---|
| Header | `Frame 8` (1950×121) | y 0 | Logo instance + `Hải Vân Design System` + `@2026` — **never edit** |
| 3 columns | `Frame 4` (1950, HORIZONTAL) | y 121 | `Frame 1` Description · `Frame 2` component image + caption · `Frame 3` Library |
| Highlights | `Frame 5` | below | Header (48px + sub) + Line + 3 columns, each: 66×66 icon + title 22 + body ≤3 lines |
| Variant library | `Frame 6` | below | Header + Line + **1 block per `Type`** |
| Sizes | own frame | below library | Header + Line + block: title + 2 rows × 3 cells (40/32/28 × label / icon-only) |
| AI rules | `Frame 7` | last | Header + Line + numbered rows (1 instance + title 22 + body) |

Shared metrics: section padding **100**, gap **53**, content width **1750**, columns **583 / 784 / 583**, divider = LINE 1750 wide, 1px.

**All three columns must be `layoutSizingVertical = 'FILL'`.** Description and Library carry a 1px `#EDEDED` border while the image column does not, so unequal heights draw the border as two vertical rules of different lengths plus staggered top/bottom segments — the "đường line" bug. With `FILL` the three columns share the tallest height and the rules line up.

### Variant block anatomy (the part that matters most)

```
Frame 19            ← one block = one Type (Primary)
├── Frame 11        ← block header: title 28 (≤1 line) + desc 16 (≤2 lines)
├── Frame 10        ← row 1: 5 cells, Only Icon = false   (dividers between cells)
└── Frame 13        ← row 2: 5 cells, Only Icon = true
      cell = [ INSTANCE, Frame 8 [ label 18/22, desc 16 (≤2 lines) ] ]
```

- **Buttons: row 1 = có nhãn, row 2 = chỉ icon.** Not light/dark — see §8.
- **Form controls: rows = `Label = true/false`, and when there are more than 4 states, 4 rows × 3 states** (2 rows × label, each split into *nền tảng* / *phản hồi*). Example: 6 states → `[Default, Focused, Filled]` then `[Error, Success, Disabled]`, repeated for `Label=false`. Same cell count, but cells stay 480 wide instead of 187 — a form field at 187 px is unreadable.
- Cell width 246 in the CGSI-style template, 462/480 in the Hải Vân template; never resize cells. If a component needs more columns than fit, add rows, not narrower columns.
- Column order is fixed by the component's state list. Fix the typo `Dissable` whenever you meet it.

## 3. AUDIT BEFORE WRITING

Run the bundled tool — it prints exactly the five things that are usually wrong:

```bash
cd .opencode/skills/design-system/ds-component-documentation/scripts
python3 doc_tool.py audit  --file-key <KEY> --session <SID> --template <FRAME_ID>
python3 doc_tool.py plan   --file-key <KEY> --session <SID> --template <FRAME_ID>   # resolved slots
python3 doc_tool.py fill   --file-key <KEY> --session <SID> --template <FRAME_ID> \
                           --content ../references/content-button.example.json [--dry-run]
```

`audit` is read-only. `plan` prints the detected roles + slot ids (check before writing). `fill` applies a content JSON; schema in [`references/content-schema.md`](./component-documentation/references/content-schema.md), worked example [`references/content-button.example.json`](./component-documentation/references/content-button.example.json). The tool locates slots by **structure** (child counts, cell shape), never by text, so it survives copy-changes.

| Check | Fails when | Fix |
|---|---|---|
| Placeholder inventory | any text matches `[AI viết content]`, `Mô tả …`, `Dissable` | write content (§4) |
| Block count vs `Type` count | template has 3 blocks, set has 5 types | clone a block per missing type (§5.1) |
| Variant matrix | a cell reads `Primary/Default` in every column | set properties per cell (§5.2) |
| Caption / image | image rect repainted, illustration drawn | §9 |
| Number/typo | `Dissable`, `Ba quy tắc` while 4 rows exist | rewrite the label |

Record the audit result in your output. Do not start writing until the matrix dump is understood — a wrong block↔type mapping silently duplicates a style across two blocks.

### 3b. Template provenance gate (blocking)

Trước khi ghi bất cứ thứ gì, điền đủ bảng này. Thiếu 1 dòng → **dừng và báo thiếu**, không tự dựng layout tài liệu mới.

| Trường | Giá trị |
|---|---|
| Doc node cần dựng/sửa | `<node id>` |
| Template node id (trang mẫu đã được user duyệt) | `<node id>` |
| Template width | `<px>` (mẫu Hải Vân = 1950) |
| Danh sách section theo đúng thứ tự | `header · badges · structure · variants · variable architecture · AI rules` |
| Nguồn chốt template | comment của user ("đây mới là kiểu tài liệu đúng quy chuẩn") hoặc user chỉ định |

Quy tắc:

- **Không có template → không có doc.** Trang tài liệu dựng không theo mẫu là đúng loại lỗi user đã comment "tài liệu không đúng quy chuẩn" và phải dựng lại.
- **Không trộn 2 template trong 1 file.** Nếu file có cả bản 1950 và bản 1100 cũ → hỏi user chọn, không tự chọn.
- Ghi template id + width vào báo cáo cuối. Doc không nêu template = chưa nghiệm thu.
- Sau khi dựng: chạy `ui-audit` mode C (`scripts/audit-doc.js`) so doc với template; lệch khổ/section/block phải sửa trước khi báo xong.

## 4. CONTENT WRITING RULES

Hard line budgets, derived from the slot widths. Vietnamese copy, sentence case, no marketing adjectives.

| Slot | Width | Budget | Must contain |
|---|---|---|---|
| Description | 382 | ≤10 lines (~380 chars) | what it is · anatomy · the matrix (5×5×3×2) · "everything comes from tokens" |
| Library intro | 382 | ≤2 lines | variant count + "chọn kiểu trước, rồi kích thước" |
| Library rows (5 Style / 5 State / 3 Size) | 382 | ≤2 lines each | the enumeration + one clause of intent |
| Highlight title | 509 | ≤1 line | a rule stated as an action ("Một Primary cho mỗi vùng") |
| Highlight body | 509 | ≤3 lines | why + what to do instead |
| Block title | 1750 | ≤1 line | `Primary — hành động chính` |
| Block desc | 1750 | ≤2 lines | when to use + one visual trait (fill, radius) |
| State cell label | 246–480 | 1 line | `Default`, `Disabled`… |
| State cell desc | 246–480 | ≤2 lines | **the measured token colour / behaviour**, e.g. "Nền #EDEDED, chữ #BFBDBB, không click." |
| Size cell desc | 462–480 | ≤2 lines | height · padding-x · font · icon · "Dùng cho…" |
| AI rule title | 1580 | ≤1 line | imperative: "Ưu tiên HUG — không set kích thước" |
| AI rule body | 1580 | ≤3 lines | what to do, what is forbidden, the one exception |

Writing rules:

- **State cells carry facts, not adjectives.** Print the token colour you measured; "đẹp hơn khi hover" is a defect.
- **No invented token names.** Quote only variables that exist (`Components/Button/Primary/Hover/Background`), verified by read-back.
- **Names stay in the DS's language.** `Primary`, `Disabled`, `40px` — do not translate variant values.
- **One idea per line.** No paragraph longer than 3 lines anywhere in the sheet.

## 5. PUTTING REAL VARIANTS IN

### 5.1 Block per Type — or per Size when there is no Type

```js
types = ['Primary','Secondary','Outline','Neutral','Ghost']        // Button  → block = Type
types = ['Input','Email Input', … 10 ]                             // Form Field → block = Type
types = ['40px','32px','28px']                                     // Multi Select → block = Size
```

If the set has no `Type` (Multi Select, Slider, Date Picker…), promote the **next property that actually splits the design** — usually `Size` — and say so in the block title (`40px — form chính`). Set `typeKey: false` in the content JSON so the tool stops writing a `Type` property, and pass the real property per block with `blocks[i].props`.

```js
const blocks = f6.children.filter(c => c.type === 'FRAME' && c.children.length === 3 && c.children[0].type === 'FRAME');
while (blocks.length < types.length) {           // clone last block, auto-layout reflows
  const c = blocks[blocks.length - 1].clone();
  f6.appendChild(c);
  blocks.push(c);
}
```

Delete surplus blocks the same way (the frame is a vertical auto-layout: it re-flows itself, no manual y math).

### 5.2 Cells

```js
inst.setProperties({
  'Type': type, 'State': states[col], 'Button Size': '40px', 'Only Icon': row === 0 ? 'false' : 'true'
});
```

**Resolve property keys first.** Variant props are keyed plainly (`Type`, `State`), but **boolean/text props carry a node suffix** (`Label#8073:5`, `Required#8073:6`, `Label#2048:660`). `setProperties({'Label': true})` throws *and applies nothing* — the whole call is atomic, so `Type`/`State` silently stay wrong. Build the key map once per set:

```js
const m = {};
for (const d of Object.keys(set.componentPropertyDefinitions)) m[d.split('#')[0]] = d;
inst.setProperties({ [m.Type]: 'Input', [m.State]: 'Focused', [m.Size]: '40px', [m.Label]: true });
```

- After changing a **label**, re-apply the intended sizing — for a pill that is `HUG`, for a form control it is `FILL` (see §5.4). A blanket "always HUG" line after the label write is how a sizes grid ends up with 94 px inputs.
- The text property may be exposed as `Label#2048:660`; `setProperties({'Label': …})` then fails. Override the TEXT child instead:
  `inst.findAll(n => n.type === 'TEXT')[0].characters = '…'` (set `textAutoResize = 'WIDTH_AND_HEIGHT'` first).
- Never resize a cell instance to "fit" — the variant owns its size.

### 5.3 Cell alignment — one rule per cluster

Every cell holds three things: the **element** (the instance), the **label** (name of the value), the **description** (the measured facts). A library section may use exactly **one** alignment, applied to all three, in **every block** of that section.

| Cluster | Alignment | Applies to |
|---|---|---|
| Control / text-bearing sample | **LEFT** — `cell.counterAxisAlignItems = 'MIN'`, both texts `textAlignHorizontal = 'LEFT'` | Button, Form Field, Multi Select, Alert, Dialog, Page Header, Block, Card |
| Compact glyph-like sample | **CENTER** — `counterAxisAlignItems = 'CENTER'`, both texts `'CENTER'`, text width `FILL` | Tag, Avatar, Badge, Icon, Segmented thumb, Stepper marker |

Rules that follow from it:

- **Never mix.** An avatar/library block cannot be centered while the next block of the same section is left — that reads as a bug even when each cell is internally tidy.
- **Center means all three.** Centering the element but leaving the label/desc left (or a full-width cell with a left-aligned paragraph under a 64 px circle) is the classic failure. Element, label and desc share the same axis.
- Center only works when the element is **narrower than ~40 % of the cell**; a 520 px alert or a full-width input centered in a 168 px column is not centering, it is clipping. Those belong to the LEFT cluster.
- Widths: cells `FILL`, text boxes `FILL` (not a fixed px) — otherwise the text box and the element disagree about where the middle is.

### 5.4 Two sizing families

| Family | Instance sizing in the sheet | Why |
|---|---|---|
| Buttons, tags, chips, pills | `HUG` | width *is* the content; a stretched button lies about priority |
| Inputs, selects, textareas, search | `FILL` | the control takes the form column; its natural width is meaningless in a doc cell |

A 6-state form doc at 3 columns gives 480 px cells; at 6 columns it gives 187 px and every label clips. Decide the layout from the control's minimum readable width, then pick the state split (§2).

### 5.5 Which states to show

All five, always, even when the design barely changes (§11 flags near-identical states as a DS defect instead of hiding them).

## 6. SIZE SECTION

Three sizes, two rows (`có nhãn` / `chỉ icon`), six cells. Numbers must be **read from the component**, per size:

```js
const v = set.children.find(c => c.variantProperties['Button Size'] === size && c.variantProperties['Only Icon'] === 'false');
// v.height, v.paddingLeft, v.cornerRadius, v.itemSpacing
// label: t.fontSize, t.lineHeight, t.fontName   icon: child INSTANCE width
```

Hải Vân / Button, measured (use as a format example, re-measure for other components):

| Size | Height | Pad-x | Pad-y | Label | LH | Icon | Gap | Icon-only | Radius |
|---|---|---|---|---|---|---|---|---|---|
| 40px | 40 | 19 | 9 | 14 SemiBold | 20 | 16 | 8 | 40×40 · pad 11 | 8 |
| 32px | 32 | 13 | 5 | 14 SemiBold | 20 | 15 | 6 | 32×32 · pad 7 | 8 |
| 28px | 28 | 7 | 5 | 12 SemiBold | 16 | 14 | 6 | 28×28 · pad 6 | 8 |

Format per cell: label row = `40px` (or `40px · chỉ icon`), desc = `Cao 40 · padding-x 19 · chữ Inter SemiBold 14/20 · icon 16 · bo 8. Dùng cho form, dialog, page header.`

- The size property is **not always `Button Size`**: Button uses `Button Size`, Form Field uses `Size`. Pass it as `sizeKey`.
- Form-control sizes are `FILL` inside the cell (same reason as §5.4); the second row is `Label = false` instead of "icon only".

Format for a form control: `Cao 40 · padding 9/12 · nhãn 14/20 Medium · value 14/20 · bo 8. Dùng cho form chính, dialog.`

The section's own header must state the sizing policy: **height/padding/font/icon are locked in the component; width always HUGs; FILL only when the intent is full-width.**

## 7. USAGE GUIDELINES FOR AI

These four rules are the deliverable of the sheet. Adapt the wording per component, keep the order.

```
1. CHỈ DÙNG INSTANCE, KHÔNG VẼ LẠI
   createInstance() từ set Components/<Name> (<setId>) rồi set property
   Type / State / Button Size / Only Icon / Label. Không tạo frame hay rectangle
   tự vẽ; không sửa fills, strokes, cornerRadius trên instance. Màu sai → sửa
   token Components/<Name>/* trong collection Themes.

2. CHỌN TYPE THEO THỨ BẬC HÀNH ĐỘNG
   Primary = hành động chính, tối đa 1 / vùng · Secondary = phụ quan trọng ·
   Outline = cần nhấn nhưng không cạnh tranh · Neutral = huỷ/đóng/filter, mặc
   định khi chưa chắc · Ghost = hành động nhẹ trong list/table.
   Cấm: 2 Primary cạnh nhau; dùng Primary cho hành động phá huỷ.

3. SIZE, NHÃN VÀ TRẠNG THÁI
   40px = form, dialog footer, page header · 32px = toolbar, filter bar, hàng
   bảng · 28px = inline trong ô bảng. Nhãn = động từ + đối tượng, ≤3 từ, không
   viết tắt, không ALL CAPS. Only Icon = true chỉ khi icon phổ quát + tooltip.
   Luôn map state thật; không giả lập disabled bằng opacity.

4. ƯU TIÊN HUG — KHÔNG SET KÍCH THƯỚC
   Instance tự hug theo content (nhãn + icon): không resize, không đặt
   width/height cố định. Chỉ khi có chủ đích — nút dài hết container, nút trong
   grid 2 cột — mới dùng layout sizing = FILL (FILL ngang, chiều cao giữ nguyên).
```

For a **form control** the fourth rule flips to the width rule (still four rules, different content):

```
4. NGANG FILL, CAO KHOÁ, NHÃN Ở TRÊN
   Field luôn FILL theo container (không set width cố định), chiều cao lấy
   từ Size (40/32/28). Nhãn ở trên, Required = dấu * đỏ, mỗi field một nhãn;
   placeholder chỉ là ví dụ định dạng, không thay nhãn.
```

Section sub-header must state the count: "**Bốn** quy tắc bắt buộc…". When a rule is added, update that number and the `1 2 3 4` numerals (clone the last row, then renumber).

## 8. DARK MODE POLICY

**Do not duplicate the grid in dark.** The library section stays light-only: the flow is *copy the page → switch the collection to Dark* and the whole sheet becomes the dark doc.

- Do **not** add a "Preview · Dark mode" frame, do not add dark rows to the variant grid.
- If a single preview must show dark inside the same page, scope the mode to that frame only:
  `frame.setExplicitVariableModeForCollection(themesCollection, darkModeId)`.
- Caption under the component image stays `Phiên bản Light mode`.

Rationale: two grids double the maintenance and drift out of sync; mode switching is instant and exact.

## 9. DO NOT TOUCH

| Element | Rule |
|---|---|
| Header instance (logo, `@2026`) | never restyle or unlink |
| Component image area | **Do not change its BG**, do not resize it. Hải Vân: 584×292, `#1E1E1E`, radius 1000 |
| Illustration | **Not drawn yet** — the sheet keeps the note *“Vẽ Ilus cho button ở đây, phong cách ilus + liquid glass + simple”*. No illustration skill exists; do not improvise one |
| Section order, paddings, gaps, type sizes | keep template metrics (§2) |
| Line/divider colours | inherit from the section you are editing |
| Frame name / root fill | rename to `Document · <Component>`; root fill must be token-bound (`Background/Surface`) |

If you accidentally delete a note or a placeholder frame, restore it at the same size/position (an `ABSOLUTE` positioned frame can overlay the image rect without breaking the auto layout) and say so in the output.

## 9b. ICONS — SEMANTICS, NOT DECORATION

The two icon rows in the sheet are read as signals, so a glyph that contradicts its rule is worse than no glyph. The Hải Vân template shipped with a **`RadioButton`** glyph in all 7 slots — a selection control used to explain a hierarchy rule is a lie the reader cannot catch.

Anatomy of a slot (both sections):

```
Frame 6            66×66 · fill #FFFFFF · radius 16 · pad 16 · CENTER/CENTER
└── INSTANCE       Phosphor set · Weight=Regular · 32×32 · fill bound to
                   the icon variable (Hải Vân: VariableID:8024:1940, #1F1F1D)
```

Mapping used for Button — read the rule, pick the glyph that *states* it:

| Section | Rule | Phosphor set | Why |
|---|---|---|---|
| Highlights | Một Primary cho mỗi vùng | `Target` | one focal point |
| Highlights | Nhãn là động từ, không phải danh từ | `TextAa` | wording / type |
| Highlights | Kích thước theo ngữ cảnh | `Ruler` | measurement |
| AI rules | Chỉ dùng instance, không vẽ lại | `Cube` | component |
| AI rules | Chọn Type theo thứ bậc hành động | `TreeStructure` | hierarchy |
| AI rules | Size, nhãn và trạng thái | `Faders` | properties / settings |
| AI rules | Ưu tiên HUG, không set kích thước | `ArrowsInSimple` | content shrinks to fit |

Form Field / Form Elements:

| Section | Rule | Phosphor set | Why |
|---|---|---|---|
| Highlights | Một nhãn, một field, nhãn ở trên | `TextAa` | label is text, not decoration |
| Highlights | Lỗi chỉ đổi viền và notice | `WarningCircle` | validation, not colour washing |
| Highlights | Cao khoá theo Size, ngang FILL | `Ruler` | measurement |
| AI rules | Chỉ dùng instance | `Cube` | component |
| AI rules | Chọn Type theo dữ liệu | `ListDashes` | list of input kinds |
| AI rules | Trạng thái phải thật | `Faders` | state settings |
| AI rules | Ngang FILL, cao khoá | `ArrowsOutLineHorizontal` | stretches to the column |

Rules:

- **Never reuse a control glyph** (`RadioButton`, `CheckSquare`, `ToggleLeft`) for a rule — it reads as a UI element, not documentation.
- One metaphor per sheet: if two rules use the same idea (size in both lists), pick a second angle (`Ruler` vs `Faders`) rather than repeating.
- Keep weight `Regular` across the sheet; mixing weights makes the rows look unrelated.
- Keep the bound variable — after `createInstance()` the new glyph has the master's fill. Copy the paint **with its binding**:

```js
const oldVec = old.findAll(n => n.type === 'VECTOR')[0];
const paint  = oldVec.fills[0];
const reg    = set.children.find(c => !c.variantProperties || c.variantProperties.Weight === 'Regular');
const ni     = reg.createInstance();
frame.appendChild(ni); ni.resize(32, 32);
if (paint.boundVariables && paint.boundVariables.color) {
  const v = await figma.variables.getVariableByIdAsync(paint.boundVariables.color.id);
  const p = figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: paint.color }, 'color', v);
  ni.findAll(n => n.type === 'VECTOR').forEach(x => { x.fills = [p]; });
}
old.remove();
```

`doc_tool.py fill` does this from an optional `icons` block in the content JSON (`page`, `highlights[]`, `rules[]`), and it is the only step that also runs when the rest of the content is unchanged — handy for a pure icon pass.

## 10. FIGMA TRAPS THAT BITE

| Symptom | Cause | Fix |
|---|---|---|
| Half the edits applied although the call errored | The MCP `use_figma` bridge can persist mutations made **before** the throw | Re-read the file after any error; assume partial state; clean duplicates by structural shape, not by name |
| `Cannot read property 'chars'` | No such property | use `characters` |
| `Cannot insert node at a negative index` | `children.indexOf()` on a read-only array | `Array.prototype.indexOf.call(parent.children, node)` |
| `findAll is not available on …` | `SHAPE_WITH_TEXT`, `LINE`, `VECTOR` have no children | branch on `node.type` before walking |
| `Could not find a component property with name: 'Label'` | text property is keyed `Label#2048:660` | override the TEXT child |
| Text spills out of a pill after writing a longer label | instance kept the old width | `layoutSizingHorizontal/Vertical = 'HUG'` |
| Text cut to `Điề…` in a shape | characters written before `loadFontAsync` | load fonts first; re-write `''` then the string |
| Duplicate blocks / duplicate preview frames | a previous failed run had already cloned | dedupe: keep the one whose cell count is complete, delete the rest |
| Column borders look staggered / broken | the 3 columns have unequal heights (`HUG`) | set every column `layoutSizingVertical = 'FILL'` |
| Divider stops short of the row | divider is a **rotated LINE** whose length is `FIXED`; the row grew (Error cells are taller) | replace with a 1 px `RECTANGLE`, `FILL` height; set cells `layoutSizingVertical = 'FILL'` so rows equalise |
| Screenshot shows missing text | the screenshot of a `rescale()`d clone distorts shape text | verify at 1:1 per node, never from a rescaled preview |

## 11. VALIDATION

Run the audit again after filling. Pass conditions:

```
placeholders              = 0
blocks                    = number of Type variants
cells per block           = 2 rows × number of State variants
variant matrix            = every Type appears in exactly 1 block, every State in exactly 1 column
instances HUG             = true (no fixed width on a label-only instance)
size cells                = 6 (3 sizes × 2 forms), numbers match the component read-back
text overflows            = 0 (spot-check the widest labels at 1:1)
AI rule count             = matches the sub-header number
image / illustration      = untouched
```

Also report DS defects you were told not to fix, e.g.:

- `Focus` and `Active` renders identical to `Default` (no ring, no tint) → ask for a focus token.
- A fill that should be transparent but is `#000000`.
- `Type` variants that differ only by colour where a token would do.

## 12. OUTPUT

Report in this shape:

1. **Audit** — table of what was wrong (placeholder count, block↔type mismatch, matrix, typo, image BG, missing dark).
2. **Filled** — per section, one line each, with the measured facts used (colours, sizes).
3. **Variants** — blocks × rows × states count, plus how many instances the grid now holds.
4. **Rules** — the final AI rules text (so it can be pasted elsewhere).
5. **Open items** — DS defects found, stray nodes to delete, anything you were told to leave alone.

## Bundled tool

```
.opencode/skills/design-system/ds-component-documentation/
├── scripts/
│   ├── doc_tool.py          audit · plan · fill  (CLI, subcommands)
│   ├── doc_build.py         clone the template + lay out blocks/rows/cells (geometry only)
│   ├── doc_dark.py          create / re-sync the `· Dark` twin (clone + frame-scoped dark mode)
│   ├── figma_comments.py    read / reply to reviewer comments (REST, needs a `figd_` PAT)
│   └── figma_bridge.py      MCP client (token from env / pi config)
└── references/
    ├── content-schema.md                   every JSON key → which slot it fills
    ├── content-button.example.json         Button page (5 types · 2×5 cells · HUG)
    ├── content-form-field.example.json     Form Field page (10 types · 4×3 cells · FILL)
    ├── content-multi-select.example.json   Multi Select page (3 sizes · 4×3 cells · no Type)
    ├── content-tag.example.json            Tag page (3 styles · 4×9 cells · Style × Type/Size × Color)
    ├── content-avatar.example.json         Avatar page (2 types · 5×9 cells · Type × Size × Color)
    ├── content-alert.example.json          Alert page (4 colors · 2×3 cells · Color × Size × Style)
    ├── content-segments.example.json       Segment page (3 styles · 2×3 cells · Style × Shape × Size)
    ├── content-selection-controls.example.json  Checkbox+Radio+Switch in one doc (3 blocks, 3 sets)
    ├── content-notice.example.json         Notice page (1 block · 5 single-sample rows)
    ├── content-dropdown-item.example.json  Dropdown Item page (1 block · 6 rows)
    ├── content-date-picker.example.json    Date Picker (Single / Dual, full 300–600 px samples)
    ├── content-time-picker.example.json    Time Picker (single variant)
    ├── content-block-header.example.json   Block Header (Tab off / on)
    ├── content-page-header.example.json    Item Header Filter (3 types × 3 states)
    └── content-dialog.example.json         Dialog (7 types, 400–480 px samples)
```

**Two-step workflow.** `doc_build.py` only creates geometry — blocks, rows, cells, dividers, real instances of the target set — then `doc_tool.py fill` writes every text and every variant property from the content JSON. Build once per component; re-run `fill` as often as you like (it is idempotent).

```bash
python3 doc_build.py --file-key <KEY> --session <SID> \
    --page <PAGE_ID> --name "Document · Tag" --set <SET_ID> \
    --blocks 3 --grids 4 --cells 9 --sizing HUG --no-sizes --x 0 --y 1300
```

`doc_tool.py fill` reconciles block/rule counts itself (clone last, delete surplus, renumber rules), forces `HUG` on every instance it touches, loads Inter/Be Vietnam fonts before writing, and never writes into the header or the image area.

## Two families of layout

| Family | Layout | Examples |
|---|---|---|
| **Matrix** — every variant is a small sample | blocks × rows × cells, ≥2 cells per row | Button, Form Field, Multi Select, Tag, Avatar, Alert, Segment, Page Header, Selection Controls |
| **Shelf** — each variant is a full-size object | one block, N rows, **1 cell per row** | Notice, Dropdown Item, Dialog, Date Picker, Time Picker, Block Header, Global Header |

Shelf rows are legitimate: the tool accepts 1-cell rows since §5.2's predicates were relaxed (`isGrid` = has ≥1 child frame that is a cell; `isCell` = frame ≥120 px wide containing an instance, so a 66 px icon frame never counts). Use `--cells 1` and give the content one `gridStates` entry per row.

**Fixed-size components never stretch.** Notice / Dialog / Date Picker / Time Picker / Block Header / Page Header / Segment / Dropdown Item own their width — set `instanceSizing: "FIXED"`. If a doc was previously filled with `FILL`/`HUG`, restore the intrinsic size before publishing:

```js
for (const i of doc.findAll(n => n.type === 'INSTANCE')) {
  const m = i.mainComponent;
  if (Math.abs(i.width - m.width) > 0.5) { i.resize(m.width, m.height); }
}
```

## Known traps (learned the hard way)

| Trap | Symptom | Fix |
|---|---|---|
| Per-block cell descriptions | labels update but descriptions still show the previous component's copy | `stateDesc` must live **inside `blocks[i]`** when the cell axis differs per block (Tag: colour text differs per Style). Top-level `stateDesc` is only for a cell axis shared by every block (Alert: Style) |
| Fixed-size components + `HUG` | Avatar XL became 18×36, the whole Initial block 18/14/12 | set `instanceSizing: "FIXED"` in the content JSON — the tool then leaves each instance's sizing alone; realign with `resize(w, h)` per row (avatar, icon, thumb, slider handle) |
| 9 columns inherit a 3-column `itemSpacing` | cells collapse to 88 px, the description text (90 px) overflows and every label looks shifted | after build, set `grid.itemSpacing = 8` and let cells + texts be `FILL`; 1750 − 96 − 8 dividers − 16×8 gaps ⇒ 168 px/cell |
| Resizing a fixed-size instance by hand | the letter inside an avatar jumps to the top-left corner | never `resize()` the instance's children or set their `layoutSizing` — fix the instance (`instanceSizing: "FIXED"`) and leave the master's `HUG` text + `CENTER/CENTER` frame alone |
| `resetOverrides()` as a repair | it also clears variant property values, so the whole grid snaps to the set's default variant (`XL/Orange`) and a following `fill` leaves 3 columns stuck | `resetOverrides()` → then re-apply the variant per cell **by index** with `swapComponent(realVariant)`, not through the property-key cache |
| Section detection on a 1-block library | `pick('library')` wants ≥2 blocks, so a shelf doc's library is mistaken for the sizes section and its header keeps the template text | pass `ids: {library, highlights, rules}` (node ids) in the content JSON — `doc_build.py` now returns `sections[]` for exactly this |
| One block re-laid out, the other left alone | "Thư viện" shows a centered grid on top and a left-aligned, half-empty block underneath | a section is one unit: rebuild **every** block with the same cell template, same gap, same alignment (§5.3) |
| Single-cell row | `isGrid` needs ≥2 cells, so a 1-cell row is invisible to `fill` | either keep ≥2 cells, or write that row with a targeted JS pass (Avatar `Image` block: 5 rows × 1 cell) |
| 9 cells per row | cell text is ~90px wide, descriptions wrap to 4 lines | after fill, `resize(wrap.width - 8, …)` + `textAlignHorizontal = 'CENTER'` on cell texts |
| Size is a row axis | the "Các kích thước" section duplicates the grid | build with `--no-sizes`; the size ladder lives in the block subtitle |
| `findAll` on a TEXT node | `no such property 'findAll' on TEXT node` | guard: `n.findAll ? … : String(n.characters)` |
| Frames with 1-cell rows stop being "blocks" | `blocks[1]` undefined in later passes | address the block by **node id**, not by index of a re-derived filter |
| A doc renders dark while its siblings render light | reviewer says "màu không tốt" but the tokens are correct — the frame carries a leftover `explicitVariableModes` entry (`Themes → Dark`), so every token resolves to its dark value | `node.clearExplicitVariableModeForCollection('VariableCollectionId:8024:1931')` (the property is read-only, `setExplicitVariableModeForCollection` does not exist in the bridge). Audit the whole file for the same leak — see the snippet below |
| Two identical doc frames on a page | the reviewer comments on the copy while `fill` writes to the original, and a `--fresh` rebuild leaves 3 frames with the same name | before writing: list the page children, compare `instances + text-length + size`. **Keep the copy the reviewer commented on** (comments die with the node), delete the twin, move the survivor back to the intended `x/y` |
| A border token aliased to a *background* token | the unchecked checkbox looks empty: `Components/SelectionControl/Border → Legacy/surface/hairline → Border/Default → Neutral/250 #EBEBEB`, 1.5 px on a white track | re-alias the component token to `Neutral/400 #BFBDBB` and set `strokeWeight = 1`, `strokeAlign = 'INSIDE'`; drop any second stroke left on the `Disabled` variants |
| A newly created `Themes` token looks right in light and wrong in dark | the new token points at a `Colors` primitive in **both** modes, so it never flips: `#EDEDED` track, `#E8E6E4` switch track, near-white borders on a `#1A1917` surface | set each mode separately (`Light → Neutral/150`, `Dark → Background/Elevated` / `Neutral/700`) or alias a mode-aware `Themes` token (`Border/Strong`). Always re-resolve both modes after creating a token — the fill will not jump off the screen |

### Dark-mode leak audit

```js
for (const page of figma.root.children)
  for (const f of page.findAll(n => n.type === 'FRAME')) {
    const m = f.explicitVariableModes || {};
    if (m['VariableCollectionId:8024:1931'] === '8024:11' && !/dark/i.test(f.name))
      console.log(page.name, f.name, f.id);
  }
```

Any hit is either a leak (clear it) or an intentional dark twin that is missing its `· Dark` suffix (rename it — never leave a dark frame with the light frame's name).

## Dark twin of a page (`doc_dark.py`)

Never redraw a dark doc: clone the light frame and pin the `Themes` mode to `Dark` **on the clone**. Every paint in a doc is token-bound (audited: 3 unbound paints per page — the illustration note text `#FFFFFF`, the brand mark's image fill and its inner stroke — all intentional), so the twin flips by itself.

```bash
python3 doc_dark.py --file-key <KEY> --session <SID> --doc 8231:149574        # one doc
python3 doc_dark.py --file-key <KEY> --session <SID> --page 2035:2186         # whole page
python3 doc_dark.py --file-key <KEY> --session <SID> --page 2035:2186 --fresh # re-clone after a re-fill
```

- name `"<light> · Dark"`, placed right of the light frame (gap 120), same `y`
- idempotent; `--fresh` re-clones so the twin can never drift from the light doc
- prints `sync OK` / `STALE` (instance + text + size comparison) and the bound-paint ratio
- the **illustration area keeps `#1E1E1E` in both modes** — it is a fixed fill, not a token, by design

Doing it by hand is where it goes wrong: duplicating a frame copies its `explicitVariableModes` too, so a copy of a *light* doc stays light, and a copy made from a misfired dark frame looks broken. That is exactly how Segment / Selection Controls / Notice shipped with `#1A1917` backgrounds while every other doc was white.

## Working from the reviewer's Figma comments

`figma_comments.py` reads and replies to comments through the REST API; the plugin API exposes none.

```bash
python3 figma_comments.py check --file-key <KEY>            # token scope + thread count
python3 figma_comments.py list  --file-key <KEY> --json     # id · node_id · message
python3 figma_comments.py list  --file-key <KEY> --names    # resolve node ids to names
python3 figma_comments.py reply --file-key <KEY> --comment-id <ID> --message "…"
```

- Token: `FIGMA_PAT` env → `~/.pi/agent/figma-pat.txt` → `FIGMA_MCP_TOKEN`. Needs `file_comments:read` (+ `write` to reply).
- **`figd_` tokens must go in the `X-Figma-Token` header**, not `Authorization: Bearer` — otherwise Figma answers `{"status":401}` and a naive client reports "0 comments".
- A REST error body is `{"status":…, "err":…}`, not `{"error":true}` — treat any `status >= 400` or `err` key as failure.
- There is **no resolve endpoint**: reply, then resolve by hand in the UI.
- Comments attached to nodes that were deleted keep their `client_meta.node_id` but resolve to nothing — say so explicitly instead of guessing the screen.
- One terse reviewer sentence ("màu không tốt") is usually **three defects at once**: wrong mode, one token aliased to a near-identical colour, and a component using a primitive outside the DS ramp. Fix in that order and quote the hex before/after in the reply.

## Relationship to sibling skills

| Question | File |
|---|---|
| How should the component be architected (anatomy, properties, variants)? | `ds-component-builder.md` |
| Which token exists, what is it aliased to, which mode? | `ds-token-builder.md` |
| What value should dark mode use, and does it pass contrast? | `ds-dark-mode.md` |
| What are the type sizes / line-heights / gaps? | `ds-typography.md` |
| How do I fill and validate a component's documentation page? | **this file** |

The doc page never defines values — it **quotes** them. If a quoted value is wrong, fix the component/token, then re-run the docs.

## Checklist

- [ ] Template provenance recorded: template node id + width + section order (§3b) — no doc without a template
- [ ] Doc conformance checked with `ui-audit` mode C (`audit-doc.js`): width/section/block counts match the template
- [ ] Page marker `(AI) …` after an AI pass; `✅` never used by AI
- [ ] Audit run, matrix dumped, block↔Type mapping decided
- [ ] Placeholders = 0 (including `Dissable` → `Disabled`)
- [ ] One block per `Type`; 2 rows × every `State`; `Button Size` set on every cell
- [ ] Every cell description names a real token/colour measured from the component
- [ ] Size section: 3 sizes × 2 forms, numbers measured, "Dùng cho…" present
- [ ] AI rules complete (4, numbered, sub-header count matches)
- [ ] Image area untouched; no illustration invented; caption `Phiên bản Light mode`
- [ ] Every icon states its rule (no control glyphs like `RadioButton`); 32×32 `Regular`, fill still variable-bound
- [ ] No dark duplicate added (policy §8)
- [ ] Frame named `Document · <Component>`; root fill token-bound (survives the dark copy)
- [ ] Three columns equal height (`FILL`); every divider spans its cell height exactly
- [ ] Texts within line budgets; widest labels spot-checked at 1:1
- [ ] Validation output pasted into the report
