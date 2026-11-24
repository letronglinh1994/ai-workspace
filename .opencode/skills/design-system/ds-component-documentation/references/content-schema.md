# `content.json` — schema

Input for `scripts/doc_tool.py fill`. Every key is optional: the tool fills only the sections you provide, so you can run it twice (texts first, variants/sizes later).

```bash
python3 scripts/doc_tool.py fill \
  --file-key <FILE_KEY> --session <SESSION_ID> --template <TEMPLATE_FRAME_ID> \
  --content ../references/content-button.example.json --dry-run
```

Drop `--dry-run` to write. The dry run prints every slot it would touch (`set "old" -> "new"`); if a slot is missing it prints `! missing text node` — fix the template, not the JSON.

## Top level

| Key | Type | Filled into |
|---|---|---|
| `description` | string (`\n` = line break) | Description column, body text, width 382 |
| `library.intro` | string | Library column, intro line |
| `library.style` / `.state` / `.size` | string | Library column, 3 rows (Style / State / Size) |
| `highlights.title` / `.sub` | string | Highlights section header (48px title + 16px sub) |
| `highlights.items[3].title` / `.body` | string | 3 highlight columns (title 22, body ≤3 lines @509) |
| `librarySection.title` / `.sub` | string | Variant-library header |
| `blocks[]` | array | One block per `Type`, in display order |
| `states[]` | string[5] | Column → `State` property (`Default`, `Hover`, `Active`, `Focus`, `Disabled`) |
| `stateLabels[]` | string[5] | Optional display override for the state label under each cell |
| `extraProps` | object | Extra variant properties applied to **every** library cell (e.g. `{"Button Size": "40px"}`) |
| `sizes` | object | Sizes section (3 sizes × 2 forms) |
| `rules` | object | "Usage Guidelines for AI" |

## `blocks[]`

```json
{
  "type": "Primary",
  "title": "Primary — hành động chính",
  "desc": "Khi nào dùng + một nét thị giác (fill, radius). ≤2 dòng @1750.",
  "stateDesc": ["…", "…", "…", "…", "…"]
}
```

- `type` must equal a `Type` value in the component set.
- `stateDesc` is positional: index = column = `states[index]`. Always 5 entries, one per state, each naming a **measured** token colour or behaviour.
- Block count is reconciled automatically: missing blocks are cloned from the last one, surplus blocks are deleted.

## `sizes`

```json
{
  "sectionTitle": "Các kích thước · 3 Size",
  "sectionSub":  "…cao/padding/chữ/icon/bo khoá trong component; ngang luôn HUG; FILL chỉ khi cố ý…",
  "blockTitle":  "3 kích thước × 2 dạng",
  "blockSub":    "…",
  "type":        "Primary",
  "rows": [
    [ { "size": "40px", "name": "40px",            "label": "Lưu thay đổi", "desc": "Cao 40 · padding-x 19 · chữ 14/20 · icon 16 · bo 8. Dùng cho…" },
      { "size": "32px", "name": "32px",            "label": "Lưu thay đổi", "desc": "…" },
      { "size": "28px", "name": "28px",            "label": "Lưu thay đổi", "desc": "…" } ],
    [ { "size": "40px", "name": "40px · chỉ icon", "desc": "Ô 40×40 · padding 11 · icon 16 · bo 8. …" },
      { "size": "32px", "name": "32px · chỉ icon", "desc": "…" },
      { "size": "28px", "name": "28px · chỉ icon", "desc": "…" } ]
  ]
}
```

- `rows[0]` = **có nhãn** (`Only Icon = false`, label written from `label`), `rows[1]` = **chỉ icon** (`Only Icon = true`).
- Only `size` values that exist on the component set are accepted; everything else must be measured first (see `ds-component-documentation.md` §6).
- All size instances are forced to `HUG` after writing.

## `rules`

```json
{ "title": "Usage Guidelines for AI", "sub": "Bốn quy tắc bắt buộc…", "items": [ { "title": "…", "body": "…" } ] }
```

- Row count is reconciled with `items.length`: clones the last row when short, deletes when long, then renumbers `1…n` automatically.
- Keep `sub` consistent with `items.length` ("Bốn quy tắc…").

## Variant plumbing (multi-grid blocks)

