---
name: GSV Mobile UI
description: Luật dựng UI mobile app GSV trong Figma — khung 393, header 4 type, typography Inter theo style thật của file, token màu, radius, card 6 state ca khám, icon Phosphor, checklist audit. Dùng khi tạo/sửa/review bất kỳ màn mobile nào của dự án GSV.
---

# GSV Mobile UI

> **Dùng khi:** dựng màn mới, sửa màn có sẵn, hoặc review UI trong file `GSV-Mobile-App` (`MoRZoglm5QBEAMhABK607c`).
> **Đường dẫn:** `.opencode/skills/ui-design/gsv-mobile/SKILL.md` · **Nhóm:** UI Design · **Nguồn số liệu:** đo trực tiếp file Figma ngày 11/12/2026.
> **Load kèm:** `figma-use` (bắt buộc trước `use_figma`) · `ui-naming` (trước khi đặt tên layer) · `figma-designer` (trình bày, contrast, motion).

## 0. Nguồn sự thật

| Thứ | ID |
|---|---|
| File | `MoRZoglm5QBEAMhABK607c` |
| Page concept | `10045:31125` (` ↳ ✅ Concept`) |
| Page ready for dev (đã chốt — **không sửa**) | `10287:794` (`✔︎ UI – Bác sĩ`), 4 màn 375×812 |
| Section màn detail đã chốt | `10408:70731` (`Khám bệnh`) — 12 frame 393 |
| Header component set (4 type) | `10408:66654` |
| Page icon Phosphor | `2035:2184` |

**Màn ready for dev = concept đã chốt. Không sửa nội dung/design.** Chỉ dùng làm chuẩn tham chiếu.

## 1. Khung màn

| Thành phần | Số đo bắt buộc |
|---|---|
| Rộng | **393** (mọi màn) |
| Cao | **≥ 852**. Nội dung dài hơn thì **kéo dài frame** cho hiển thị hết, không cắt |
| Vỏ máy | radius 32, stroke 1 — chỉ để giả lập, không phải UI |
| `iOS status bar` | 393 × **64** (instance) |
| `Header` (thân instance) | 393 × **48** — set `10408:66654`, vùng chạm 48 |
| Hàng header trong màn | **56** = 48 (instance) + 8 padding đáy |
| `Title Row` | 393 × **64** — chỉ màn có tab con (Segment) |
| Vùng nội dung | pad **16** đều, gap **16** |
| `Footer/Actions` | 393 × **88**, dính đáy, chỉ khi màn có CTA |

**Cấu trúc chuẩn:**
```
Frame 393 (vỏ máy radius 32)
├─ iOS status bar 64
├─ Header 48 (instance set 10408:66654)  + 8 padding đáy = hàng 56
├─ Title Row 64         ← chỉ màn có Segment
├─ Vùng nội dung        ← pad 16, gap 16, các khối rộng 361
└─ Footer/Actions 88    ← dính đáy
```

**Màn detail:** không có tab strip, không bottom nav, không `Title Row` (trừ khi có tab con thật).

## 2. Header — 4 type, dùng đúng ngữ cảnh

Component set `10408:66654`, property `Type`:

| Type | ID | Dùng cho | Thành phần |
|---|---|---|---|
| `Home` | `10408:66642` | Trang chủ | Avatar + tên/chi nhánh + 2 action |
| `Primary` | `10408:66653` | Màn gốc của tab (không back) | Tiêu đề + 2 action |
| `Secondary` | `10370:61395` | Màn trong ngữ cảnh khách hàng | Back + Avatar KH + tên + 2 action |
| `Type4` | `10408:66743` | **Màn detail chung** | Back + tiêu đề + mô tả + 2 action |

**Property có sẵn** (BOOLEAN, default ON): `Show Description` · `Show Action 1` · `Show Action 2`.

**Luật dựng header trong màn:**
1. Tạo **instance** của đúng type — **không** tự dựng frame header.
2. `Lead` và `Text Group` set `layoutSizingHorizontal = "FILL"` để action dạt phải.
3. Màn detail có CTA ở footer → tắt `Show Action 1` + `Show Action 2`.
4. Tiêu đề = `Title/title-sm` 16/24; mô tả = `Body/body-S 400` 12/16.
5. **Không** thêm property TEXT/BOOLEAN mới cho cả set — Figma chỉ cho 1 giá trị dùng chung cho toàn bộ variant, bind sẽ ghi đè nội dung 4 type (đã từng gây mất element).

