# Wireframe HTML — GSV Staff App (v2 · DaisyUI + app shell)

Wireframe **bấm được** để duyệt luồng / thông tin / thao tác của App Nội bộ. Đây **không** phải bản bàn giao dev và **không** thay Gate 3/4 của Figma — nhưng mọi thứ nó đo được (contrast, target chạm, link chết, màn mồ côi) thì đo bằng trình duyệt thật.

Lô này: **6 vai trò · 89 màn thật** theo `ux/sitemap-by-role.md` (bản 4) — Bác sĩ 13 · Hotline 21 · Kế toán 14 · Dược sỹ 7 · Marketing 14 · Admin 20 — cộng **6 màn auth trước phiên `S-00`…`S-05`** dùng chung cho cả 6 vai trò (không tính vào 89 màn, đúng như sitemap §0: 6 auth + 129 dòng role).

## Mở

```bash
# 0) chọn vai trò (màn này nằm NGOÀI app shell — không status bar, không dock)
open projects/gsv-mobile-app/ui/wireframe/index.html

# 1) 1 màn tương tác của 1 vai trò — chạm để đi đúng luồng
open "projects/gsv-mobile-app/ui/wireframe/app.html?role=hotline"

# board — cả bộ màn của vai trò trên 1 trang để review
open "projects/gsv-mobile-app/ui/wireframe/app.html?role=admin&board=1"
```

Không build, không CDN, không mạng. `bac-si.html` cũ chỉ còn **redirect** sang `app.html?role=bac-si` (giữ hash) để deep link cũ không chết.

Deep link theo màn: `app.html?role=<id>#S-40` · đổi vai trò ngay trong trang: `#role:<id>`.
Mã vai trò: `bac-si` · `hotline` · `ke-toan` · `duoc-sy` · `marketing` · `admin`.

`preview/` = ảnh chụp review (Edge headless): `picker.png`, `board-<role>.png` ×6, `screen-S-40/50/31.png`, `auth-S-00…S-05.png`. Chụp lại bằng `python3 …/screenshot.py` (thêm `--only auth` nếu chỉ muốn 6 màn auth).

### Gửi khách review — 1 file duy nhất

```bash
python3 projects/gsv-mobile-app/ui/wireframe/build-single.py
# → projects/gsv-mobile-app/ui/wireframe/dist/gsv-staff-wireframe.html (~1,3 MB)
```

- **1 file, không cần mạng**, không thư mục kèm theo — gửi qua chat/email, khách double-click là chạy (Chrome · Edge · Safari · Firefox).
- Trong file có sẵn: màn chọn 6 vai trò · thanh đổi vai trò · **Xem board** (cả bộ màn của vai trò trên 1 trang) · deep link `#S-xx`.
- Phải **build lại sau mỗi lần sửa** `app.js` / `demo-data.js` / `roles.js` / `app.css` — `dist/` bị gitignore nên file gửi khách luôn là bản build mới.
- Copy riêng `bac-si.html` **không dùng được** (file đó chỉ là redirect, thiếu CSS/JS).

### Bản nhiều trang cho Maze / Cloudflare Pages

Maze chỉ ghi nhận click khi **mỗi màn là một URL riêng**: bản `app.html` là SPA 1 URL (`?role=…#S-31`) nên Maze báo *“no clicks were detected”*. `build-pages.py` tách mỗi màn thành 1 file HTML:

```bash
# build → dist/pages/ (96 trang màn + index + 8 asset)
python3 projects/gsv-mobile-app/ui/wireframe/build-pages.py

# build kèm snippet Maze (chèn vào <head> của mọi trang)
python3 projects/gsv-mobile-app/ui/wireframe/build-pages.py --snippet ~/maze-snippet.html

# kiểm bằng Edge headless (lỗi console · link chết · state · dock · inline style)
python3 projects/gsv-mobile-app/ui/wireframe/audit-pages.py
```

```
dist/pages/
  index.html                    ← chọn vai trò → <role>/S-10.html (không nạp app.js)
  _headers  _redirects  robots.txt  _manifest.json
  assets/  daisyui.css app.css picker.css roles.js demo-data.js
           app.js boot.js pages-audit.js maze.js
  bac-si/  S-10.html … (13)     hotline/ (21)    ke-toan/ (14)
  duoc-sy/ (8)   marketing/ (14)   admin/ (20)   auth/S-00…S-05 (6)
```

