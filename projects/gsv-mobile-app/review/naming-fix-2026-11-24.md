# Sửa naming layer — trang tài liệu Design System (GSV-Mobile-App)

- **File Figma:** `MoRZoglm5QBEAMhABK607c` (GSV-Mobile-App)
- **Ngày:** 2026-11-24
- **Chuẩn áp dụng:** `.opencode/skills/design-system/references/layer-naming.md` §2–§4, §7, §8
- **Phạm vi thao tác:** chỉ `node.name = …`. Không đổi text, fill, stroke, layout, cấu trúc, thứ tự section, kích thước; không thêm/bớt/xoá node; không resolve comment; không đổi tên page.
- **Công cụ đo:** `ui-naming/scripts/audit-naming.js` (scope = page, `CHECK_SCREEN_CODES = false`) · đổi tên theo lô 150 node/lần bằng script tương đương `rename-apply.js` (dry-run → apply → audit lại). Script tự bỏ qua: instance subtree, `COMPONENT`/`COMPONENT_SET`, page có `✅`.

## 1. Kết quả theo page

| Page (id) | Node quét | Đã đổi | Còn tên mặc định (bỏ qua) | `defaultNameRate` trước → sau | `shapeNamed` trước → sau | `imageAuto` trước → sau | `siblingDuplicateGroups` trước → sau |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Button `2035:2186` | 1 595 | 410 | 5 | 25.2% → **0.3%** | 35 → **0** | 1 → **0** | 9 → 3 |
| Tabs `2035:2192` | 725 | 190 | 4 | 26.0% → **0.6%** | 12 → **0** | 0 → 0 | 8 → 0 |
| Segments `2066:7439` | 592 | 190 | 4 | 31.8% → **0.7%** | 12 → **0** | 0 → 0 | 8 → 0 |
| Slider `2035:2193` | 772 | 290 | 4 | 37.4% → **0.5%** | 43 → **0** | 0 → 0 | 26 → 12 |
| Stepper `2066:11451` | 697 | 288 | 4 | 41.7% → **0.6%** | 48 → **0** | 0 → 0 | 14 → 4 |
| Timeline `2589:45591` | 1 158 | 406 | 4 | 34.7% → **0.3%** | 62 → **0** | 0 → 0 | 18 → 12 |
| Upload `2035:2195` | 804 | 316 | 4 | 39.6% → **0.5%** | 42 → **0** | 0 → 0 | 22 → 14 |
| Data Table `2035:2196` | 2 295 | 479 | 6 | 21.1% → **0.3%** | 56 → **1** | 4 → **1** | 31 → 15 |
| Chart `2135:9611` | 4 966 | 6 | 1 258 | 25.5% → **25.3%** | 1 248 → 1 248 | 6 → **0** | 225 → 225 |
| Date Pickers `2035:2194` | 491 | 104 | 4 | 22.0% → **0.8%** | 12 → **0** | 0 → 0 | 16 → 16 |
| **Tổng** | **14 095** | **2 679** | **1 297** | **27.9% → 9.2%** | **1 570 → 1 249** | **11 → 1** | **377 → 302** |

Đọc bảng: 9 page tài liệu đạt 0.3–0.8% tên mặc định (số còn lại 100% là `INSTANCE`/`COMPONENT` giữ tên gốc). Chart giữ nguyên vì 1 258 node còn lại nằm trong **component set `Chart/*` và 3 section bản vẽ tham chiếu**, ngoài phạm vi "layer bên trong frame doc" — xem §4.

Ghi chú kỹ thuật: Data Table có 3 frame doc lồng trong `SECTION` (`18 — Data Table`, `Demo Table`…) nên phải chạy lô thứ hai (125 node) sau khi bổ sung nhánh `SECTION` vào walker. Lô 1 của Data Table chỉ xử lý được phần ngoài SECTION.

## 2. Mẫu tên đã đổi (tiêu biểu)