## 3. Spacing

Chỉ dùng: **2 · 4 · 8 · 12 · 16 · 24**.

| Vị trí | Giá trị |
|---|---|
| Padding nội dung màn | 16 |
| Padding card | `16 / 0 / 16 / 0` (nội dung bên trong tự pad 16) |
| Padding header | `0 / 16 / 8 / 16` |
| Padding footer | `16 / 16 / 24 / 16` |
| Padding đáy khối nội dung khi có footer | **32** (ngoại lệ có ghi nhận — đo 3/3 màn) |
| Gap dọc giữa khối | 16 |
| Gap giữa phần tử cùng hàng | 8 |
| Gap icon ↔ chữ | 4 |
| Gap label ↔ value | 2 |
| Gap hàng nút / list | 12 |

## 4. Typography — Inter

**Font duy nhất: Inter.** Weight dùng: Regular 400 · Medium 500 · Semi Bold 600 · Bold 700 (Bold chỉ cho số lớn).

| Style (tên trong file) | Size / LH | Dùng cho |
|---|---|---|
| `Title/display-sm` | 28 / 40 Semi Bold | Số tiền, KPI, con số lớn |
| `Title/title-lg` | 22 / 32 Semi Bold | Số tiền trong card |
| `Title/title-md` | 18 / 28 Semi Bold | Tiêu đề bottom sheet |
| `Title/title-sm` | 16 / 24 Semi Bold | **Tiêu đề header + tiêu đề card + tên khách** |
| `Body/body-L 500` | 16 / 24 Medium | Item menu sheet |
| `Body/body-L 400` | 16 / 24 Regular | Đoạn văn dài |
| `Body/body-M 500` | 14 / 20 Medium | **Label dòng thông tin, giá trị nhấn** |
| `Body/body-M 400` | 14 / 20 Regular | **Thân bài mặc định** |
| `Body/body-S 400` | 12 / 16 Regular | **Caption, trạng thái, thời gian** |
| `Body/body-S 500` | 12 / 16 Medium | Caption nhấn |
| `Button/XLarge` | 16 / 24 Semi Bold | Nút cao 48 |
| `Button/Large` | 14 / 20 Semi Bold | Nút nhỏ, segment |
| `Button/Small` | 12 / 16 Semi Bold | Nút mini |
| `Form/Large` | 14 / 20 Regular | Ô nhập, placeholder |
| `Avatar/XS` | 10 / 14 Semi Bold | Chữ cái trong avatar nhỏ |
| `Avatar/SM` · `Avatar/MD` · `Avatar/LG` | 14/20 · 16/24 · 18/28 Semi Bold | Avatar theo cỡ |

**Luật chọn chữ:**
1. Mỗi khối tối đa **4 bậc chữ**.
2. Tiêu đề màn/card luôn `Title/title-sm`; không dùng `body-*` cho tiêu đề.
3. Label dòng thông tin = `Body/body-M 500`; value cùng cỡ, dùng `400` hoặc `500` nếu cần nhấn.
4. Chữ phụ dưới dòng = `Body/body-S 400`.
5. Label nút luôn lấy từ `Button/*` (sinh ra từ component Button), không set `Body/*` cho nút.
6. `letterSpacing = 0`, trừ `display-lg/xl` (-2px) — **không dùng trên mobile**.
7. Không set line-height thủ công; theo style.
8. **Cấm** style legacy: `button` · `caption` · `code` · `nav-link` · `stepper-title` · `stepper-description`.

## 5. Màu — chỉ dùng token

### Nền & chữ
| Token | Hex |
|---|---|
| `Background/Surface` `8024:1955` | `#FFFFFF` |
| `Text/Primary` `8024:1963` | `#1F1F1D` |
| `Text/Secondary` `8024:1964` | `#595755` |
| `Text/Tertiary` `8024:1965` | `#8C8A88` |
| `Border/Default` `8024:1972` | `#EBEBEB` |
| `Color/Text/Placeholder` | `#BFBDBB` |
| `Color/Border/Strong` | `#BFBDBB` |

### Trạng thái
| Token | Hex |
|---|---|
| `Alert/Success/Icon` `8024:2001` | `#059669` |
| `Alert/Error/Icon` `8024:2015` | `#FD2121` |
| `Alert/Warning/Icon` `8024:2008` | — |
| `Blue/500` `8024:188` | `#2388FF` |