- **URL**: `…/bac-si/S-31.html#S-31` — mỗi màn một URL, link trong màn là `href` thật (`S-30.html`, `../auth/S-01.html`), nên Maze bắt được click và back/forward của trình duyệt hoạt động.
- **State đi theo URL**: `?exam=PK-2711-013` (ca khám) · `?customer=c4&tab=S-21f` (hồ sơ khách + tab) · `?appt=…` · `?due=…` · `?care=…` · `?complaint=…` · `?date=25/11`. Link không khai báo gì thì **giữ state đang mở** — nhảy trang không mất bệnh nhân/ngày đang xem.
- **`boot.js`** (chỉ bản nhiều trang nạp; `app.html` không nạp) làm 4 việc: đặt hash theo màn bằng `replaceState` · đổi `a[href^="#S-"]` thành href thật + gắn state · chặn `hashchange` do `app.js` tự set (kê đơn/cho về) → nhảy sang trang của màn đó · ẩn nút **Xem board** (board không dùng được khi đã tách trang) và đổi **Đổi vai trò** thành `../index.html`.
- **Maze snippet**: `--snippet <file>` chèn nguyên văn vào `<head>` mọi trang; hoặc dán trực tiếp vào `dist/assets/maze.js` (mọi trang đều nạp file này). **Không** bật `X-Frame-Options` — Maze nhúng site trong iframe.
- **Deploy 1 lệnh**: `npx wrangler pages deploy projects/gsv-mobile-app/ui/wireframe/dist/pages --project-name gsv-wireframe` (site có `X-Robots-Tag: noindex` + `robots.txt Disallow: /`). **Đang chạy: https://gsv-wireframe.pages.dev** (project Pages `gsv-wireframe`, tài khoản `linhlt.toshiba@gmail.com`).
- **Giới hạn đã biết**: bản pages **không có** màn board (mỗi màn 1 URL) · `S-21a…h` là tab trong `S-21.html` nên đổi tab = tải lại trang · link **Quay lại** trong app là href thật (không phải lịch sử `navStack` như `app.html`), nên back sau khi "Cho về" về đúng màn trước nhưng không có nút back riêng của app · `dist/` bị gitignore, build lại sau mỗi lần sửa `app.js` / `roles.js` / `demo-data.js` / `app.css`.

Chi tiết + bảng số trang + danh sách sửa trong `app.js`: `BUILD-PAGES.md`.

## Kiến trúc

