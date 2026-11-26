# Document · Sitemap · Bác sĩ (template sitemap doc)

Mã màn: `DOC-SITEMAP` → frame Figma `Document · Sitemap · Bác sĩ` (`10198:2512`, page ` ↳ Site map`)
Mục tiêu: một trang tài liệu duy nhất cho mỗi vai trò Staff — đọc 3 con số, đọc danh sách màn theo tab, đọc cấp sơ đồ. Bác sĩ là bản chuẩn để nhân cho 6 vai trò còn lại.

## Khung

- File `MoRZoglm5QBEAMhABK607c` · page ` ↳ Site map` (`10137:11846`)
- `FRAME` 1950 × 3480, x 7100 y 0, `VERTICAL`, gap 0, fill `Background/Surface`, `clipsContent = false`
- Header: instance `Document Header` (`8231:151011`), title override `Sitemap · Bác sĩ`
- 3 section, mỗi section: `VERTICAL`, gap 53, padding 100, fill `Background/Page`, con rộng 1750

| Section | Cao | Nội dung |
|---|---|---|
| `Section/Overview` | 648 | 3 highlight (508 · gap 56 · divider dọc 1px) + `Row/Role Note` |
| `Section/Modules` | 1079 | 4 cột 398 · gap 53 + `Row/Note` |
| `Section/Diagram` | 1632 | legend 4 mục + sơ đồ cây 4 nhánh (318 · 318 · 676 · 318, gap 40) + `Row/Note` |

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

Giữ nguyên khung/section/typography; chỉ đổi: title header, `Row/Role Note`, số cột (Hotline 5 + `Ngoài tab`, Kế toán 4, Dược sỹ 3 + `Ngoài tab`, Marketing 3 + `Ngoài tab`, Admin 5 + `Ngoài tab`), số dòng mỗi cột, số nhánh diagram. Cột 5–6 dùng 298/26 hoặc 245/26 theo `doc-page-structure.md` §3.

## Handoff

- **Design System**:
  1. `Screen` master bind `Neutral/800` + `Neutral/100` (primitive, không theo mode) + `GRADIENT_LINEAR` viền → trong doc Light thành chip đen, trong Dark chip chìm vào nền; cần alias `Background/Inverted`/`Text/Inverted`. (Dùng ở cả 3 section.)
  2. **Thiếu connector pattern cho trang tài liệu** → đang dựng tay `⚠ NoMaster · Connector` (31 đoạn 1px). Cần master connector (elbow, 2 hướng, token-only) để 6 vai trò còn lại không phải vẽ lại.
  3. `Border/Strong` Light `#bfbdbb` chỉ **1.87:1** trên `Background/Surface` (Dark `#57564f` = 2.38:1); `Border/Default` 1.2:1, `Border/Subtle`/`Divider` 1.17:1 → không token border nào đạt 3:1 cho nét có nghĩa. Cần `Border/Diagram` (hoặc nâng `Border/Strong` ở Light) — dùng ở `Section/Diagram`.
  4. Không có `Icon/*` token (legend dùng `Tag` thay chấm màu). Không có master cho cột danh sách (`⚠ NoMaster · Column/<Tab>`) và cho nhóm cấp 3 (`Container/Level3`).
  5. Grid của doc là số thô, không có bậc trong Spacing scale: 1750/398/53 (Modules) và 318/676/40 (Diagram).
- **Motion**: không cần; trang tĩnh.
