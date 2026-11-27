# Document · Sitemap · Bác sĩ (template sitemap doc)

Mã màn: `DOC-SITEMAP` → frame Figma `Document · Sitemap · Bác sĩ` (`10198:2512`, page ` ↳ Site map`)
Mục tiêu: một trang tài liệu duy nhất cho mỗi vai trò Staff — đọc 3 con số, đọc danh sách màn theo tab, đọc cấp sơ đồ. Bác sĩ là bản chuẩn để nhân cho 6 vai trò còn lại.

> **Bản 5 (27/11/2026)** — page ` ↳ Site map` đã có **6 section sơ đồ**: Bác sĩ `10230:49224` + 5 vai trò Staff còn lại; số liệu + audit ở §Bản 5. Admin theo **bản 4** của tài liệu (QĐ #5/#6).

## Khung

- File `MoRZoglm5QBEAMhABK607c` · page ` ↳ Site map` (`10137:11846`)
- `FRAME` 1950 × 3480, x 7100 y 0, `VERTICAL`, gap 0, fill `Background/Surface`, `clipsContent = false`
- Header: instance `Document Header` (`8231:151011`), title override `Sitemap · Bác sĩ`
- 3 section, mỗi section: `VERTICAL`, gap 53, padding 100, fill `Background/Page`, con rộng 1750

| Section | Cao | Nội dung |
|---|---|---|
| `Section/Overview` | 648 | 3 highlight (508 · gap 56 · divider dọc 1px) + `Row/Role Note` |
| `Section/Modules` | 1079 | 4 cột 398 · gap 53 + `Row/Note` |
| `Section/Diagram` | 2484 | sơ đồ 23 `Screen` · 25 connector (5 cột, `Space draw diagram` 2224×2130) + header cột + legend |

## Typography (5 bậc/section)

| Vai trò | Style |
|---|---|
| Tiêu đề section | `Title/display-lg` 48/68 Semi Bold |
| Dòng dẫn / nguồn | `Body/body-L 400` 16/24 |
| Tên tab (header cột) | `Title/display-sm` 28/40 Semi Bold |
| Con số highlight | `Title/title-lg` 22/32 |
| Dòng màn / mô tả | `Body/body-M 400` 14/20 |
| Mã màn, số màn, note | `Body/body-S 500` / `Body/body-S 400` 12/16 |
| Cấp trong `Tag` | `Tag/Default` 12/16 |

Màu chữ: 3 cấp — `Text/Primary` · `Text/Secondary` · `Text/Tertiary` (Tertiary chỉ trên `Background/Surface`).

## Section/Modules

- 1 cột = 1 tab bottom nav, đúng thứ tự bottom navigation của vai trò (Bác sĩ: Hôm nay · Khám bệnh · Tiếp đón · Tôi — **không** theo alphabet, **không** theo số màn)
- `⚠ NoMaster · Column/<Tab>`: 398, padding 32, r16, `Background/Surface`, **không viền**
- `Row/Group Label`: tên tab (FILL) + `Count` "N màn" (12/16 Medium `Text/Tertiary`)
- `Row/Screen · S-xx`: cao 36 (padding 8/0), `Code` 40 (`Body/body-S 500`, `Text/Tertiary`), `Name` FILL (`Body/body-M 400`, `Text/Primary`)
- Màn cấp 3 (`S-21a…h`): thụt 16px, thêm `Tag` Small `C3` ở cuối dòng
- `Row/Note`: "S-21a…h là 8 tab bên trong màn S-21 (một frame cuộn ngang), không phải frame riêng — 26 mã màn của Bác sĩ tương ứng 18 frame."

## Section/Diagram

### Bản 27/11 (bản 4) — gộp tab · 5 cột · tách luồng chính / hyperlink (bản đang dùng)

- Node: `Section/Diagram · Sitemap Bác sĩ` = **`10230:49224`** (page ` ↳ Site map`, x25159 y1888, **2424×2484** — giữ nguyên vị trí, không đè board `Components flows`). Dựng trực tiếp, không sửa template.
- `Space draw diagram` **`10230:49229`**, **2224×2130**, `layoutMode NONE`, `clipsContent false` → đặt con bằng X/Y.
- **5 cột**, X = 16 · 472 · 928 · 1384 · 1840, `Screen` **344×58**, bước dọc **88**; cột = **đúng số cấp** trong `ux/sitemap-by-role.md`:
  | Cột | Header | Nội dung | Số |
  |---|---|---|---|
  | 1 | `Login` | `S-01` Đăng nhập — **1 điểm vào** | 1 |
  | 2 | `Cấp 1 · Main` | 4 tab = 4 màn chính; **tab gộp với màn** (`S-10` · `S-20` · `S-60` mang mã màn), `Khám bệnh` là tab có 3 màn con | 4 |
  | 3 | `Cấp 2 · List` | `S-23` Lịch khám · `S-30` DS chờ khám · `S-34` Đơn thuốc — **3 tab của Khám bệnh = 3 màn List** | 3 |
  | 4 | `Cấp 3 · Detail` | `S-31` Ca khám · `S-33` Bệnh án · `S-32` Kê đơn · `S-21` Hồ sơ KH · `S-61` · `S-62` · `S-63` | 7 |
  | 5 | `Cấp 4 · Tab / Detail` | 8 tab trong `S-21` | 8 |
- **Nhãn node cấp 2 dùng nhãn tab**: `S-23 · Lịch khám` (màn `Lịch hẹn (theo ngày)`, tag `List`) · `S-30 · DS chờ khám` · `S-34 · Đơn thuốc`. **Không còn** `S-14 · Ca khám hôm nay` (bản 3 đã bỏ).
- **`S-32 · Kê đơn` = cấp 4 theo tài liệu**: nằm **cột 4, cùng hàng `S-31`**, nối **nét LIỀN** từ `S-31` (đoạn ngắn 112px, không cắt hộp). Cột 4 là cột `Detail`, chứa cả màn cấp 3 lẫn `S-32` cấp 4 — lý do: `S-32` là con trực tiếp của `S-31`, không phải của `S-21`.
- **Không còn node `tab con`**: 1 tab = 1 node Main (không tạo màn trùng tên), tab con = màn List ngay dưới Main → ít màn, dễ đọc.
- **Dạng tree 1 gốc:** `S-01` nối **cả 4 main screen**, mỗi main screen rẽ nhánh. Cặp cùng hàng nối `RIGHT → LEFT` (`CONNECTOR` ELBOWED 2px, corner 24) → dòng đầu mỗi nhánh thẳng.
- Tag `Screen` = **phân loại màn**: `Main` 4 · `List` 3 · `Detail` 8 · `Section` 8 · `Login` 1 = **23**. `Dialog` · `Toast` · `Popup` để trống, note khi làm kỹ.
- **6 chip** = 3 filter của `S-30` (Chờ khám · Đang khám · Đã khám) + 3 section của `S-10` (Thống kê · Shortcut · Section).

#### Luồng chính vs hyperlink

`nét LIỀN` = một bước trong luồng chính (cây cha → con). `nét ĐỨT [6,6]` = hyperlink: màn rời / action nhảy **vào** luồng chính, **không** nhân bản node đích.

| Nghiệp vụ | Luồng chính (nét liền) | Hyperlink (nét đứt) |
|---|---|---|
| Khám bệnh | `Khám bệnh` → `S-30` → `S-31` → **`S-32` Kê đơn** (kê đơn ngay sau khám) | `S-23` Lịch khám → `S-31` (chạm 1 lịch hẹn trong tab Lịch khám, QĐ-5) |
| Đơn thuốc của KH | — | `S-34` Đơn thuốc → `S-21` (chi tiết 1 đơn nằm ở tab `S-21e`) · `S-21` Hồ sơ KH → `S-32` (nút `Kê đơn` ở tab `S-21e`) |

- **3 nét đứt**, cặp magnet chốt trên canvas: `S-23 → S-31` **RIGHT>TOP** · `S-34 → S-21` **BOTTOM>BOTTOM** · `S-21 → S-32` **RIGHT>TOP**.
- **2 hyperlink cắm màn cha `S-21` = deviation có khai `from-parent`**: đáng lẽ vẽ từ tab `S-21e`, nhưng tab nằm sâu trong màn nên nối từ màn cha để đường không chui qua hộp; ghi chú ghi rõ tab. Hai đường cắm `S-21` ở **2 cạnh khác nhau** (`BOTTOM` ↔ `RIGHT`) nên đọc thành chuỗi `Đơn thuốc → Hồ sơ KH → Kê đơn`, không chồng arrowhead, không cắt hộp/chữ (đã soi 3 vùng ở zoom 1:1).
- Magnet theo vị trí: đích phải `RIGHT→LEFT`; cùng cột & đích dưới `RIGHT→RIGHT` (bracket phải, tránh hộp giữa); cùng cột & đích trên `TOP→BOTTOM` (cắm thẳng lên). **0 cặp magnet đích trùng** (không 2 arrowhead chồng 1 điểm).

#### Mapping phần tử → component (components-first)

| Phần tử | Component master | id | Cách dùng |
|---|---|---|---|
| Hộp màn hình `S-xx` | `Screen` | `10230:49162` | instance 344×58, text `Tên màn hình` + `Tag` con |
| Chip filter / section | `Tag` | `2062:42` | instance, text `label` |
| Đường nối (nét liền + nét đứt) | connector mẫu trong `space` | clone `10244:715 … 10244:811` | `figma.createConnector` không tồn tại → clone rồi trỏ lại 2 đầu; ELBOWED 2px, corner 24, dash `[6,6]` cho hyperlink |
| Header cột + legend | text `Lead` | `10230:49227` | clone, giữ đúng text style của file |

- Tổng: **23 Screen · 25 connector** (22 liền + 3 nét đứt) · 6 chip · orphan **0** · warn **0** · text thiếu style **0** · fill thô **0** · tên mặc định **0** · 5 cột.
- Lead (giữ nguyên trên canvas): `1 login · 4 main screen · 13 màn thật · 8 tab trong màn · 3 filter · nét đứt = hyperlink vào luồng chính`.

### Bản 5 — 5 section vai trò dựng trên cùng page (27/11/2026)

Trạng thái: **đã dựng + tự kiểm**. Mỗi vai trò 1 `Section/Diagram` clone từ section gốc `10230:49224` (section gốc **không sửa**), builder đọc cây DSL trong `ui/diagrams/`, không vẽ tay.

| Vai trò | Section (id) | x · y | w×h | Screen / connector / chip | Nét đứt | Audit mapping |
|---|---|---|---|---|---|---|
| Hotline / Lễ tân | `10253:815` | 27859 · 1888 | 2424×3100 | 33 / 36 / 3 | 4 | **0 error** · 1 deviation `S-21b→S-24` (`from-parent`) |
| Kế toán | `10253:956` | 30559 · 1888 | 2424×2484 | 25 / 24 / 3 | 0 | **0 error** · 0 deviation |
| Dược sỹ | `10253:1097` | 33259 · 1888 | 1968×1428 | 9 / 8 / 1 | 0 | **0 error** · 1 deviation `S-34→S-21e` (`external`, không vẽ) |
| Marketing | `10253:1238` | 35959 · 1888 | 2424×2572 | 25 / 27 / 3 | 3 | **0 error** · 0 deviation |
| Admin chi nhánh | `10253:1379` | 38659 · 1888 | 2424×2924 | 31 / 33 / 3 | 3 | **0 error** · 0 deviation |

- `Screen` ở bảng trên = số instance tên `Screen · …`, **gồm tab-node không mang mã** (`Screen · Khách hàng` · `CSKH` · `Thu phí` · `Vận hành`). Mã màn thật: Hotline **30** · Kế toán **23** · Dược **8** · Marketing **23** · Admin **29** (đều = số node trong DSL + `S-01`).
- Page ` ↳ Site map` = **13 con**: 6 section sơ đồ (Bác sĩ + 5 vai trò) · board `Components flows` (không sửa) · 2 frame `Document · Sitemap` · 3 template cũ · master `Screen`.
- Tự kiểm số (cả 5 section): text thiếu `textStyleId` **0** · fill thô **0** · tên layer mặc định **0** · connector orphan **0** · `strokeWeight` **2** · `cornerRadius` **24** · `dashPattern` **[6,6]** · `clipsContent` **false**.

#### Magnet bản 5 · Revision 1 — mỗi nét đứt vào `S-21` một cạnh (QA 27/11/2026)

Bản 4 để `RIGHT>TOP` / `TOP>LEFT`: elbow chạy dọc ở **tâm cột đích** nên cắt 5–6 hộp (`S-22` `S-24` `S-25` `S-41` `S-43`) và cắt `S-20` bằng đoạn ngang hàng `S-21`. Bản 5 đầu chỉ đổi magnet cho **0 đường cắt hộp** nhưng để 3 nét đứt cùng đổ vào **cạnh phải** `S-21` ⇒ arrowhead chồng và nét đứt nhập vào line liền của cha. Revision 1 sửa đúng lỗi đó, vẫn chỉ đổi **magnet**, không đổi cây DSL:

| Link | Hotline | Marketing | Admin |
|---|---|---|---|
| `S-44 → S-21` | `RIGHT>TOP` | `RIGHT>TOP` | `RIGHT>TOP` |
| `S-45 → S-21` | `RIGHT>TOP` *(xem lý do dưới)* | `RIGHT>BOTTOM` | `RIGHT>TOP` *(xem lý do dưới)* |
| `S-46 → S-21` | `RIGHT>RIGHT` | `RIGHT>RIGHT` | `RIGHT>RIGHT` |
| `S-21 → S-24` (hotline · `from-parent`, vẽ từ `S-21`) | `RIGHT>RIGHT` | — | — |

- **Luật cạnh:** `LEFT` của `S-21` **giữ riêng** cho line liền `S-20 → S-21` (1 arrowhead duy nhất); `RIGHT` là cạnh **8 line liền xuất phát** (không arrowhead) nên chỉ dùng cho **đầu đi** (`S-21 → S-24`), không dùng cho 2 đầu vào.
- **Cạnh vào `S-21` sau sửa** (`connectorEnd.magnet` của connector thật): Hotline — `TOP` (S-44 · S-45, 1 arrowhead chung) · `RIGHT` (S-46) · `LEFT` (liền S-20). Marketing — `TOP` (S-44) · `BOTTOM` (S-45) · `RIGHT` (S-46) · `LEFT` (liền S-20) → **3 cạnh riêng, 0 arrowhead chồng**. Admin — như Hotline.
- **Vì sao Hotline/Admin `S-45` = `TOP` mà không `BOTTOM`:** đo thật `RIGHT>BOTTOM` (nguồn nằm **dưới** đích) → engine đặt nhánh dọc ở **tâm `S-21`** `x=1556` ⇒ cắt 5 hộp (`S-22` `S-24` `S-25` `S-41` `S-43`). Marketing nguồn nằm **trên** đích nên `BOTTOM` đi kiểu "hug" dưới đáy, sạch.
- **Hành lang dọc sạch chỉ có 2** (khe cột 2–3 `x≈1328` · khe cột 3–4 `x≈1760`, toạ độ space) ⇒ 3 nguồn nằm cùng cột 2 không thể có 3 cạnh khác nhau mà 0 cắt hộp; Hotline/Admin khai báo trade-off: `S-44` + `S-45` **chung trunk trên**, 1 arrowhead cho 2 nguồn.
- Đo sau Revision 1: parse path connector xuất SVG thành run ngang/dọc rồi giao với **100%** hộp `Screen`/`Tag` → **0 run cắt hộp** ở mọi connector nét đứt của 3 role; **0** nét đứt kết thúc vào magnet đang có arrowhead của line liền.

#### Admin = bản 4 của tài liệu (QĐ #5 / #6)

- **4 tab**: `Trang chủ` · `Vận hành` (tab nhóm, 4 tab con: Khách hàng · Lịch hẹn · Cần thu · Doanh thu) · `CSKH` (5 tab con) · `Tài khoản`. **Không** tab `Khám bệnh`, **không** màn ghi (`S-22` `S-24` `S-51` `S-52`).
- **28 mã · 20 màn thật** · cấp 2/3/4 = 12/8/8 · `S-13` ngoài tab (vào từ section trên `S-10`).
- **3 link chéo** `S-44` · `S-45` · `S-46` → `S-21`; **có `S-64 · Hoa hồng cá nhân`** dưới `Tài khoản` (QĐ #6, Giai đoạn 2, `[?]` XĐ-32 / Q-97).
- Toàn bộ **chỉ đọc** trừ tự phục vụ `S-61` `S-62`.

### Bản cũ — doc `10198:2512` (lạc hậu, thay khi user duyệt)

- 4 nhánh theo thứ tự bottom nav. Tổng 1750 = 318 + 40 + 318 + 40 + **676** + 40 + 318 (gap 40). Nhánh Tiếp đón rộng 676 vì tách 2 làn.
- `Container/Branches`: frame thường 1750 × 1076 (không auto layout), con **đầu tiên** là `⚠ NoMaster · Connector` (1750 × 1076, `fills = []`, `clipsContent = false`) → đường kẻ luôn nằm dưới lớp `Screen`, không nằm trong instance nào.
- Trong nhánh: tab C1 ở x 0 (318); màn cấp 2 ở x 40 (278, thụt 40), cách dọc 24; **trục dọc** 1px ở x 16 chạy từ mép dưới tab tới tâm node cuối; mỗi con có **stub ngang** 24px từ trục tới mép trái node → elbow = trục + stub, chạm cả hai đầu.
- Nhánh Tiếp đón tách 2 làn: **làn A** = tab + 5 màn cấp 2 (S-20 · S-21 · S-23 · S-24 · S-25); **làn B** (x 342) = `Container/Level3 · S-21` (334 × 900) gồm `Row/Label` (`Tag` `C3` + "8 tab trong màn S-21") và 8 node `S-21a…h` (278, x 16, bước 110). Lý do: 5 làn × 398 + gap = 2202 > 1750 nên không xếp 5 cột; tách 2 làn giảm chiều cao 1544 → 1076 mà đường nối S-21 → trục làn B vẫn liền nghĩa.
- Đường kẻ: 31 đoạn `RECTANGLE` dày 1px, fill bind `Border/Strong` (Light `#bfbdbb` · Dark `#57564f`), 0 hex thô, 0 gradient. Gồm 4 trục nhánh + 4/5/5/4 stub + 1 link `S-21 → S-21a` + 1 trục làn B + 7 stub còn lại.
- Legend: 3 `Tag` C1/C2/C3 + `Line/Connector Sample` 16 × 1 (`Border/Strong`) + "Đường kẻ = quan hệ cha → con" (`Body/body-S 400` · `Text/Secondary`). Không dùng chấm màu (cấp là cấu trúc, không phải trạng thái).
- `Row/Note`: nguồn + cách đọc — "S-21 là một frame có 8 tab (S-21a…h), không phải 8 màn rời".

## Số liệu (nguồn `ux/sitemap-metrics.md`)

7 module · 45 màn · 6/7 dùng chung; vai trò Bác sĩ 4 module · 26 màn · 0 màn ngoài tab; cột 4/5/13/4 = 26 (18 cấp 2 + 8 cấp 3); 45 mã ↔ 37 frame.

## Nhân cho 6 vai trò còn lại

Giữ nguyên khung/section/typography; chỉ đổi: title header, `Row/Role Note`, số cột (Hotline 5 tab, Kế toán 4, Dược sỹ 3, Marketing 4, Admin 4 — `Vận hành` là tab nhóm 4 tab con), số dòng mỗi cột, số nhánh diagram. Cột 5–6 dùng 298/26 hoặc 245/26 theo `doc-page-structure.md` §3.

**Đã làm (bản 5, 27/11/2026):** phần **sơ đồ** của 5 vai trò đã có thật trên canvas (5 section, xem §Bản 5) — mỗi vai trò số cột = số cấp của vai trò đó (Login · Cấp 1 · Cấp 2 · Cấp 3 · Cấp 4). Phần **frame `Document · Sitemap`** cho 5 vai trò (3 highlight + bảng module theo tab) **chưa dựng** — mới có bản Bác sĩ (`10137:47687`); cần 1 vòng riêng, dùng lại đúng khung 1950 × 3480.

## Handoff

- **Design System**:
  1. `Screen` master bind `Neutral/800` + `Neutral/100` (primitive, không theo mode) + `GRADIENT_LINEAR` viền → trong doc Light thành chip đen, trong Dark chip chìm vào nền; cần alias `Background/Inverted`/`Text/Inverted`. (Dùng ở cả 3 section.)
  2. **Thiếu connector pattern cho trang tài liệu** → đang dựng tay `⚠ NoMaster · Connector` (31 đoạn 1px). Cần master connector (elbow, 2 hướng, token-only) để 6 vai trò còn lại không phải vẽ lại.
  3. `Border/Strong` Light `#bfbdbb` chỉ **1.87:1** trên `Background/Surface` (Dark `#57564f` = 2.38:1); `Border/Default` 1.2:1, `Border/Subtle`/`Divider` 1.17:1 → không token border nào đạt 3:1 cho nét có nghĩa. Cần `Border/Diagram` (hoặc nâng `Border/Strong` ở Light) — dùng ở `Section/Diagram`.
  4. Không có `Icon/*` token (legend dùng `Tag` thay chấm màu). Không có master cho cột danh sách (`⚠ NoMaster · Column/<Tab>`) và cho nhóm cấp 3 (`Container/Level3`).
  5. Grid của doc là số thô, không có bậc trong Spacing scale: 1750/398/53 (Modules) và 318/676/40 (Diagram).
  6. **Bản 5 — thiếu "connector routing rule"**: `Connector` của Figma đặt đường dọc elbow ở **tâm node đích** khi magnet là `TOP`/`BOTTOM`, nên 3 hyperlink cùng trỏ 1 node ở cột khác **không thể** có 3 đường sạch — chỉ 2 hành lang (khe cột) là sạch. Cần 1 trong hai: (a) master `Connector/Hyperlink` có property chọn **hành lang** (left-gap / right-gap), hoặc (b) cho phép `Screen` có thêm **magnet phụ offset** (trái-trên / phải-dưới) để 3 link cắm 3 điểm khác nhau trên cùng cạnh. Dùng ở Hotline · Marketing · Admin.
  7. **Tab-node không mang mã vẫn là `Screen` instance** (`Screen · Khách hàng` · `CSKH` · `Thu phí` · `Vận hành`) ⇒ số `Screen` trên section (33/25/9/25/31) ≠ số màn thật (30/23/8/23/29). Đề nghị DS thêm variant `Screen` `Type=Tab Group` để đọc số liệu không nhầm.
- **Motion**: không cần; trang tĩnh.