| File | Vai trò |
|---|---|
| `vendor/daisyui.css` | **DaisyUI 5.8.3** (MIT, CSS thuần — không cần Tailwind). Vendored, không CDN. |
| `app.css` | Theme map về token DS (nền trắng + elevation nhẹ, **primary = ink đen**, radius 8/12) + 6 khung tự viết + micro-utility + `.pagebar`. |
| `roles.js` | **Nguồn cấu hình vai trò**: tab bottom nav → tab con → màn, 3 khối Trang chủ §0b, quyền ghi (`can`), `count`, `outside`, `cross`; helper `roleScreens` / `roleCross` / `roleAllScreens` / `roleLocate`. Đổi tab/màn ở đây là dock, subnav, board, màn chọn vai trò và audit đổi theo. |
| `app.js` | Router hash + render 30 mã màn (role-aware: dock/subnav/home theo `roles.js`, chặn màn ngoài quyền) + action (bắt đầu khám → kết thúc khám mở **4 việc sau khám**, kê đơn, lọc trạng thái, thu tiền, ghi kết quả CSKH…). |
| `demo-data.js` | Dữ liệu demo 6 vai trò (`staffByRole`, `dues`, `inventory`, `careWorklist`, `afterCare`, `noShows`, `complaints`…). Tên/SĐT giả; enum lấy từ web thật; giá trị bịa gắn `[demo]`. |
| `DATA-SOURCES.md` | Bảng truy vết **màn/trường → nguồn** (file:dòng trong `research/web-system/`), danh sách `[demo]`, chỗ **không** hiển thị vì web chưa xác định. |
| `index.html` + `picker.css` | Màn chọn vai trò (ngoài shell): card có tagline, việc chính ≤ 3 chạm, số tab/màn/mã, chip tab, nút Mở wireframe / Xem board. |
| `app.html` | Shell: `#pagebar` (đổi vai trò, xem board) + `#app`; nạp `roles.js` → `demo-data.js` → `app.js` → `audit.js`. |
| `audit.js` | Đo trong trình duyệt, chỉ chạy khi `?audit=1`, đổ JSON vào `#audit-report`. Ngưỡng lấy từ `roles.js` (số tab, số màn, frame link chéo). |
| `audit-wireframe.py` | Chạy Edge headless cho **6 vai trò** → đọc JSON → chấm ngưỡng → bảng tổng hợp PASS/FAIL. `--role <id>` để chạy lẻ. |
| `boot.js` | **Chỉ bản nhiều trang** (`dist/pages`) nạp. Đổi hash theo màn (`replaceState`), đổi `a[href^="#S-"]` → href thật + state qua query, chặn `hashchange` do app.js tự set → nhảy trang. `app.html` không nạp file này nên hành vi cũ không đổi. |
| `build-pages.py` | Build **bản nhiều trang** ra `dist/pages/` (96 trang màn + index + 8 asset + `_headers`/`_redirects`/`robots.txt`). Đếm lại số màn từ `roles.js` và so bảng `EXPECTED` — lệch là dừng. |
| `pages-audit.js` | Đo 1 trang của bản nhiều trang, chỉ chạy khi `?audit=1` → JSON cho `audit-pages.py`. |
| `audit-pages.py` | Audit bản nhiều trang: tồn tại · DOM (dock, đúng 1 màn hiển thị, inline style, placeholder) · link chết trên đĩa · state qua query · chạy lại 2 bộ test cũ (trên `app.html`). |
| `maze.js` | Chỗ dán snippet Maze cho bản nhiều trang (rỗng mặc định). |
| `screenshot.py` | Chụp picker + board 6 vai trò + 3 màn lẻ, tự cắt phần nền trắng đệm ở cuối ảnh board. |
| `_selftest.html` | 52 bước test thao tác thật: cấu hình 6 vai trò · luồng Bác sĩ (khám → kết thúc khám mở 4 việc → cho về → hồ sơ) · đổi vai trò bằng hash · luồng Hotline (CSKH → thu tiền) · **nút back về màn vừa xem (kể cả dock)** · router chặn màn ngoài quyền. |
| `_navtest.html` | 568 bước test **điều hướng + nút back** cho cả 6 vai trò, chạy trên `app.html` thật: dock → không back · link nội dung → back về đúng màn vừa xem · back xong **không mọc lại nút back** · đổi tab con không đẩy lịch sử · dock cuối sạch lịch sử. |
| `_authtest.html` | 33 bước test **6 màn auth** trên `app.html` thật: mở bằng hash · không dock (ngoài app shell) · mỗi màn đúng 1 gốc `.screen` (foot không bị đẩy ra ngoài) · đăng nhập 1 chi nhánh → `S-10` sạch lịch sử · nhiều chi nhánh → bắt buộc `S-02`, chưa chọn thì báo lỗi · `S-62` → `S-05` · bật/tắt Face ID đổi đúng màn `S-04` · mở khoá → `S-10` · đăng xuất → `S-01`. |
| `_v1/` | Kit v1 viết tay 18 component (giữ để đối chứng, không dùng nữa). |

### Màn chọn vai trò nằm ngoài app shell

`index.html` không có status bar, không dock, không khung 375×812 — nó là trang chọn, không phải màn của app. Chọn xong mới vào `app.html?role=<id>` (mặc định `S-10`). Nhờ vậy "1 màn đúng 1 dock active" vẫn đúng 100%, không phải thêm màn giả vào sitemap.

### 6 màn auth `S-00`…`S-05` — trước phiên, dùng chung 6 vai trò

Sitemap §0 khai báo 6 màn auth **tầng trước phiên**, không thuộc cây tab của vai trò nào. Vì vậy chúng nằm trong nhóm riêng `window.AUTH_SCREENS` (`roles.js`) và **không** vào `roleScreens` / `roleAllScreens` — số màn nghiệp vụ vẫn là 89, audit vẫn chấm đúng 13/21/14/7/14/20.