| Trước | Sau | Ngữ cảnh |
| --- | --- | --- |
| `Frame 4` | `Section/Intro` | section 3 cột Description / Preview / Library |
| `Frame 5` | `Section/Highlights` | section "3 quy tắc vàng…" |
| `Frame 6` | `Section/Library` | section thư viện biến thể |
| `Frame 9` | `Section/Sizes` | section "Các kích thước · 4 Size" |
| `Frame 7` | `Section/Rules` | section "Usage Guidelines for AI" |
| `Frame 1` | `Container/Description` | cột mô tả (583 px) |
| `Frame 2` | `Container/Preview` | cột ảnh minh hoạ |
| `Frame 3` | `Container/Library` | cột danh sách biến thể |
| `Frame 2147227353` | `Img/Illustration` | khung ảnh minh hoạ 584×336 |
| `Frame 8` (1750×108, 2 text 48/16) | `Container/Heading` | đầu mỗi section |
| `Frame 8` (1580×92, 2 text 22/16) | `Container/Text` | khối text trong item |
| `Frame 8` (245×80, trong cell) | `Cell/Text` | khối nhãn + mô tả của cell |
| `Frame 6` (66×66, 1 instance) | `Icon` | khung icon Phosphor |
| `Frame 7` / `Frame 14` / `Frame 15` | `Cell · Default` / `Cell · Hover` / `Cell · Active` | cell lưới biến thể |
| `Frame 7` (size cell) | `Cell · 40px` / `Cell · 32px` / `Cell · 28px` | cell lưới kích thước |
| `Frame 10` / `Frame 13` | `Row/Label` / `Row/Icon` (hoặc `Row · Active`) | hàng trong block |
| `Frame 11` | `Block/Header` | tiêu đề block (28 + 16) |
| `Frame 19` / `Frame 20` | `Block · Primary` / `Block · Secondary` | block theo `Type` |
| `Frame 8`/`Frame 9`/`Frame 11` (382×116) | `Container/Item · 5 Style` / `· 5 State` / `· 4 Size` | danh sách trục biến thể |
| `Line 3`, `Line 4`, `Line 5` | `Divider` | đường kẻ section / hàng |
| `Rectangle 1` | `Bg` | nền lớn của khung |
| `Vector` (≤48) | `Icon/Path` | path trong khối icon |
| `image 1` … `image 6` (Chart) | `Img/Illustration` | ảnh tham chiếu chart |
| `Text` / `Image` (Data Table, 16–18 px) | `Label` / `Body` | text trong cell |

## 3. Cần xác nhận (không tự đoán)

1. **Button — `Cell · Default` ×4 (2 nhóm, light + dark):** các instance trong các cell này đều trả `State=Default` dù nội dung chung quanh ngụ ý trạng thái khác — đúng loại lỗi "ma trận variant" trong `ds-component-documentation` §3. Tên hiện giữ theo variant **thật**, cần `ds-component-builder` xác nhận lại ma trận rồi mới đặt tên theo state.
2. **Slider — `Cell · Primary` / `Cell · Secondary` / `Cell · Neutral` lặp 2 lần trong cùng một hàng:** hai cell cùng giá trị thật (nghi cell nhân bản khi copy block). Không đặt tên khác đi vì sẽ sai nghĩa.
3. **Timeline / Upload / Data Table — `Container` lặp 3–6 lần trong cùng parent:** các cụm showcase đặt cạnh nhau, không suy ra được vai trò riêng từ cấu trúc (không có text tiêu đề, không có instance phân biệt). Đề xuất đặt tên theo nội dung demo ở lần sau.
4. **Stepper / Upload / Data Table — `Container/Item · 3 set` / `· 4 set`:** qual lấy từ tiêu đề tiếng Việt ("… set"), nghĩa chưa rõ; nếu muốn chuẩn hơn cần đổi tiêu đề tài liệu trước.
5. **Date Pickers — 16 nhóm sibling tên `cell` (chữ thường):** đây **không phải** tên mặc định nên không nằm trong phạm vi lô này. Đề xuất lần sau đổi `cell` → `Cell · <ngày>`.
6. **`Frame 2147227350` (COMPONENT, 584×336) chứa bản vẽ minh hoạ bằng primitive:** các shape bên trong được đặt `Divider` / `Icon/Dot` / `Icon/Path` / `Bg` theo hình dạng — không suy ra được vai trò từng mảnh. Nếu cần tên đúng anatomy, phải vẽ lại minh hoạ.

## 4. Không đụng (đúng luật)

