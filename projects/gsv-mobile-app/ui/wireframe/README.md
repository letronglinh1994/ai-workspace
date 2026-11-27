# Wireframe HTML — GSV Staff App (v2 · DaisyUI + app shell)

Wireframe **bấm được** để duyệt luồng / thông tin / thao tác của App Nội bộ. Đây **không** phải bản bàn giao dev và **không** thay Gate 3/4 của Figma — nhưng mọi thứ nó đo được (contrast, target chạm, link chết, màn mồ côi) thì đo bằng trình duyệt thật.

Lô này: **Bác sĩ · 4 tab · 13 màn thật**.

## Mở

```bash
# 1 màn tương tác — chạm để đi đúng luồng
open projects/gsv-mobile-app/ui/wireframe/bac-si.html

# board — cả 13 màn trên 1 trang để review
open "projects/gsv-mobile-app/ui/wireframe/bac-si.html?board=1"
```

Không build, không CDN, không mạng. Deep link: `#S-10` `#S-23` `#S-30` `#S-31` `#S-32` `#S-33` `#S-34` `#S-20` `#S-21a`…`#S-21h` `#S-60` `#S-61` `#S-62` `#S-63`.

`preview.png` = ảnh chụp board 1260px (Edge headless).

## Kiến trúc

| File | Vai trò |
|---|---|
| `vendor/daisyui.css` | **DaisyUI 5.8.3** (MIT, 1.13 MB, CSS thuần — không cần Tailwind). Vendored, không CDN. |
| `app.css` | Theme map về token DS (nền trắng + elevation nhẹ, **primary = ink đen**, radius 8/12) + 6 khung tự viết + micro-utility. |
| `app.js` | Router hash + render 13 màn + action (bắt đầu/hoàn tất khám, thêm–xoá thuốc, lưu đơn, filter theo trạng thái khám, chọn ngày, đăng xuất, validate mật khẩu). |
| `demo-data.js` | Dữ liệu demo (tên/SĐT giả) — enum lấy từ web thật, giá trị bịa gắn `[demo]`. Xem `DATA-SOURCES.md`. |
| `DATA-SOURCES.md` | Bảng truy vết **màn/trường → nguồn** (file:dòng trong `research/web-system/`), danh sách giá trị `[demo]`, và chỗ **không** hiển thị vì web chưa xác định (Q-04, Q-51). |
| `audit.js` | Đo trong trình duyệt, chỉ chạy khi `?audit=1`, đổ JSON vào `#audit-report`. |
| `audit-wireframe.py` | Chạy Edge headless → đọc JSON → chấm ngưỡng → PASS/FAIL. |
| `bac-si.html` | Shell: 2 thẻ CSS + 3 thẻ JS + `#app`. |
| `_selftest.html` | Test thao tác thật trong trình duyệt (Bắt đầu khám → Hoàn tất khám → filter S-30 → chọn khách → empty state). Mở bằng Edge/Chrome, đọc 15 dòng PASS/FAIL. |
| `_v1/` | Kit v1 viết tay 18 component (giữ để đối chứng, không dùng nữa). |

### DaisyUI lo gì, tự viết gì

DaisyUI 5 **không có** `btm-nav` (bản 5 đổi thành `dock`), và bản CSS thuần **không kèm utility của Tailwind** (`.flex`, `.w-10`… không tồn tại) — nên `app.css` khai báo đúng 17 micro-utility mà shell dùng.