| Mã | Màn | Vào từ | Nguồn |
|---|---|---|---|
| `S-00` | Splash / kiểm tra phiên | mở app, hoặc link “6 màn S-00 → S-05” ở `index.html` và màn picker bản 1 file | đặc thù mobile (brief §6.2 tự khoá phiên) |
| `S-01` | Đăng nhập | `S-00`, `S-03`, `S-04` (fallback mật khẩu) | `POST /account/login` (mobile bỏ reCAPTCHA) |
| `S-02` | Chọn chi nhánh | sau `S-01` khi tài khoản >1 chi nhánh | modal chặn `Khởi tạo – Chọn chi nhánh` + lỗi `Vui lòng chọn chi nhánh` |
| `S-03` | Quên mật khẩu | link `Quên mật khẩu?` ở `S-01` | web chỉ có `Đổi mật khẩu` → luồng quên **chưa khảo sát** (`Q-01`, ghi `[?]`) |
| `S-04` | Khoá phiên | mở app khi phiên còn nhưng đã khoá | brief §6.2 (sinh trắc học + fallback mật khẩu) |
| `S-05` | Cài đặt bảo mật | `S-04` và `S-62` (Cài đặt) | brief §6.2; ngưỡng tự khoá chưa có → `[?] Q-107` |

Quy ước: auth là **ngoài app shell** → render đúng 1 màn, không dock, không app bar, không dùng `navStack`; vào app (`S-10`) thì lịch sử bắt đầu lại nên **không mọc nút back**. Back trong auth là link khai báo của từng màn (`S-03`/`S-02`/`S-01` về `S-01`; `S-05` về `S-62`), vì đây là luồng tuyến tính trước phiên, không phải lịch sử duyệt màn.

Lối vào **không chặn review**: `index.html` có link ở đầu trang, bản 1 file có link ở màn picker; deep link `app.html#S-00` cũng mở được trực tiếp.

### Tab ≠ Chip — hai vai trò khác nhau

| | Tab (`.tabs--line`) | Chip (`.chip`) |
|---|---|---|
| Việc | **Điều hướng màn** trong 1 màn cha (tab con của `Khám bệnh`, 8 tab hồ sơ ở `S-21`) | **Lọc dữ liệu** trong 1 màn (trạng thái khám ở `S-30`, loại việc ở `S-40`) |
| Hình | Chỉ chữ + **gạch chân 2px** dưới tab đang chọn | Pill nhỏ 12px, viền 1px; chip đang chọn = nền ink-soft + viền ink |
| Số lượng | Nhiều (8) → cuộn ngang 1 hàng, lăn chuột dọc cũng cuộn, không lộ scrollbar | Ít → **xuống dòng**, không bắt người dùng cuộn |
| Bàn phím/screen reader | `role="tab"` + `aria-selected` | `aria-pressed` |

Không dùng chip cho điều hướng màn và không dùng tab cho filter — dễ đọc nhầm luồng.

### Nút back — về màn vừa xem, không phải màn cha cố định

App giữ một **lịch sử màn trong phiên** (`navStack` trong `app.js`): nút back trên app bar trỏ về **màn vừa xem trước đó**, giữ cả tab và khách đang mở.

| Đi từ | Bấm back | Trước đây |
|---|---|---|
| `S-20` → hồ sơ khách `S-21b` → **`S-24` Đặt lịch** | về đúng hồ sơ khách, tab **Lịch hẹn** | về `S-23` Danh sách lịch hẹn (mất khách đang xem) |
| Hồ sơ khách tab Thanh toán `S-21f` → `S-50` Cần thu | về hồ sơ khách tab Thanh toán | không có back (S-50 là màn gốc tab) |
| `S-41` việc CSKH → hồ sơ khách | về đúng việc CSKH đang xử lý | về `S-20` danh sách |
| Mở `S-24` từ Trang chủ `S-10` | về `S-10` | về `S-23` |

Quy ước:

