# Troubleshooting (Figma plugin API + this renderer)

## Payload / transport

| Symptom | Cause | Fix |
|---|---|---|
| `Too big: expected string to have <=50000 characters` | MCP rejects large `code` args | renderer chunks edges (18/call) and trims edges from the first call; split diagrams > ~40 edges |
| `{"raw": "..."}` with no error | MCP returned non-JSON (auth/proxy) | check `FIGMA_MCP_TOKEN`, re-run `figma_bridge.py` alone |
| `no boardId returned` | first call threw before returning | read the printed `error`/`stack`, usually a missing text style or a bad section id |

## Text

| Symptom | Cause | Fix |
|---|---|---|
| `Cannot write to node with unloaded font "Hero New Bold"` on `characters` | the file's text style uses a font that is not installed on this machine | set `characters` **while the node still uses a loaded font (Inter)**, then assign `textStyleId`. Never touch `characters`/`textAutoResize`/`textAlignHorizontal` after styling. |
| Text overflows the node box | style applied after measurement → height/width stale | the renderer pre-sets `fontSize`/`lineHeight` from the style before `characters`, which fixes measurement; verify `textOverflow: 0` |
| `fontName` returns a Symbol (`figma.mixed`) | mixed fonts in one range | read fonts via `getRangeAllFontNames(0, len)`, never `fontName.family` |

## Geometry

| Symptom | Cause | Fix |
|---|---|---|
| every edge is drawn at the board's top-left | `vectorPaths` coordinates are **local to the node bbox**; a path given in absolute coords leaves `x/y = 0` | rebase path points to `minX/minY` and set `v.x = minX; v.y = minY` (done in `polyline()`) |
| arrowheads point the wrong way | rotation of the triangle is by **entry side**: enter-left = 0°, enter-right = 180°, enter-top = 90°, enter-bottom = 270° | see `ROT` in `render.py` |
| node frame collapses to hug size | `layoutMode` + default AUTO sizing | after `resize(w,h)` set `layoutSizingHorizontal/Vertical = 'FIXED'` then `resize` again |
| `FILL` throws "can only be set on children of auto-layout frames" | host frame has `layoutMode = NONE` | the board is absolute; only node internals use auto-layout |
| content invisible / clipped | board has `clipsContent = true` | that is intentional: if something disappears, the computed layout size is wrong — fix the layout, not the file |

## Layout

| Symptom | Cause | Fix |
|---|---|---|
| ranks become 13331, 13332 … | longest-path layering + back edge = infinite growth | BFS depth (implemented); do not reintroduce the longest-path loop |
| two subgraph frames overlap | members not contiguous by rank | reorder the Mermaid so a group's members share ranks |
| labels sit far from their edge | label is placed on the longest segment, which may be a back-edge lane | acceptable for v1; shorten the Mermaid or move the annotation into the node title |

## Verification checklist

```
--dry-run  → nodes / edges / backEdges match the Mermaid
real run   → verify: {nodes: N, edges: E, arrows: E, textOverflow: 0}
screenshot → arrows enter the correct side, no edge crosses a node, labels legible
```

## Làm việc với kit CÓ SẴN của người dùng (diamond = SHAPE_WITH_TEXT)

| Triệu chứng | Nguyên nhân | Cách sửa |
|---|---|---|
| Chữ trong diamond bị **"Điề…"** (ellipsis) dù dữ liệu đúng | Ghi `text.characters` **trước khi** `loadFontAsync` → Figma cache layout bị cắt | load đủ font (Inter Bold/Regular/Medium + font của master) **rồi mới** ghi chữ; nếu đã lỡ: ghi `''` → ghi lại chuỗi |
| Diamond trong **ảnh preview** bị cắt chữ nhưng board thật thì không | `rescale()` trên SHAPE_WITH_TEXT chỉ scale hình, không re-layout chữ | đừng kết luận từ ảnh rescale — kiểm tra bằng screenshot 1:1 của node hoặc crop 1:1 |
| Pill/card giữ width cũ, chữ **tràn ra ngoài** | instance không tự HUG sau khi đổi chuỗi | sau khi set text: `i.layoutSizingHorizontal = 'HUG'; i.layoutSizingVertical = 'HUG'` |
| Connector mới bị **ngược chiều** (mũi tên ở đầu) | master xanh trong kit có thể vẽ từ phải sang trái (`capStart = ARROW`) | luôn ép `connectorStartStrokeCap = 'CIRCLE_FILLED'`, `connectorEndStrokeCap = 'ARROW_EQUILATERAL'` |
| Đường nối chạy qua **chip YES/NO** hoặc qua card khác | connector không né vật cản; 2 cạnh cùng nằm giữa 1 khe | override magnet cho từng cạnh: phần tử thứ 5 của edge = `"R:B"` (đi ra phải, vào đáy) — hỗ trợ `R/L/T/B` |

### Override magnet theo từng cạnh

```json
["s3", "s4", "Đăng nhập xong", "a", "R:B"]
```

Dùng khi: nhánh phụ phải vòng qua chỗ khác, hoặc cần tránh nhãn của cạnh bên cạnh.