### Nút (từ `Components/Button/*`)
| Loại | Background | Foreground | Border |
|---|---|---|---|
| Primary | `#018F4D` | `#FFFFFF` | stroke trong `#000000` |
| Secondary | `#333333` | `#FFFFFF` | — |
| Neutral | `#FFFFFF` | `#1F1F1D` | `#D6D6D6` |
| Ghost | trong suốt | `#1F1F1D` | — |

### Khác
`Components/Segment/Secondary/Background` `#EDEDED` · `Components/Timeline/Line` `#EBEBEB` · `Timeline/Marker/Success` `#047857` · `Marker/Info` `#0958D9` · `Marker/Error` `#CF1322` · `Timeline/Text/Time` `#8C8A88` · `Avatar/Red` bg `#FD2121` chữ `#FFFFFF` · `Form/Default` bg `#FFFFFF` placeholder `#BFBDBB` border `#EBEBEB`.

**Luật:**
- Mọi fill/stroke bind variable. **0 màu thô.**
- Chữ dùng `Text/*`. Icon trong nút lấy `Foreground` của nút; icon ngoài nút dùng `Text/Primary`.
- Nền card dùng `Background/Surface` + stroke `Border/Default`; không dùng gradient nền ngoài gloss của Button.

## 6. Bo góc

| Giá trị | Dùng cho |
|---|---|
| **999 (pill)** | Button, ô nhập, chip, badge |
| **9999 / full** | Avatar, chấm tròn |
| **20** | Card, Card/Thông tin chính |
| **8** | Segment Square, khối nhỏ |
| **32** | Vỏ máy giả lập (không phải UI) |

## 7. Component chuẩn

| Component | Kích thước | Ghi chú |
|---|---|---|
| `Components/Button` | 48 (mặc định) · 40 (phụ) · 28 (badge) | 4 type × state × size; icon-only 48/40 |
| `Footer/Actions` | 393 × 88 | pad `16/16/24/16`, gap 8, nền gradient trắng mờ, 2 nút 48 |
| `Card` (ca khám) | 361 × HUG | radius 20, pad `16/0/16/0`, gap 16, **6 state** |
| `Card/Thông tin chính` | 361 × 84 | radius 20, pad 16, gap 8: header 24 + value 20 |
| `Segment` | 361 × 48 trong màn | `Style=Secondary, Size=Large, Shape=Square`; master 266×40 |
| `Form Field` | `Type=Search Input, Size=40px` | cao 40, pill |
| `Avatar` | MD · XS | `Type=Image` (MD 12, XS 20) · `Type=Initial, Color=Red` (XS 17) |
| `iOS status bar` | 393 × 64 | instance, không sửa |

**Card 6 state ca khám** (chiều cao tham chiếu): `Đặt lịch` 348 · `Hủy lịch` 412 · `Chờ thu tiền` 456 · `Chờ khám` 588 · `Đang khám` 608 · `Hoàn thành` 628. Đây là **chuẩn** cho mọi danh sách/chi tiết ca khám — không tự dựng card mới.

## 8. Icon

| Nội dung | Giá trị |
|---|---|
| Bộ | Phosphor, page `2035:2184`, variant **`Weight=Regular`** |
| Cỡ | **24** (chính) · **20** (trong card/row) · **16** (trong nút text) · **12** (badge) |
| Màu | trong nút: `Foreground` của nút · ngoài nút: `Text/Primary` / `Text/Secondary` |
| Vùng chạm | 48 × 48 (chính) · 40 × 40 (phụ) · 28 × 28 (badge) |

Đổi icon bằng `INSTANCE_SWAP`; bật/tắt bằng `BOOLEAN`. **Cấm** gõ ký tự `✔ ✕ ⚠ → ├ └ │` thay icon.

## 9. Đặt tên layer

Theo `.opencode/skills/design-system/references/layer-naming.md` (skill `ui-naming`): tiếng Anh, theo vai trò, `/` phân cấp, trạng thái là variant property.

Ví dụ đúng: `Header` · `Title Row` · `Section/Info` · `Card/Appointment` · `Row/Info` · `Label` · `Value` · `Icon/Chevron Right` · `Footer/Actions`.

**Cấm:** `Frame 41`, `Frame 2147227489`, `Group 45`, `Rectangle 12`, `Text 01`, `image 4`, `Main`, `Content`, `Meta`.

