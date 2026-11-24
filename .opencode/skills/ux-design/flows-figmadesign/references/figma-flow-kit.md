# Drawing flows with the file's own flow kit (CGSI SG)

When the target file ships a **flow kit** (screen pills + diamonds + connectors),
never draw your own rectangles. Clone the kit masters, override the text, and let
its connectors do the routing.

## CGSI SG kit — measured inventory

| Piece | Node | Spec |
|---|---|---|
| Component set `Màn hình` | `20475:77420` | 1 property `Type`, radius 12 (pill = 100), auto-layout HORIZONTAL, pad 18/40, gap 12, HUG×58 |
| ├ `Type=Tên màn hình` | `20475:77417` | fill `#1A1A1A`, title Inter **Bold 16** / LH 140% `#FFFFFF`, 2nd line Inter Regular 14 `#FFFFFF` |
| ├ `Type=Bắt đầu flows` | `20475:77418` | fill `#A5A5A5`, text `#080808`, radius 100 |
| └ `Type=Kết thúc flows` | `20475:77419` | fill `#A5A5A5`, text `#080808`, radius 100 |
| Decision master | `20475:77376` | `SHAPE_WITH_TEXT` DIAMOND 222×209, fill `#DAD9CE`, stroke `#C4C4C4` 3, r6, text Inter **Medium 24** `#333333` |
| Green connector | `20475:77379` | stroke `#4ECB71` 3, ELBOWED, caps CIRCLE_FILLED → ARROW_EQUILATERAL, label Be Vietnam **SemiBold 18** `#333333` on chip `#93E396` r3 |
| Red connector | `20475:77378` | stroke `#CB4E4E` 3, same caps, chip `#E39393` |
| Board background | section `20475:77392` | `#444444`; block title Be Vietnam SemiBold 18 / LH 24 / white |

## Two traps in the MCP plugin runtime

1. **`figma.createConnector` and `figma.createShapeWithText` do not exist** in the
   bridge runtime (`no such property 'createConnector' on the figma global`).
   → **Clone a master**: `master.clone()`, then set
   `connectorStart/End = { endpointNodeId, magnet }`.
2. **`SHAPE_WITH_TEXT.children` is undefined**; its text lives in `.text`
   (`shape.text.characters`). Screen **instances** expose two TEXT nodes via
   `findAll(n => n.type === 'TEXT')`: `[0]` title, `[1]` description
   (default `"Mô tả cho màn hình"`). Reading `.children` right after
   `createInstance()` can return 1 — always use `findAll`.
3. Connector label font is **Be Vietnam SemiBold** — load it before writing
   `connector.text.characters`, or you get
   `Cannot write to node with unloaded font "Be Vietnam SemiBold"`.

## Usage rules

* Screen card: `setProperties({'Type': ...})`, then `title.textAutoResize='WIDTH_AND_HEIGHT'`
  before `characters` (otherwise the fixed 120px label wraps pills into 2 lines).
  Description: set `''` **and** `visible=false` to collapse the card to 58px.
* Connector colour carries meaning: **green = action or YES**, **red = NO**.
  Label text is the action name (`Đăng nhập`, `Tiếp tục`) or literally `YES` / `NO`.
* Magnets by relative position: pick `RIGHT→LEFT` when `|dx| ≥ |dy|` (and mirror for
  dx < 0), else `BOTTOM→TOP`. `connectorLineType = 'ELBOWED'` reproduces the legend look.
* Decisions hold ~2 short lines at 21-24px inside a 268×250 diamond; anything longer
  gets truncated with `…`. Shorten the label instead of enlarging the diamond.
* Ghost loops (Try Again / Back / Done) are *fine* — the connector routes them itself.

## Layout

Column per rank (cycle-safe longest-path), barycentre ordering inside a column,
GAPX 150 / GAPY 52, PADX 40 / PADY 100, then measure → place → attach connectors.
Do **not** hand-place connectors: attach both endpoints to node ids so they stay
attached when the flow is edited later.

