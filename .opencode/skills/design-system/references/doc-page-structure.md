# Chuẩn trang tài liệu (Doc page) — Figma

> **Vai trò:** khung chung cho **mọi trang tài liệu** trong file thiết kế — component doc, sitemap doc, workflow doc, data dictionary — để mở trang nào cũng đọc được cùng một nhịp.
> **Đo từ:** file `MoRZoglm5QBEAMhABK607c` · 34 `Document Header` (32 component doc + 1 sitemap doc) · node chuẩn `10137:37954` (sitemap) · master header `8231:151011`.
> **Không thay thế:** `layer-naming.md` (tên layer) · `semantic-color-roles.md` (màu) · `components-first.md` (dùng component) · `ui/type-roles.md` (chọn bậc chữ).

---

## 0. Khung trang — một khuôn duy nhất

| Thuộc tính | Giá trị chuẩn | Ghi chú |
|---|---|---|
| Node | `FRAME` tên `Document · <Tên>` (Light) + `Document · <Tên> · Dark` | Không dùng `SECTION` cho cả trang; `SECTION` chỉ để gom nhiều doc |
| Rộng | **1950** | Cố định, không co theo nội dung |
| Chiều | `layoutMode = VERTICAL`, `gap = 0` | Các section tự mang padding |
| Nền trang | `Background/Surface` | Section nằm trên nền này |
| Đặt trên page | `(AI)    ↳ ✅ <Tên>` (component) · ` ↳ <Tên>` (sitemap/architecture) | Theo page đang có, không tạo page mới |

Chiều cao chạy tự do — không fix, không cắt (`clipsContent = false`).

---

## 1. Sáu loại section (dùng đúng tên)

| Tên section | Chứa gì | Dùng cho |
|---|---|---|
| `Section/Intro` | 1 đoạn định nghĩa + anatomy/variant overview | Component doc |
| `Section/Overview` | **3 ô số liệu** (icon 66 + 1 con số + 1 câu) | Mọi doc — sitemap dùng tên này |
| `Section/Modules` | 1 cột = 1 tab bottom navigation, dòng = màn | Sitemap doc |
| `Section/Library` | Bảng/danh sách chi tiết (biến thể, dòng dữ liệu) | Component doc |
| `Section/Diagram` | Sơ đồ node + connector | Sitemap/workflow doc |
| `Section/Sizes` | Thang kích thước | Component doc có nhiều size |
| `Section/Rules` | Do / Don't, giới hạn dùng | Component doc |

`Section/Highlights` **không còn là tên chuẩn** — dùng `Section/Overview` cho sitemap (tên `Highlights` chỉ giữ ở 32 component doc đã có, không nhân ra doc mới).

**Cấm** đặt 2 section cùng tên trong 1 doc (hiện `10137:37954` có **2 × `Section/Library`**).

### 1.1 Anatomy một section (đo từ bản chuẩn)

```
Section/<Type>            FRAME · VERTICAL · gap 53 · padding 100 · fill Background/Page
                          stroke dưới 1px Border/Divider
├─ Container/Heading      FRAME · VERTICAL · gap 16
│  ├─ TEXT                Title/display-lg · Text/Primary      ← tiêu đề section
│  └─ TEXT                Body/body-L 400 · Text/Secondary     ← 1 dòng nguồn/phạm vi
├─ LINE "Divider"         1px · Border/Divider · rộng 1750
└─ <content>              rộng 1750 (1950 − 2×100)
```

- **1750 = 1950 − 2×100** — mọi nội dung nằm trong đúng 1 trục này.
- `Divider` là `LINE` (không phải `RECTANGLE`) để không sinh bậc nền.
- Không lồng nền trong nền: section nền `Background/Page`, card bên trong nền `Background/Surface` → `maxBgDepth = 1`.

---

## 2. Header — dùng instance, không dựng tay

| | |
|---|---|
| Master | `Document Header` — component `8231:151011`, 1950×121 |
| Dùng | `INSTANCE`, đặt đầu doc |
| Nội dung | tên tài liệu (`Body/body-L 500`, `Text/Primary`) · `Img/Illustration` 56×56 · `@2026` |
| Nền | `Background/Page` + viền dưới `Border/Divider` |
| Padding | 32 / 100 / 32 / 100 |

32/34 doc dùng instance. Doc nào dựng tay header = lỗi (sitemap `10137:37954` đang dựng tay, ghi "Sitemap" thay vì tên hệ thống).

---

## 3. Grid nội dung (đo được, dùng lại)