- **Back = lùi 1 bước trong lịch sử**, không phải "màn cha" khai báo cứng: bấm back thì **pop** phần tử cuối, nên về đúng màn vừa xem và **không mọc lại nút back** trỏ ngược về màn vừa rời (lỗi của bản trước: back xong màn danh sách vẫn còn nút back, app bar bị nhảy).
- **Vào tab bằng dock = đổi tab**, không phải "màn trước" → xoá lịch sử, màn gốc **không có** nút back (thoát bằng dock, đúng 1 dock active). Bấm lại đúng tab đang mở cũng xoá lịch sử và vẽ lại.
- Màn gốc tab vẫn **có** back nếu được mở bằng **link trong nội dung** (vd. `S-21f` → `S-50`), vì lúc đó nó là màn phía trước thật.
- Đổi **tab trong cùng một màn** (`S-21a → S-21b`) không đẩy lịch sử vì tab không phải màn; back từ màn con vẫn về đúng tab đang mở.
- Đổi vai trò (hash `#role:` hoặc nút **Đổi vai trò**) **xoá** lịch sử — màn cũ có thể ngoài quyền vai trò mới.
- Hành động nghiệp vụ "về danh sách" (vd. **Cho về** ở `S-31`) là **lùi**, không phải mở màn mới → danh sách sạch lịch sử.
- Board mode hiện toàn bộ màn nên không dùng lịch sử; nút back trong board giữ link khai báo của màn.
- Kiểm tự động: `_navtest.html` — **ALL PASS / 568 bước** (6 vai trò).

### Luồng kết thúc khám — 4 việc sau khám (`S-31`)

Web **chưa khảo sát được màn chi tiết ca khám** (tạo ca test = ghi dữ liệu). Vì vậy `S-31` dựng đúng 4 việc theo brief §7 (M-S6: chỉ định dịch vụ/cận lâm sàng · kê đơn ngay · lưu nháp), phần nào chưa có bằng chứng thì gắn nhãn chờ BA chứ không bịa trường:

| Hành động | Bấm vào thì | Bằng chứng |
|---|---|---|
| **Cho về** | đặt `Trạng thái khám = Đã thực hiện` rồi về `S-30` (lọc tự sang `Đã thực hiện`) | triệu chứng trên `S-30` có 3 trạng thái; "cho về" là **hành động**, không phải giá trị enum (Q-98) |
| **Kê đơn** | mở `S-32`, đơn gắn `Mã khách hàng` + `Chẩn đoán` | `forms.md` §form đơn thuốc · `gap-vs-ba.md:158` |
| **Kê dịch vụ** | mở khối "Kê dịch vụ — chờ dữ liệu" (5 dòng giải thích) | **Không có** trên form ca khám — `gap-vs-ba.md:90` xếp "Thiếu" (Q-51 · Q-99) |
| **Hẹn tái khám** | mở `S-24` với khách đã chọn, dừng ở bước 1 (không tự nhảy bước) | Web chỉ có `Mục khám` = `Tái khám (Không thu tiền)`; không có hành động hẹn trong ca khám (Q-100) |

Quy ước: nút `Bắt đầu khám` mở phần `Chẩn đoán`/`Kết luận`; `Kết thúc khám` **không** đóng ca ngay mà mở khối 4 việc (đóng ca là việc **Cho về**) — khối có nút `Huỷ` để quay lại nhập tiếp. `Kê dịch vụ` và `Hẹn tái khám` gắn badge `Chờ BA`; ghi chú cuối màn ghi rõ Q-98 … Q-101.

## Kiểm nhất quán

```bash
python3 projects/gsv-mobile-app/ui/wireframe/audit-wireframe.py            # cả 6 vai trò
python3 projects/gsv-mobile-app/ui/wireframe/audit-wireframe.py --role admin
```

Selftest thao tác + điều hướng (mở bằng Edge/Chrome):

```bash
# _selftest.html  → 52 bước thao tác (khám, thu tiền, CSKH, quyền)
# _navtest.html   → 568 bước điều hướng + back cho 6 vai trò (chạy trên app.html thật)
# _authtest.html  → 33 bước auth S-00…S-05 (đăng nhập, chọn chi nhánh, khoá phiên)
```

Đo bằng computed style thật trong Edge headless (`app.html?role=<id>&board=1&audit=1`), không đoán từ source:

| Vai trò | Màn | Dock | Contrast (cặp/vi phạm) | Target (đo/dưới 40) | Link | Chết | Mồ côi |
|---|---|---|---|---|---|---|---|
| Bác sĩ | 13/13 | 4 | 425/0 | 139/0 | 130 | 0 | 0 |
| Hotline / Lễ tân | 21/21 | 5 | 742/0 | 251/0 | 253 | 0 | 0 |
| Kế toán | 14/14 | 4 | 438/0 | 130/0 | 130 | 0 | 0 |
| Dược sỹ | 7/7 | 3 | 187/0 | 58/0 | 54 | 0 | 0 |
| Marketing | 14/14 | 4 | 454/0 | 153/0 | 161 | 0 | 0 |
| Admin chi nhánh | 20/20 | 4 | 651/0 | 198/0 | 214 | 0 | 0 |