## 10. Lỗi trong màn cũ — KHÔNG copy sang màn mới

| Lỗi | Số lượng ở section đã chốt |
|---|---|
| Text không có `textStyleId` | 101 node (segment trạng thái, dòng thuốc, bàn phím) |
| Màu thô không token | divider `#E2E8EB` ×12 · `Ellipse` ×12 · `Avatar` fill ×9 · `#434343` ×9 · `#FFFFFF` ×50 |
| Header là frame tự dựng thay vì instance 4 type | 12/12 màn |
| `Segment` bị kéo 361×48 từ master 266×40 | 9 |
| Giờ status bar dùng style remote `Subtitle/Subtitle 3 - Bold` | 12 |
| Tên layer mặc định | nhiều |

## 11. Quy trình dựng một màn

1. Xác định màn thuộc luồng nào → chọn **type header** đúng §2.
2. Tạo frame **393**, cao ≥ 852; nội dung dài thì kéo dài.
3. Đặt `iOS status bar` (64) + instance `Header` đúng type (48 + 8 padding đáy = hàng 56).
4. Dựng nội dung: pad 16, gap 16, khối rộng 361; dùng component có sẵn trước, chỉ dựng frame khi chưa có master (đặt tên `⚠ NoMaster · …` + ghi Handoff).
5. Nếu có CTA → `Footer/Actions` 88 dính đáy, tắt 2 action trên header.
6. Gán text style cho **mọi** text; bind token cho **mọi** fill/stroke.
7. Đặt tên layer theo vai trò.
8. Chạy audit `scripts/audit-mobile-screen.js` → tất cả ngưỡng phải đạt.
9. Chụp ảnh màn + ghi số liệu audit vào báo cáo.

## 12. Ngưỡng audit (bắt buộc đạt)

| Chỉ số | Ngưỡng |
|---|---|
| `width` | = 393 |
| `height` | ≥ 852 |
| `noStyleText` | **0** |
| `rawFill` + `rawStroke` | **0** (ngoài gradient gloss của Button) |
| `defaultLayerNames` | **0** |
| `headerInstance` | phải là instance của `10408:66654`; có footer thì `Show Action 1/2` = OFF |
| `glyphIconCount` | **0** |
| `radiusOffScale` | 0 — chỉ 8 / 12 / 20 / 32 / pill (r ≥ nửa cạnh ngắn) |
| `spacingOffScale` | 0 — chỉ 2/4/8/12/16/24 (+32 ở padding đáy khối có footer) |

**Cách chạy:** mở `scripts/audit-mobile-screen.js`, sửa `FRAME_IDS` (id frame 393, hoặc id section → tự lọc mọi frame rộng 393), dán toàn bộ body vào `use_figma`. Trả về `failsByCode` + từng màn.

**Lưu ý khi đọc số:**
- `spacingOffScale` bỏ qua INSTANCE — spacing của instance kế thừa master, sửa ở master.
- `rawFill`/`rawStroke` **không** bỏ qua INSTANCE — fill/stroke gán thô trên instance vẫn tính.
- Header chấp nhận thân instance 48 hoặc hàng header 56; nếu sai sẽ báo `HEADER_NOT_SET` (frame tự dựng) hoặc `HEADER_H`.
- `spacingDocumented` = các ngoại lệ đã ghi nhận (32 padding đáy), không tính là lỗi.

**Kết quả chạy thử 11/12/2026** trên section `10370:63661` (3 màn Khám bệnh đã build): 3/3 đạt width 393 · height ≥ 852 · header đúng set · 0 glyph. Còn lỗi thật: `DEFAULT_LAYER_NAME` 20–23/màn (`Frame 41`, `Frame 42`, `Line 1`…), `RAW_STROKE` 1/màn (`#000000` trên `Frame 41`), `SPACING_OFF_SCALE` 1–2/màn (gap 20), `RAW_FILL` 6 (nút nội bộ `#F6F6F6`), `NO_TEXT_STYLE` 2 (mã đơn + số tiền).

## 13. Còn mở (chờ chốt)

1. `Segment` master chỉ có tới 266×40 nhưng màn dùng 361×48 — tạo variant `Size=Full` hay tiếp tục kéo instance.
2. Có sửa 8 lỗi ở §10 ngay trong các màn ready-for-dev không.
3. Style `Subtitle/Subtitle 3 - Bold` (remote) cho giờ status bar — thay bằng style local nào.