| DaisyUI (14) | Tự viết trong `app.css` (6 khung + phụ) |
|---|---|
| `btn` · `btn-primary` · `btn-ghost` · `btn-circle` | `.screen` 375×812 |
| `badge` + `badge-soft-*` (5 màu trạng thái) | `.statusbar` |
| `tabs` / `tab` / `tab-active` (override thành tab gạch chân) | `.appbar` |
| `dock` / `dock-active` (bottom nav) | `.row` (list row 2 dòng + avatar + meta + badge) |
| `avatar` / `avatar-placeholder` | `.empty` (3 dòng: title · desc · CTA) |
| `input` · `select` · `textarea` · `toggle` | `.datestrip` (7 ngày) |
| `alert` / `alert-soft` · `alert-warning` | `.quick` (4 shortcut) |
| `progress` · `modal` / `modal-bottom` · `toast` | `.kpi` · `.kv`/`.dl` |

Tỉ lệ: **~60% phần tử là class DaisyUI**, 6 khung còn lại không thư viện nào có sẵn cho app nội bộ mobile.

### Tab ≠ Chip — hai vai trò khác nhau

| | Tab (`.tabs--line`) | Chip (`.chip`) |
|---|---|---|
| Việc | **Điều hướng màn** trong 1 màn cha (3 tab con của `Khám bệnh`, 8 tab hồ sơ ở `S-21`) | **Lọc dữ liệu** trong 1 màn (trạng thái khám ở `S-30`) |
| Hình | Chỉ chữ + **gạch chân 2px** dưới tab đang chọn | Pill nhỏ, viền 1px; chip đang chọn = nền ink-soft + viền ink |
| Số lượng | Nhiều (8) → cuộn ngang, lăn chuột dọc cũng cuộn, không lộ scrollbar | Ít (3) → **xuống dòng**, không phải cuộn |
| Bàn phím/screen reader | `role="tab"` + `aria-selected` | `aria-pressed` |

Không dùng chip cho điều hướng màn và không dùng tab cho filter — dễ đọc nhầm luồng.

## Kiểm nhất quán

```bash
python3 projects/gsv-mobile-app/ui/wireframe/audit-wireframe.py
```

Đo bằng computed style thật trong Edge headless (`?board=1&audit=1`), không đoán từ source:

| Kiểm | Ngưỡng | Kết quả hiện tại |
|---|---|---|
| Đủ màn, không màn thừa | 13 | 13/13 |
| Dock: 4 item + đúng 1 active mỗi màn | tuyệt đối | 13/13 |
| Inline `style=` / mã màu thô trong DOM | 0 | 0 · 0 |
| Chữ placeholder (`Label`, `Text`, `Lorem`…) | 0 | 0 |
| Contrast chữ/nền (mọi cặp, không chỉ 7 màu) | ≥ 4.5:1 (chữ lớn ≥ 3:1) | **397 cặp · 0 vi phạm** |
| Target chạm (nút, tab, dock, chip, input, select, toggle) | ≥ 40×40 | **114 target · 0 dưới 40** |
| `href="#S-xx"` trỏ màn tồn tại | 0 chết | **115 link · 0 chết** |
| Màn mồ côi (BFS từ `S-10`, tính cả `data-next`) | 0 | 0 |
| Cỡ chữ dùng thật trong DOM | ∈ {12,14,16,18,24} | {12,14,16,18} |
| Bán kính trong `app.css` | ∈ {0,8,12,16,24,999} | đạt |

Lần chạy gần nhất: **PASS — 0 lỗi, 0 cảnh báo**.

Vì sao không dùng PrebuiltUI: xem `decisions.md` 2026-11-27 — MIT nhưng 0 primitive app mobile, nút 38–40px < 40, màu indigo + shadow lệch master Figma. Bằng chứng đo: `_v1/_test-prebuiltui.html`.

## Đã dựng (Bác sĩ)