6 màn auth `S-00`…`S-05` (dùng chung, **không** thuộc role nào) được đo **riêng** trong cùng lượt chạy — render từng màn vào vùng offscreen rồi đo computed style thật:

| Nhóm | Màn | Nút chữ | Target (đo/dưới 40) | Contrast (cặp/vi phạm) | Cỡ chữ | Đúng 1 gốc `.screen` |
|---|---|---|---|---|---|---|
| Auth shell | 6/6 | 95 | 24/0 | 95/0 | 12 · 14 · 16 · 24 | 6/6 · 0 icon tràn nút |

Ngoài bảng trên, mỗi vai trò còn kiểm: khai báo `roles.js` khớp số render · mỗi màn đúng số dock item và **đúng 1 dock active** (0 nếu màn ngoài tab) · mỗi dải tab con đúng 1 tab đang chọn · 0 inline style, 0 mã màu thô trong DOM · 0 chữ placeholder · màn frame link chéo phải render (Dược sỹ `S-21`) · cỡ chữ trong DOM ∈ {12,14,16,18,24} · màn auth phải render đúng **1 phần tử gốc** (bắt lỗi thẻ đóng lệch làm foot bị đẩy ra ngoài khung) · **icon trong nút không được tràn ra ngoài nút** (svg thiếu cỡ từng phình 196px ở `S-01`).

Lần chạy gần nhất: **PASS — 6 vai trò · 89 màn · auth 6/6 · 0 lỗi, 0 cảnh báo**.

Selftest: `_selftest.html` **ALL PASS / 52 bước** · `_navtest.html` **ALL PASS / 568 bước** · `_authtest.html` **ALL PASS / 33 bước**.

Vì sao không dùng PrebuiltUI: xem `decisions.md` 2026-11-27 — MIT nhưng 0 primitive app mobile, nút 38–40px < 40, màu indigo + shadow lệch master Figma. Bằng chứng đo: `_v1/_test-prebuiltui.html`.

## Đã dựng theo vai trò

| Vai trò | Tab | Màn |
|---|---|---|
| **Bác sĩ** | Trang chủ · Khám bệnh · Khách hàng · Tài khoản | `S-10` `S-23` `S-30` `S-31` `S-32` `S-33` `S-34` `S-20` `S-21(a–h)` `S-60`–`S-63` |
| **Hotline / Lễ tân** | Trang chủ · Khách hàng · CSKH · Thu phí · Tài khoản | `S-10` `S-20` `S-21` `S-22` `S-23` `S-24` `S-25` `S-40`–`S-46` `S-50` `S-51` `S-52` `S-60`–`S-63` |
| **Kế toán** | Trang chủ · Thu phí · Khách hàng · Tài khoản | `S-10` `S-50` `S-51` `S-52` `S-15` `S-20` `S-21` `S-22` `S-23` `S-25` `S-60`–`S-63` |
| **Dược sỹ** | Trang chủ · Kho · Tài khoản | `S-10` `S-13` `S-34` `S-60`–`S-63` + frame link chéo `S-21` (không đếm vào 7 màn) |
| **Marketing** | Trang chủ · CSKH · Khách hàng · Tài khoản | `S-10` `S-40`–`S-46` `S-20` `S-21` `S-60`–`S-63` |
| **Admin chi nhánh** | Trang chủ · Vận hành · CSKH · Tài khoản | `S-10` `S-20` `S-21` `S-23` `S-25` `S-50` `S-15` `S-40`–`S-46` `S-60`–`S-63` + `S-13` (ngoài tab, vào từ Trang chủ) |

Phân loại đếm (theo sitemap §Quy ước):