| Khối | Công thức | Ví dụ |
|---|---|---|
| 3 Highlights | item 508 · gap 56 · divider dọc 1px giữa các item | 7 module / 45 màn hình / 6 dùng chung |
| 4 cột module | cột 398 · gap 53 → 4×398 + 3×53 = **1751 ≈ 1750** | Bác sĩ · Kế toán · Dược sỹ · Marketing |
| 5–6 cột module | cột 324 · gap 53 → 5×324+4×53 = 1832 (**quá 1750**) → cột 298 · gap 26: 5×298+4×26 = 1594; 6 cột: cột 245 · gap 26 | Hotline (5) · Admin (5 + `Ngoài tab`) |
| Cột `Ngoài tab` | **cùng khuôn cột**, đặt cuối, không tính vào số module | push / deep link |
| Hàng trong cột | cao 36 · text `Body/body-M 400` · `Text/Secondary` | danh sách màn |
| Card trong cột | padding 32 · `Background/Surface` · r16 · viền 1px `Border/Divider` | danh sách module |
| Ô số liệu | icon 66×66 r16 (`Components/Button/Neutral/Default/*`) + gap 32 + text gap 12 | highlight |

---

## 4. Bậc chữ của trang tài liệu

| Vai trò | Style | Ghi chú |
|---|---|---|
| Tiêu đề section | `Title/display-lg` 48/68 | 1 section = 1 tiêu đề |
| Tiêu đề phụ / tên cột lớn | `Title/display-sm` 28/40 | tên module trong `Section/Modules` |
| Con số highlight | `Title/title-lg` 22/32 | "7 module chức năng" |
| Tên màn trong sơ đồ | `Title/title-sm` 16/24 | node `Screen` |
| Dòng dẫn / nguồn | `Body/body-L 400` 16/24 · `Text/Secondary` | dưới tiêu đề |
| Nhãn header | `Body/body-L 500` 16/24 | tên tài liệu, `@2026` |
| Nội dung danh sách | `Body/body-M 400` 14/20 · `Text/Secondary` | dòng màn |
| Mã / cấp | `Tag/Default` 12/16 | trong `Tag` |

**Cấm:** style legacy (`caption`, `button`, `nav-link`, `code`, `stepper-*`) · set `fontSize`/`lineHeight` tay · quá **5 bậc** trong 1 section.

---

## 5. Sitemap doc — 3 section theo định nghĩa của user

| # | Tên section | Nội dung | Nguồn dữ liệu |
|---|---|---|---|
| 1 | `Section/Overview` | **3 con số**: module chức năng · số màn hình · số module dùng chung — **Staff App**; kèm 1 dòng "role này: N module · M màn" | `ux/sitemap-metrics.md` |
| 2 | `Section/Modules` | Danh sách module **theo bottom navigation**: 1 cột = 1 tab bottom nav, header cột = tên tab + số màn, dòng = tên màn (+ mã `S-xx`) | `ux/sitemap-by-role.md` §ma trận tab |
| 3 | `Section/Diagram` | Sơ đồ màn hình theo **cấp thật của dữ liệu**: cấp 1 = tab bottom nav, cấp 2 = màn trong tab, cấp 3+ = màn con; node `Screen` + `Connector` + **legend đặt tại đây** | `Screen` `10137:41929` · connector kit page Workflows |

### 5.1 Số liệu — chỉ lấy từ dữ liệu UX Architecture, không đếm mắt

Nguồn duy nhất: `projects/gsv-mobile-app/ux/sitemap-metrics.md` (script `ux/count-sitemap.py`, đối chiếu board `10158:213` → lệch 0). Giá trị hiện tại của GSV Staff App:

| Con số | Giá trị | Công thức (để đếm lại ra cùng kết quả) |
|---|---|---|
| Module chức năng | **7** | số nhãn **tab cấp 1** khác nhau, gộp 6 role; loại auth shell + nhóm `Ngoài tab` |
| Số màn hình | **45** | số mã `S-xx`/`S-xxa` **duy nhất** = 6 auth + 39 role, gồm cả `S-21` cha và 8 màn con `S-21a…h`; frame vẽ được = 37 |
| Module dùng chung | **6/7** | số **module** có mặt ở ≥ 2 role (chỉ `Cảnh báo kho` là riêng) |

**Cấm** chép số từ doc mẫu cũ: `19 chức năng · 80 màn hình · 13 chức năng chung` **không có nguồn, đã bác bỏ** (XĐ-15).

### 5.2 Cấp màn hình — theo dữ liệu, không áp số cấp cố định

- **Cấp 1 = các màn chính ở Navigation bottom** (tab). Không dùng "cấp 0".
- Cấp 2 = màn trong tab · cấp 3 = màn con (tab trong màn, detail, sheet) · nếu dữ liệu có cấp 4 thì vẽ cấp 4.
- Số cấp của một doc = **độ sâu thật** của role đó. GSV Bác sĩ: **3 cấp cấu trúc** (4 nhánh cấp 1 → 26 màn, 8 màn cấp 3 `S-21a…h`).
- `Ngoài tab` (push/deep link) = **1 nhánh riêng đặt cuối**, cùng khuôn, không tính vào số module cấp 1.
- Cấp hiển thị bằng `Tag` trong `Screen`, không gõ "Cấp n" bằng text trơn.