| Mã | Màn | Điểm chính |
|---|---|---|
| `S-10` | Trang chủ | 3 khối ① KPI ② shortcut ③ section; thẻ `Đơn chờ kê` **không hiện** (XĐ-22 chưa có màn nguồn) |
| `S-23` | Lịch khám (tab con mặc định) | dải 7 ngày + empty state; chạm 1 lịch hẹn → `S-31` thẳng (QĐ-5); không có nút Đặt lịch |
| `S-30` | DS chờ khám | 1 màn + 3 filter theo `Trạng thái khám` thật (`Chưa thực hiện`/`Đã thực hiện`/`Hủy bỏ`, kèm số ca); entry `S-33` Bệnh án ở app bar |
| `S-31` | Ca khám | `Bắt đầu khám` → nhập `Chẩn đoán`/`Kết luận` → `Hoàn tất khám` (đặt `Đã thực hiện`); cảnh báo dị ứng/bệnh nền; khối "Chờ dữ liệu" cho 5 nhóm nội dung khám + ICD-10 (Q-51). Hệ thống **không có** trạng thái "Đang khám" |
| `S-32` | Kê đơn | sửa số lượng/cách dùng, thêm–xoá thuốc, lưu nháp, `Lưu đơn` → `S-34` |
| `S-33` | Bệnh án | tra cứu + lọc 7/30 ngày; chỉ phần có trường |
| `S-34` | Đơn đã kê | tab con `Đơn thuốc`; chạm 1 đơn → `S-21e` (link chéo, không có màn chi tiết riêng) |
| `S-20` | Khách hàng | search theo tên/SĐT/mã + empty; dòng chỉ `full_name` + `phone`; không có nút `+` (bác sĩ không có `S-22`) |
| `S-21` | Hồ sơ khách hàng | 8 tab trong màn `S-21a…h` (cuộn ngang, tự kéo tab active vào giữa); mỗi tab lọc đúng dữ liệu của khách đang mở, có empty state riêng; `Kê đơn` chỉ ở tab Đơn thuốc |
| `S-60` | Tài khoản | hồ sơ nhân viên + 3 màn con + đăng xuất (modal xác nhận) |
| `S-61` | Đổi mật khẩu | validate 8 ký tự + khớp nhập lại |
| `S-62` | Cài đặt | toggle thông báo (cả hàng là nhãn → vùng chạm 44), ngôn ngữ, bảo mật |
| `S-63` | Trợ giúp & phiên bản | hotline, phiên bản, gửi phản hồi |

Dữ liệu trong màn là **dữ liệu mẫu**, không phải khách thật. Nguồn từng giá trị: `DATA-SOURCES.md`.

### Dữ liệu theo nghiệp vụ làm đẹp (v2.1)

- Khách: nám má, mụn viêm + sẹo mụn, nếp nhăn động vùng trán, rụng tóc vùng đỉnh, sẹo rỗ, da xỉn màu (khách mang thai), khách mới.
- Dịch vụ chỉ dùng 2 giá trị web thật: `Chăm sóc da` · `Làm đẹp`.
- Thuốc trong đơn là thuốc bôi/điều trị da liễu `[demo]` (Tretinoin, Hydroquinone, Azelaic acid, Clindamycin, Minoxidil, Vitamin C).
- `Mục khám` dùng đúng 6 giá trị enum; trạng thái khám dùng đúng 3 giá trị enum.
- **Không hiện** badge trạng thái lịch hẹn (Q-04) và badge trạng thái việc chăm sóc — web có cột nhưng 0 dòng.

## Chưa làm

- **5 role còn lại**: Hotline 29 · Kế toán 22 · Dược sỹ 7 · Marketing 22 · Admin 28 (mã).
- State `loading` / `error` mới có ở một số màn (S-23 empty, S-20 empty); chưa rải đủ 4 state.
- Patient App chưa dựng.

## Quan hệ với Figma

| Figma | Trạng thái |
|---|---|
| `S-10` `10221:327` · `S-20` `10221:1330` · `S-60` `10221:1165` | còn dùng |
| `S-14` `10221:713` | **frame chết** — sitemap bản 4 bỏ `S-14` toàn hệ thống; tab 2 Bác sĩ là `S-23` |

HTML này để **duyệt trước**, Figma chỉ dựng màn đã duyệt.