- **Màn của vai trò** = tab + tab con + **màn ngoài tab** (Admin `S-13`: vào từ section trên `S-10`, không tô tab nào) → **đếm**.
- **Frame link chéo** (Dược sỹ `S-21`) = dùng chung, **không đếm** vào số màn của vai trò nhưng vẫn phải render và vẫn audit.
- Tab thứ 3 là `Khách hàng` ở mọi vai trò **có** tab đó; Hotline đặt `Khách hàng` ở tab 2 và Dược sỹ không có tab `Khách hàng` — theo đúng sitemap, không thêm tab để đủ số.

### Trang chủ `S-10` — đúng 3 khối ①②③

① KPI của chính vai trò (ẩn thẻ khi nguồn trả `null` — không hiện số 0 giả) · ② shortcut (tối đa 4) · ③ section nghiệp vụ. Marketing `S-10` chỉ có ③ vì §0b không định nghĩa KPI cho vai trò này.

### Dữ liệu demo

- Dữ liệu mẫu theo nghiệp vụ làm đẹp: nám, mụn viêm + sẹo, nếp nhăn động, rụng tóc, sẹo rỗ, da xỉn màu (khách mang thai), khách mới.
- Dịch vụ dùng đúng 2 giá trị web thật: `Chăm sóc da` · `Làm đẹp`; `Mục khám` 6 giá trị; trạng thái khám 3 giá trị enum.
- 5 loại việc CSKH = 5 màn web: Nhắc hẹn · Chăm sóc sau điều trị · Khách hẹn không đến · Sinh nhật · Khiếu nại.
- **Không hiện** badge trạng thái lịch hẹn (Q-04) và badge trạng thái việc chăm sóc — web có cột nhưng 0 dòng.
- Không có PII thật; mọi số liệu là demo, không phải số vận hành.

## Chưa làm / đang chờ dữ liệu

- `S-64` (Admin) chưa có thực thể dữ liệu (XĐ-32 · Q-97) → màn chỉ dựng phần "chờ chốt".
- **`S-31` luồng kết thúc khám**: web chưa khảo sát màn chi tiết ca khám. Đã dựng 4 việc sau khám, trong đó `Kê dịch vụ` (Q-51 · Q-99) và `Hẹn tái khám` (Q-100) gắn badge `Chờ BA` vì chưa có bằng chứng; `Cho về` = đặt `Đã thực hiện` đang chờ BA xác nhận là hành động hay chỉ là trạng thái (Q-98); khoá sửa sau khi kết thúc ca chưa rõ (Q-101).
- `S-15` Doanh thu tạm tính thiếu nguồn `/report/fin` (Q-21) → không hiện số.
- `S-51` thiếu form phiếu thu + danh mục `Hình thức thu` (Q-14) → ghi "Chưa khảo sát (Q-14)".
- **Dịch vụ – liệu trình** (gap thật, không phải chờ hiển thị):
  - Không có màn tạo/bán/gán gói dịch vụ — trên web gói vào hệ thống như **một dòng hàng của phiếu thu** (`ĐVT = Gói`); mobile chỉ **đọc** ở `S-21c` (Q-80).
  - **Từng buổi điều trị** (ngày · người thực hiện · trạng thái buổi) chưa có thực thể → `S-21c` mới hiện tổng/đã dùng/còn lại/hạn, kèm ghi chú chờ Q-78. Không dựng danh sách buổi khi chưa có cấu trúc.
  - Đã hiện phần **có bằng chứng**: cột `Bác sĩ` ở `S-21d` (lấy từ `/examination`) và `NV tư vấn` / `NV hỗ trợ` ở `S-50`·`S-51` (lấy từ `/fin-pending`).
  - Vai trò **KTV/điều dưỡng** trong `brief.md` (ghi nhận buổi điều trị) **không có trong sitemap** → đã chốt **gộp vào vai trò Bác sĩ**; chưa thêm màn ghi nhận buổi vì phụ thuộc Q-78.
- Trạng thái `loading` / `error` mới có ở một số màn; chưa rải đủ 4 state.
- Patient App chưa dựng.

## Quan hệ với Figma

| Figma | Trạng thái |
|---|---|
| `S-10` `10221:327` · `S-20` `10221:1330` · `S-60` `10221:1165` | còn dùng |
| `S-14` `10221:713` | **frame chết** — sitemap bản 4 bỏ `S-14` toàn hệ thống; tab 2 Bác sĩ là `S-23` |

HTML này để **duyệt trước**, Figma chỉ dựng màn đã duyệt.