Reference implementation: `scripts/figma_flow_kit.py` (CLI: `python3 figma_flow_kit.py 1 5400 3950`).

## Rules khi vẽ (đọc từ section `20475:77392`, mục "Rule khi vẽ")

| # | Rule (nguyên văn) | Cách hiện thực trong builder |
|---|---|---|
| 1 | **Đường nối ưu tiên thẳng** | magnet chọn theo trục lệch lớn hơn: `|dx| ≥ |dy|` → `RIGHT/LEFT`, ngược lại `BOTTOM/TOP`; đầu vào lấy cạnh đối diện nên đường đi thẳng khi 2 node cùng hàng/cùng cột |
| 2 | **Điểm nối Yes/No cần tách ra 2 hướng để dễ nhìn** | node `decision` giữ tập cạnh đã dùng: YES lấy hướng chính (thường RIGHT), NO lấy hướng phụ (thường BOTTOM); ≥3 nhánh thì xoay RIGHT → BOTTOM → LEFT → TOP |
| 3 | **Các màn hình không nằm trồng lên nhau** | layout cột theo rank + `findAll` đo kích thước thật trước khi đặt; audit sau khi vẽ phải trả `overlaps = 0` |
| 4 | **Các đường nối flows ưu tiên không chồng lên nhau nhất có thể** | barycentre ordering trong mỗi cột + fan-out: cạnh thứ 2 từ cùng một card dùng hướng phụ thay vì chạy song song cùng cạnh |

### Chỗ rule 1 và rule 4 xung đột

Connector của Figma tự route (ELBOWED), nên **không thể** tự offset đường song song.
Với các luồng có cạnh quay lui (Try Again / Back / Done) và nhiều cạnh cùng đổ về một
màn, hai rule này đá nhau: muốn thẳng thì các đường chồng nhau, muốn tách thì phải vòng.

Cách xử lý đã dùng, theo thứ tự ưu tiên:

1. Giảm số cạnh quay lui: mỗi vòng lặp chỉ giữ **một** cạnh về (hoặc thay bằng pill
   `↩ Về PK / xx`), vì pill là "điểm đến" chứ không phải đường.
2. Nếu vẫn rối: tách board thành **happy path** và **error path** (2 board), thay vì
   nhồi cả hai vào một hàng ngang.
3. Chấp nhận vòng lớn (như ví dụ "Tiếp tục" trong legend) khi chỉ có 1 vòng — legend
   của file cũng vẽ đúng kiểu này.

## Presentation rules (chốt từ demo của khách, node `20489:78948`)

| Rule | Số đo trong demo | Cách code hoá |
|---|---|---|
| **Mọi màn trên cùng một hàng phải cùng tâm Y** (để đường ngang nằm trên 1 đường thẳng) | cả happy path có `cy = 217` dù card 58 / 82 / 102px | không xếp theo `top`, luôn `y = rowY + (rowH − h) / 2` — lệch tâm 1px là line gãy khúc |
| **Khoảng cách rộng** | cạnh–cạnh ~230–290px; diamond được chừa ~700–900px một bên | `COLGAP = 260`, cột có diamond cộng thêm `150` mỗi bên |
| **Hàng cách xa** | row0 cy 217 → row1 cy 700 → row2 cy 1058 | `ROWGAP = 430` |
| **Vào điều kiện từ trái** | `PK/10:RIGHT → ◆:LEFT` | incoming luôn dùng magnet đối diện |
| **Điều kiện: phải = YES, dưới = NO** | `◆:RIGHT → YES`, `◆:BOTTOM → NO` | cố định theo nhánh, **không** theo vị trí đích |
| **Cạnh chỉ nối cột kề / thẳng đứng** | `↩ Home · đã approve`, `↩ Về PK/22`, `↩ Về PK/10` thay cho cạnh dài | connector Figma không né vật cản → cạnh dài kiểu gì cũng cắt qua card |

Kết quả kiểm chứng sau khi áp: 8 màn hàng 0 cùng `cy = 225`, **0 connector cắt card**, **0 card trồng nhau**.