| Nhóm | Chi tiết |
| --- | --- |
| Tên page | Toàn bộ 10 page giữ nguyên tên, kể cả các page có `✅` của user. Không đặt `✅`, không thêm `✔︎` vào tên page (vì yêu cầu là không đổi tên page). |
| `COMPONENT` / `COMPONENT_SET` / `COMPONENT_PROPERTY` | `Frame 2147227350`, `Components/Button`, `Header document`, `Table/Cell`, `Table/Header Cell`, `Chart/*`… không đổi tên (thuộc `ds-component-builder`). |
| `INSTANCE` | `Frame 8` (header tài liệu), `Frame 2147227350` (khung ảnh), `Star`, `Image` (Data Table) — instance giữ tên component, không tạo tên override. |
| Layer bên trong `INSTANCE` | Không chạm (tránh tạo override). |
| Chart `2135:9611` | 1 248 shape + ~1 250 layer nằm trong `COMPONENT_SET:Chart/Column Chart` … và 3 section bản vẽ tham chiếu (`Reference chart`, `Section 1`, `Section 2`) — ngoài phạm vi "layer bên trong frame doc". Chỉ đổi 6 ảnh `image 1..6` → `Img/Illustration`. |
| Nội dung / layout | Không sửa text, font, fill, stroke, radius, auto layout, kích thước, thứ tự section. |

## 5. Ba con số tổng (trước → sau)

| Metric | Trước | Sau | Ghi chú |
| --- | --- | --- | --- |
| `defaultNameRatePct` | **27.9%** (3 936 / 14 114) | **9.2%** (1 297 / 14 095) | Không tính Chart: **29.2% → 0.4%** (39 node) |
| `shapeNamedCount` | **1 570** | **1 249** | Không tính Chart: **22 → 1** (1 node là `INSTANCE` tên `Star`) |
| `imageAutoNames` | **11** | **1** | Node còn lại là `INSTANCE` tên `Image` (giữ tên component) |

`siblingDuplicateGroups` toàn bộ: **377 → 302**. Các nhóm còn lại đều là **cùng vai trò bị lặp** (nhiều `Divider` trong một section, nhiều `Cell` cùng state, `Container` của các cụm showcase) — reference §1.4 chỉ cấm *sibling cùng tên khác vai trò*; nhóm `cell` của Date Pickers là tên cũ có từ trước, không phải do lô này.

## 6. Đợt 2 — quét toàn bộ page component/tài liệu còn lại

Cùng quy trình đợt 1 (audit → map `id → tên` đọc ngữ cảnh → dry-run → apply lô ≤ 150 node → audit lại), mở rộng thêm 2 khả năng: **đổi tên instance root** và **đổi tên COMPONENT helper** (liệt kê riêng ở §6.2). Chỉ `node.name`; không đụng con của instance.

### 6.1 Bảng theo page

| Page (id) | Node quét | Đã đổi | Bỏ qua (còn tên mặc định) | `defaultNameRate` trước → sau |
| --- | --- | --- | --- | --- |
| Form Elements `2035:2187` | 2 230 | 361 | 0 | 23.4% → **0.0%** |
| Tags `2035:2188` | 1 942 | 552 | 0 | 28.9% → **0.0%** |
| Avatars `2053:5654` | 504 | 157 | 0 | 35.0% → **0.0%** |
| Mutil select `3644:12492` | 558 | 150 | 0 | 33.5% → **0.0%** |
| Selection Controls `2035:2191` | 502 | 186 | 0 | 38.7% → **0.0%** |
| Spacing Scale `2035:2189` | 468 | 164 | 4 | 36.2% → **0.9%** |
| Side bar `2035:2197` | 1 316 | 173 | 4 | 13.5% → **0.3%** |
| Dropdown `2094:21238` | 212 | 62 | 0 | 38.3% → **0.0%** |
| Notice `2184:28890` | 178 | 62 | 0 | 42.3% → **0.0%** |
| Alert `2184:28891` | 424 | 106 | 0 | 26.0% → **0.0%** |
| Time Pickers `2094:20553` | 262 | 95 | 0 | 39.5% → **0.0%** |
| Page Header `2135:18926` | 314 | 79 | 2 | 27.2% → **0.6%** |
| Dialogs `2184:28962` | 244 | 65 | 0 | 28.4% → **0.0%** |
| Block `8159:121773` | 167 | 62 | 0 | 39.8% → **0.0%** |
| Card `2184:28408` | 1 379 | 52 | 0 | 3.9% → **0.0%** |
| Global Header `2135:18927` | 54 | 7 | 0 | 13.2% → **0.0%** |
| Color Palette `2035:2185` | 906 | 1 | 0 | 0.1% → **0.0%** |
| Typography `2033:2183` | 1 511 | 1 | 0 | 0.1% → **0.0%** |
| **Tổng đợt 2** | **13 171** | **2 240** | **10** | **21.3% → 0.1%** |

