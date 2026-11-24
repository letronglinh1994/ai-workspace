# Bootstrapping the flow kit in a project that has none

Thứ tự bắt buộc khi sang dự án mới: **audit → tạo kit → vẽ flow**. Không vẽ flow bằng
rect tự chế nếu file đã/chưa có kit; luôn dùng component để sau này sửa 1 chỗ ăn cả file.

## 0. Audit trước (30 giây)

```js
// có kit chưa?
const set = figma.root.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Màn hình');
const dia = figma.root.findOne(n => (n.type === 'COMPONENT' || n.type === 'SHAPE_WITH_TEXT')
        && /Điều kiện|Condition|Correct/i.test(n.name));
const conn = figma.root.findOne(n => n.type === 'CONNECTOR');
```

| Kết quả | Việc làm |
|---|---|
| có set `Màn hình` + diamond | dùng luôn, điền `kit.json` bằng id thật rồi `figma_flow_kit.py --kit` |
| chưa có | chạy `kit_bootstrap.py`, rồi vẽ |
| chưa có **connector** nào trong file | xem §3 — connector không tạo được bằng API |

## 1. `kit_bootstrap.py` tạo ra gì

```bash
python3 kit_bootstrap.py --file-key <KEY> --session <SID> --host <SECTION_ID> --out kit.json
```

| Thành phần | Spec (đo từ kit CGSI, node `20475:77392`) |
|---|---|
| `COMPONENT SET "Màn hình"` — 1 property `Type` | auto-layout **VERTICAL**, pad 16, gap 8, HUG cả 2 chiều |
| ├ `Type=Tên màn hình` | fill `#1A1A1A`, radius 12, `Label` Inter **Bold 16** LH140 `#FFFFFF` + `Description` Inter Regular **14** LH140 |
| ├ `Type=Bắt đầu flows` | fill `#A5A5A5`, radius **100** (pill), label `#080808`, description ẩn |
| └ `Type=Kết thúc flows` | fill `#A5A5A5`, radius 100, label `#080808`, description ẩn |
| `COMPONENT "Điều kiện"` | frame 268×250: VECTOR diamond (`M 134 0 L 268 125 L 134 250 L 0 125 Z`) fill `#DAD9CE` stroke `#C4C4C4` 3px + `Label` Inter **Medium 21** `#333333` canh giữa |
| `connector-green` / `connector-red` | clone từ connector có sẵn: stroke `#4ECB71` / `#CB4E4E` 3px, ELBOWED, cap `CIRCLE_FILLED → ARROW_EQUILATERAL`, label Be Vietnam SemiBold 18, chip `#93E396` / `#E39393` r3 |

Output `kit.json`:

```json
{ "fileKey": "...", "session": "...", "host": "20441:1331",
  "kit": "20496:894", "set": "20496:900", "diamond": "20496:907",
  "green": "20496:950", "red": "20496:954" }
```

## 2. Vẽ flow

```bash
python3 figma_flow_kit.py 1 4200 130 --kit kit.json          # flow 1 đặt tại (4200,130)
```

Builder dùng đúng công thức trình bày: tâm hàng thẳng, YES→phải / NO→xuống,
cạnh chỉ nối cột kề, COLGAP 260 (+150 mỗi bên diamond), ROWGAP 430.

## 3. Ba giới hạn của runtime MCP (đã kiểm chứng)

| API | Trạng thái | Cách xử lý |
|---|---|---|
| `figma.createShapeWithText()` | **không có** | diamond được tạo bằng **component** gồm VECTOR + TEXT (nhìn giống hệt, còn override được chữ) |
| `figma.createConnector()` | **không có** | clone 1 connector có sẵn trong file (`page.findOne(n => n.type==='CONNECTOR')`). Nếu file trắng: vẽ/copy 1 connector vào file rồi chạy lại bootstrap, hoặc vẽ tay 2 master rồi khai id vào `kit.json` |
| `connector.clone()` | chạy, nhưng **mất `textBackground.fills`** | builder set lại chip theo màu nhánh sau khi clone |

Thêm: `connector.text` dùng font riêng (Be Vietnam SemiBold ở CGSI) → luôn
`loadFontAsync` với fallback `Inter SemiBold`; và `instance.findAll(n => n.type === 'TEXT')`
là cách đọc chữ đúng (`.children` trên instance mới tạo có thể trả thiếu).

## 4. Checklist trước khi báo xong

```
kit:     3 variant + 1 diamond + 2 connector master, đều nằm trong frame "FLOW KIT"
flow:    lineCrossCards = 0 · nodeOverlaps = 0 · textOverflow = 0
         connector count == edge count · 100% label không rỗng
         mọi node hàng 0 cùng cy (đường ngang thẳng)
```

## 5. Bẫy “section tự nhả con” (đã gặp thật)

Khi dời một frame ra **ngoài biên của Section**, Figma tự động **đưa nó lên page**
(`parent` thành page, không còn là con của section) — và lần `resize` section sau đó
tính lại theo các con còn lại nên section bị co nhỏ, trông như “mất flow”.

Thứ tự đúng khi xếp nhiều board vào một section:

```js
section.resizeWithoutConstraints(đủRộng, đủCao);   // 1. nới section TRƯỚC
section.appendChild(board);                        // 2. gắn lại vào section
board.x = X; board.y = Y;                          // 3. đặt vị trí
// 4. cuối cùng mới resize lại theo max(x+w), max(y+h)
```