| Key | Type | Meaning |
|---|---|---|
| `propsBase` | object | Variant properties applied to **every** library cell (e.g. `{"Size": "40px"}`) |
| `rowProps` | object[] | Per-**row** properties, index = grid index. Button: `[{}, {"Only Icon": "true"}]`; Form Field: `[{"Label":"true"},{"Label":"true"},{"Label":"false"},{"Label":"false"}]` |
| `gridStates` | string[][] | Per-grid state list when the block has more than one row of different states (Form Field: `[["Default","Focused","Filled"],["Error","Success","Disabled"], …]`). Falls back to `states[]` |
| `states` | string[] | Single state list shared by every grid |
| `stateLabels` | string[] \| map | Label under each cell; a map keyed by state name works for multi-grid blocks |
| `stateDesc` | string[] \| map | Desc under each label; map keyed by state name is shared across blocks, `blocks[i].stateDesc` overrides it |
| `typeKey` / `stateKey` | string \| `false` | Override the property names if the set calls them differently (default `Type` / `State`). **`false` = the set has no `Type`** (Multi Select) → nothing is written for it |
| `blocks[i].props` | object | Extra properties for one block, merged last. Used when the block axis itself is a property: Multi Select `{"Size": "40px"}`, Tag `{"Style": "Soft"}` |
| `blocks[i].stateDesc` | object | **Per-block** cell descriptions, keyed by the cell value. Use it whenever the same value reads differently per block (Tag: `Soft/Blue` = `#E6F4FF/#0958D9`, `Solid/Blue` = solid fill + white text). A top-level `stateDesc` still works and is used as fallback |
| `stateKey: 'Color'` / `'Style'` | string | The "state" of the grid is not always a state. Tag/Avatar → `Color`; Alert → `Style` (rows = Size, cells = Style) |
| `--no-sizes` (doc_build) | flag | Skip the sizes section when **size is already a row axis** (Tag 24/20, Avatar XL→XS, Alert Default/Small). The size ladder then lives in the block subtitle, and the grid holds all variants |
| `--cells 9` (doc_build) | int | Nine columns is the max that still reads: used for Tag (9 colors) and Avatar (9 colors). Add a post-pass that widens and centers the cell texts |
| `instanceSizing` | `"HUG"` \| `"FILL"` | Library/size cell instance sizing. Buttons → `HUG`, inputs → `FILL` |
| `library.titles` | string[3] | Optional override of the three Library row headings (`5 kiểu` → `10 kiểu` …) |
| `layoutFix` | boolean (default `true`) | After writing: set the 3 columns `FILL` height, convert rotated `LINE` dividers into 1 px `FILL`-height rectangles, set every grid cell `FILL` height. Turn off only when auditing the old layout. |

**Property keys are resolved automatically**: `Label` is written as `Label#8073:5` under the hood, so pass the plain name in JSON — including booleans as `"true"` / `"false"` strings, which the tool converts.

## `icons`

```json
"icons": {
  "page": "2035:2184",
  "highlights": ["Target", "TextAa", "Ruler"],
  "rules": ["Cube", "TreeStructure", "Faders", "ArrowsInSimple"]
}
```

Optional. Swaps the glyph in each 66×66 icon slot for a **Phosphor** set found by name on `page`:
`highlights[]` = the 3 highlight columns, `rules[]` = the AI rule rows, in reading order.

- Uses the `Weight=Regular` variant, keeps the old instance's size (32×32) and **keeps the fill's variable binding**.
- Safe to run alone: `{"icons": …}` with no other keys performs a pure icon pass.
- Names must match `COMPONENT_SET.name` exactly (`ArrowsInSimple`, not `Arrows In Simple`).

## Detected roles (what the tool assumes)

| Role | Detection |
|---|---|
| Header (logo / `@2026`) | first frame, height ≈121 — never written |
| 3-column area | the only frame with exactly 3 frame children (Description · image · Library) |
| Highlights | remaining section whose columns each start with a 66×66 frame |
| Variant library | section whose direct child blocks hold grids of 5 cells |
| Sizes | section whose block holds grids of 3 cells |
| AI rules | last section by y |

Run `python3 scripts/doc_tool.py plan …` to print the resolved roles + ids before writing. If a role is mis-detected, the template shape has drifted — fix the template, don't patch the JSON.