Vòng 2 (dọn nốt instance/component root ở 10 page đợt 1) — đo lại:

| Page | Node quét | Còn tên mặc định | Sau đợt 2 |
| --- | --- | --- | --- |
| Button | 1 587 | 0 | 0.0% |
| Tabs | 725 | 0 | 0.0% |
| Segments | 592 | 0 | 0.0% |
| Slider | 772 | 0 | 0.0% |
| Stepper | 683 | 0 | 0.0% |
| Timeline | 1 158 | 0 | 0.0% |
| Upload | 790 | 0 | 0.0% |
| Data Table | 2 281 | 0 | 0.0% |
| Date Pickers | 497 | 0 | 0.0% |
| Chart | 4 966 | 1 258 | 25.3% (không đụng) |

Ghi chú: số node quét ở vài page thấp hơn baseline (ví dụ Avatars 906 → 504) vì một số khung `Document ·` **trùng (bản copy)** không còn trong file tại thời điểm đo — ngoài phiên này, script chỉ đổi tên. Tỉ lệ % vì thế tính trên tập node hiện có.

### 6.2 Instance root & COMPONENT helper đã đổi tên (mục B)

| Node | Trước → Sau | Loại | Ảnh hưởng |
| --- | --- | --- | --- |
| `8231:151807` | `Frame 2147227350` → `Img/Illustration` | **COMPONENT helper** (khung minh hoạ 584×336) | Mọi instance của nó đổi tên hiển thị theo |
| `8231:151011` | `Header document` → `Document Header` | **COMPONENT helper** (header tài liệu 1950×121) | Mọi instance header đổi theo |
| 12 instance trên 6 page | `Header document` → `Document Header` | INSTANCE root | Chỉ node đó (tránh 2 kiểu tên) |
| `Frame 8` (header từng page) | → `Document Header` | INSTANCE root | Chỉ node đó |
| `Frame 2147227350` | → `Img/Illustration` | INSTANCE root (khung ảnh) | Chỉ node đó |
| `Star` (Data Table) | → `Icon/Star` | INSTANCE root (icon rating) | Chỉ node đó |
| `Image` (Data Table) | → `Icon/Image` | INSTANCE root (icon ảnh) | Chỉ node đó |
| `Component 4` ×4 (Block) | → `Block-header` | INSTANCE root | Chỉ node đó |

Không đi sâu vào con của instance ⇒ không tạo override mới cho người dùng.

### 6.3 Còn lại có lý do

| Nhóm | Số lượng | Lý do |
| --- | --- | --- |
| Page **Icon** `2035:2184` | ~10 444 `Vector` | Path icon của bộ Phosphor; đổi tên hàng loạt sẽ phá cấu trúc bộ icon và không có giá trị tra cứu. Không đụng theo yêu cầu. |
| Page **Chart** `2135:9611` | 1 258 (`Line`, `Vector`, `Ellipse`, `Rectangle`…) + 225 nhóm trùng | Nằm trong `COMPONENT_SET:Chart/*` (anatomy chart) và 3 section bản vẽ tham chiếu; chưa có trang `Document ·` ⇒ thuộc `design-system`/`ds-component-builder`. Chỉ 6 ảnh `image 1..6` đã đổi → `Img/Illustration`. |
| Spacing Scale — 4 instance | `Frame 2147227459/64/65/66` | Component helper không rõ vai trò (thanh đo spacing); đặt tên sai sẽ khó tra hơn tên số. |
| Side bar — 4 instance | `Frame 2147227506/07/08/11` | Khối demo sidebar không có text/instance phân biệt ⇒ không suy ra vai trò. |
| Page Header — 2 instance | `Frame 2147227509/10` | Cùng lý do. |
| Date Pickers | 16 nhóm sibling tên `cell` | Tên cũ (không phải tên mặc định), ngoài phạm vi; đề xuất `Cell · <ngày>` ở lần sau. |

## 7. Ba con số tổng — cả 2 đợt (28 page)

| Metric | Trước | Sau | Ghi chú |
| --- | --- | --- | --- |
| `defaultNameRatePct` | **24.5%** (7 151 / 29 197) | **4.7%** (1 268 / 27 212) | Không tính Chart: **24.3% → 0.0%** (10 node) |
| `shapeNamedCount` | **1 905** | **1 248** | Toàn bộ số còn lại là Chart; 28 page còn lại **0** |
| `imageAutoNames` | **17** | **0** | — |