### 5.3 Luật riêng của sitemap doc

- Thứ tự cột ở `Section/Modules` **phải trùng** thứ tự tab trên bottom navigation của app — không theo alphabet, không theo số màn.
- Legend **chỉ** nằm trong `Section/Diagram`; legend của workflow (PASS/FAIL/Task AI) **không** được đặt ở `Section/Modules`.
- Mỗi doc chỉ có **1 section mỗi loại** — 2 × `Section/Library` là lỗi.

---

## 6. Màu của trang tài liệu

| Dùng cho | Token |
|---|---|
| Nền trang / nền section | `Background/Surface` / `Background/Page` |
| Đường kẻ, viền card | `Border/Divider` (1px) |
| Chữ tiêu đề | `Text/Primary` |
| Chữ dẫn, dòng danh sách | `Text/Secondary` |
| Chữ phụ (mã, ghi chú) | `Text/Tertiary` — chỉ trên Surface |
| Ô icon highlight | `Components/Button/Neutral/Default/Background` + `Border` |
| Trạng thái trong sơ đồ | `Tag` Soft theo `semantic-color-roles.md` §1 |

**Cấm:** primitive làm màu chữ/nền (`Neutral/800`, `Neutral/100`), gradient viền, hex thô.

---

## 7. Naming

```
Document · <Tên>                    ← Light
Document · <Tên> · Dark             ← Dark
Section/<Type>
Container/Heading
Highlight · <Icon>
Container/Text
Card/<Role> · <Tên>
Row/<Vai trò>
Screen                              ← node trong sơ đồ
Connector/Gate <State>
```

**Cấm:** `Frame 2147227363`, `Line 8…11`, `Rectangle 12`, `Text 03`, `Human edit`.

---

## 8. Checklist trước khi báo xong

| # | Kiểm | Ngưỡng |
|---|---|---|
| 1 | Rộng doc frame | 1950 · `VERTICAL` · gap 0 |
| 2 | Header | **instance** `Document Header`, không dựng tay |
| 3 | Tên section | thuộc danh sách §1, **không trùng tên** |
| 4 | Mỗi section | có `Container/Heading` (title + 1 dòng dẫn) + `Divider` 1750 |
| 5 | Nội dung | rộng 1750, lệch trục = 0 |
| 6 | Chữ | 0 legacy · 0 `NO_STYLE` · ≤ 5 bậc/section |
| 7 | Màu | 0 fill thô · 0 primitive cho text/nền · 0 gradient |
| 8 | Bản Dark | có `Document · <Tên> · Dark` |
| 9 | Naming | 0 tên mặc định |
| 10 | Số liệu | khớp `ux/sitemap-metrics.md` (script `count-sitemap.py`) — không tự đếm bằng mắt, không chép doc cũ |
| 11 | Cấp màn hình | cấp 1 = tab bottom nav · số cấp = độ sâu thật của role · `Ngoài tab` là nhánh riêng cuối |

---

## 9. Lệch đang có ở doc mẫu `10137:37954`

| # | Lệch | Sửa |
|---|---|---|
| 1 | `Document Header` dựng tay (không phải instance `8231:151011`), title "Sitemap" | thay bằng instance |
| 2 | 2 section cùng tên `Section/Library` | `Section/Modules` + `Section/Diagram` |
| 3 | Legend workflow (PASS/FAIL/Task AI) nằm ở `Section/Modules` | chuyển vào `Section/Diagram` |
| 4 | 4 cột đều tên "Tiếp đón", cùng 13 dòng | thay bằng 4 tab bottom nav thật |
| 5 | Diagram dùng `Neutral/800` + `GRADIENT_LINEAR` | `Background/Surface Subtle` + viền `Border/Divider` |
| 6 | Không có `Section/Overview` (đang là `Section/Highlights`) | đổi tên + giữ 3 con số |
| 7 | Layer `Frame 21472273xx`, `Line 8…11` | naming §7 |
| 8 | Chưa có bản Dark của doc | tạo `Document · Sitemap · Dark` |
| 9 | `Screen` master nằm trên page ` ↳ Site map` | giữ nếu chỉ dùng cho doc; đưa vào page component nếu tái dùng |
| 10 | **3 con số 19 / 80 / 13 sai và không có nguồn** | thay bằng **7 module · 45 màn · 6 dùng chung** (`ux/sitemap-metrics.md`) |
| 11 | Ô mô tả dưới mỗi con số vẫn là chữ `AI mô tả ngắn` | viết câu thật, nêu cách đếm |
| 12 | Header cột ghi "5 màn" nhưng cột có 13 dòng | số màn / số dòng phải khớp dữ liệu |