- Tổng layer đã đổi tên: **~4 919** (đợt 1: 2 679 · đợt 2: 2 240).
- `siblingDuplicateGroups` (10 page đợt 1): 377 → 302; đợt 2 các page mới 0–29 nhóm, toàn bộ là **cùng vai trò bị lặp** (`Divider`, `Container` của cụm showcase, `cell` cũ) — reference §1.4 chỉ cấm sibling cùng tên **khác** vai trò.
- Không đổi: tên page (kể cả `✅`), variant trong set (`Type=…, State=…`), `COMPONENT_PROPERTY`, layer thư viện ngoài, nội dung/fill/stroke/layout/kích thước, không thêm–bớt–xoá node, không resolve comment, không đặt `✅`.

## 8. Đợt 3 — chốt naming 5 page còn lại

Chỉ đổi `node.name`. Mỗi node được đọc `mainComponent.name`, tên/nội dung các con và parent trước khi đặt tên; dry-run 89 node → apply 1 lô → đo lại.

| Page (id) | Đã đổi | Tên đã đặt | `defaultNameRate` trước → sau | `siblingDuplicateGroups` |
| --- | --- | --- | --- | --- |
| Page Header `2135:18926` | 2 | `Frame 2147227509` → `Demo Label · Page Header` · `Frame 2147227510` → `Demo Label · Page Header Detail` | 0.6% → **0.0%** | 0 → 0 |
| Spacing Scale `2035:2189` | 4 | `Frame 2147227459/64/65/66` → `Row/List` | 0.9% → **0.0%** | 29 → 29 |
| Side bar `2035:2197` | 4 | `Frame 2147227506` → `Demo Label · Expand Collapse` · `…507` → `· Search` · `…508` → `… · User Info` · `…511` → `… · Hover Collapsed` | 0.3% → **0.0%** | 4 → 4 |
| Date Pickers `2035:2194` | 77 | `cell` → `Calendar/Cell` (77 master; 154 instance hiển thị theo, không tạo override) | 0.0% (lowercase `cell`: 77 → **0**) | 16 → 13 |
| Notice `2184:28890` | 2 | `Container/Item` → `Container/Item · Size` · `Container/Item · Surface` | 0.0% | 5 → 1 |
| **Tổng** | **89** | | **0.6% → 0.0%** (page cao nhất) | |

Căn cứ đặt tên:
- 6 node `Frame 1` (Page Header + Side bar) là **cùng một component** `Frame 1` (page `Guildeline UI`), mỗi instance là một dải nhãn demo 89 px → `Demo Label · <nội dung>`; đặt theo từng instance chứ không đổi component (component dùng chung, ngoài phạm vi 5 page).
- 4 node Spacing Scale là row Avatar + 2 dòng + Tag trong khối demo spacing → `Row/List`.
- 77 `cell` là ô ngày 39×32 trong `calendars > <tháng> > week-N` → `Calendar/Cell` (bỏ chữ thường).
- 2 `Container/Item` của Notice là 2 mục thư viện (1 mục về kích thước, 1 mục về nền Surface) → qualifier theo nội dung: `· Size`, `· Surface`.

Cần xác nhận / giữ nguyên:
- 4 `Row/List` trùng tên trong cùng parent (clone cùng vai trò); muốn khác tên phải dùng dữ liệu nghiệp vụ (Core Banking, Sổ cái…) — không đặt tên theo nội dung.
- `Calendar/Cell` lặp theo hàng tuần (7 ô/hàng) — cùng vai trò.
- Component gốc vẫn tên mặc định, **ngoài phạm vi 5 page**: `Frame 1` (Guildeline UI), `Frame 2147227459` (row mẫu). Đổi tên sẽ lan sang page khác nên không tự làm.

`bad = 0` trên cả 5 page: không còn node tên mặc định, không còn `cell` chữ thường, `renamedForeignInstances = 0`.

## 9. Handoff

- **design-system / ds-component-builder:** xác nhận ma trận variant của Button (mục 3.1) và Slider (3.2); nếu sửa matrix thì đổi tên `Cell · <State>` theo đúng variant thật.
- **ds-component-builder:** đặt tên anatomy cho `Frame 2147227350` (minh hoạ) và cho 1 248 layer trong `Chart/*`.
- **Naming lần sau:** Date Pickers `cell` → `Cell · <ngày>`; các cụm `Container` lặp ở Timeline/Upload/Data Table đặt theo nội dung demo.
