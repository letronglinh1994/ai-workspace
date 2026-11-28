# Bản nhiều trang — Maze / Cloudflare Pages

Mỗi màn = **1 file HTML = 1 URL thật**. Bản `app.html` là SPA (1 URL `?role=…#S-31`) nên Maze không bắt được click và báo *“no clicks were detected”*; bản này tách mỗi màn ra 1 trang để test usability trên Maze và deploy Cloudflare Pages.

- **Không** đổi nội dung màn, luồng, dữ liệu demo, không đổi look (QĐ #7/#8): mọi trang nạp đúng `app.css` + `app.js` như `app.html`. Khác biệt duy nhất là `boot.js`.
- **Không** sửa `ux/`, `ui/screens/`, Figma, không sửa `app.html`, không sửa `build-single.py` (bản 1 file giữ nguyên).
- `dist/pages/` nằm trong `dist/` → đã gitignore (`projects/*/ui/wireframe/dist/`), không commit.

## 1. Cấu trúc

```
projects/gsv-mobile-app/ui/wireframe/
  build-pages.py      build ra dist/pages/
  boot.js             runtime chỉ bản nhiều trang (đổi href + state qua query)
  pages-audit.js      đo 1 trang khi ?audit=1
  maze.js             chỗ dán snippet Maze
  audit-pages.py      audit bản nhiều trang (Edge headless)

dist/pages/
  index.html                        chọn vai trò → <role>/S-10.html (không nạp app.js)
  _headers                          Cache-Control + X-Robots-Tag: noindex
  _redirects                        / → /index.html · /<role> → /<role>/S-10.html · /auth/ → /auth/S-00.html
  robots.txt                        Disallow: /
  _manifest.json                    danh sách trang đã build (audit đọc)
  assets/                           daisyui.css app.css picker.css roles.js
                                    demo-data.js app.js boot.js pages-audit.js maze.js
  bac-si/  S-10.html … S-63.html            13 trang
  hotline/ S-10.html … S-63.html            21 trang
  ke-toan/ S-10.html … S-63.html            14 trang
  duoc-sy/ S-10.html … S-63.html + S-21      8 trang
  marketing/ …                              14 trang
  admin/   …                                20 trang
  auth/    S-00.html … S-05.html             6 trang
```

Mẫu 1 trang (`bac-si/S-31.html`):

```html
<body data-role="bac-si" data-screen="S-31">
<header class="pagebar" id="pagebar"></header>
<div id="app"></div>
<script src="../assets/roles.js"></script>
<script src="../assets/demo-data.js"></script>
<script>window.__WF_PAGE = {role:'bac-si', screen:'S-31'};</script>
<script src="../assets/boot.js"></script>
<script src="../assets/pages-audit.js"></script>
<script src="../assets/maze.js"></script>
<script src="../assets/app.js"></script>
```

- Đường dẫn asset **tương đối** (`../assets/…`) → chạy được cả `file://` (review nội bộ) lẫn HTTPS (Cloudflare).
- `<title>` = `<Vai trò> · <mã> · <tên màn>` (vd. `Bác sĩ · S-31 · Ca khám`); trang auth = `Trước phiên · S-01 · Đăng nhập`.
- `_manifest.json` ghi `role`/`code`/`title` từng trang → `audit-pages.py` đối chiếu 2 chiều với đĩa.

## 2. Số trang — đếm lại từ `roles.js` mỗi lần build

`roleAllScreens(id)` = màn của vai trò (tab + tab con + màn ngoài tab) **+** frame link chéo. Build so với bảng `EXPECTED`; lệch là **dừng**, không ra bản sai.

| Vai trò | id | mã sitemap | tab | trang | Mã màn |
|---|---|---:|---:|---:|---|
| Bác sĩ | `bac-si` | 21 | 4 | **13** | `S-10` · `S-23` · `S-30` `S-31` `S-32` `S-33` `S-34` · `S-20` `S-21` · `S-60`–`S-63` |
| Hotline / Lễ tân | `hotline` | 29 | 5 | **21** | `S-10` · `S-20` `S-21` `S-22` · `S-23` `S-24` `S-25` · `S-40`–`S-46` · `S-50` `S-51` `S-52` · `S-60`–`S-63` |
| Kế toán | `ke-toan` | 22 | 4 | **14** | `S-10` · `S-50` `S-51` `S-52` `S-15` · `S-20` `S-21` `S-22` · `S-23` `S-25` · `S-60`–`S-63` |
| Dược sỹ | `duoc-sy` | 7 | 3 | **8** | `S-10` · `S-13` `S-34` · `S-60`–`S-63` · **`S-21`** (frame link chéo, tab `S-21e`) |
| Marketing | `marketing` | 22 | 4 | **14** | `S-10` · `S-40`–`S-46` · `S-20` `S-21` · `S-60`–`S-63` |
| Admin chi nhánh | `admin` | 28 | 4 | **20** | `S-10` · `S-20` `S-21` · `S-23` `S-25` · `S-50` · `S-15` · `S-40`–`S-46` · `S-60`–`S-64` · `S-13` (ngoài tab) |
| **Màn nghiệp vụ** | | | | **90** | 13 + 21 + 14 + 8 + 14 + 20 |
| Auth (dùng chung 6 vai trò) | `auth/` | — | — | **6** | `S-00` `S-01` `S-02` `S-03` `S-04` `S-05` |
| **Tổng trang màn** | | | | **96** | + `index.html` = 97 file HTML |

Ghi chú đếm: `S-21` xuất hiện ở **6 thư mục vai trò** (Bác sĩ, Hotline, Kế toán, Dược sỹ, Marketing, Admin — mỗi thư mục 1 trang) vì `S-21` là **1 frame dùng chung**, khác nhau ở quyền (`can.*`) và tab mặc định. Không nhân bản nội dung màn, chỉ nhân bản **trang** để có URL riêng — đúng luật sitemap “1 mã + 1 frame dùng chung”.

## 3. Build

```bash
# 1 lệnh, không cần cài gì (Python 3 stdlib; có node thì đọc roles.js bằng node, không có thì dùng bộ đọc Python)
python3 projects/gsv-mobile-app/ui/wireframe/build-pages.py

# đổi thư mục ra (mặc định dist/pages)
python3 projects/gsv-mobile-app/ui/wireframe/build-pages.py --out /tmp/gsv-pages

# kèm snippet Maze
python3 projects/gsv-mobile-app/ui/wireframe/build-pages.py --snippet ~/maze-snippet.html
```

Build in ra bảng: `Vai trò · mã · trang` + tổng, số asset, có/không snippet, đường dẫn ra. Build lại sau mỗi lần sửa `app.js` / `roles.js` / `demo-data.js` / `app.css` (dist bị gitignore nên luôn là bản mới).

## 4. Maze snippet

Hai cách, chọn **một**:

| Cách | Làm gì | Khi nào |
|---|---|---|
| A (khuyến nghị) | `build-pages.py --snippet maze-snippet.html` → chèn nguyên văn vào `<head>` **mọi trang**; `dist/assets/maze.js` được ghi rỗng để không khởi tạo Maze 2 lần | build 1 lần là xong 96 trang |
| B | Dán snippet vào `dist/assets/maze.js` (mọi trang nạp file này trước `app.js`) | không muốn build lại — nhớ dán lại sau mỗi lần build |

Lưu ý: **không** bật `X-Frame-Options` / `frame-ancestors` — Maze nhúng site trong iframe. `_headers` vì vậy chỉ đặt `Cache-Control` + `X-Robots-Tag`.

## 5. Runtime: `boot.js` (chỉ bản nhiều trang)

| # | Việc | Cơ chế |
|---|---|---|
| 1 | URL theo từng màn | `history.replaceState(null,'', search + '#S-31')` trước khi `app.js` paint → không tạo history entry, không fire `hashchange`. Trên `file://` (một số bản Chromium chặn `replaceState`) → fallback `location.hash`, `hashchange` do chính nó bắn ra bị bỏ qua vì mã trùng `__WF_PAGE.screen`. |
| 2 | href thật | `MutationObserver` (childList, **không** attribute → không vòng lặp) trên `body`: mỗi lần `app.js` thay `#app` thì đổi `a[href^="#S-"]` → `S-30.html` (cùng vai trò) · `../auth/S-01.html` (auth, kèm `?role=`) · `../<role>/<mã>.html` (link chéo, tìm bằng `roleAllScreens`) · `#S-21b` → `S-21.html?tab=S-21b`. Giữ nguyên `class` / `target` / `data-action`. |
| 3 | State qua query | `data-exam`→`exam` · `data-customer`→`customer` · `data-appt`→`appt` · `data-due`→`due` · `data-care`→`care` · `data-complaint`→`complaint` · `data-date`→`date`; link không khai báo thì **giữ state của trang đang mở** (lấy từ query hiện tại). `tab` chỉ gắn khi đích là `S-21`. |
| 4 | `hashchange` của app.js | app.js tự set `location.hash` (sau **Kê đơn** `#S-34`, **Cho về** `#S-30`, tạo khách `#S-21a`…) → nếu mã **khác** `__WF_PAGE.screen` thì `location.href` sang trang tương ứng (giữ state trên URL), cờ `jumping` + timeout 1.5s để không lặp. |
| 5 | Pagebar | Ẩn **Xem board** (board không dùng được khi đã tách trang), **Đổi vai trò** → `../index.html` — làm trong `app.js` bằng điều kiện `window.__WF_PAGE` (không hardcode đường dẫn trong template). |

Link nội dung còn trỏ bản nhiều file (`index.html` ở `S-64` và modal **Đăng xuất** ở `S-60`) được boot đổi thành `../index.html` — nếu không sẽ chết ở thư mục con.

## 6. Sửa trong `app.js` — 3 chỗ, tất cả đều có guard `window.__WF_PAGE`

| Dòng | Hàm | Sửa gì | Vì sao `app.html` không đổi |
|---|---|---|---|
| 17–24 | `roleFromQuery()` | thêm 1 dòng fallback: không có `?role=` thì lấy `window.__WF_PAGE.role` | `app.html` không đặt `__WF_PAGE` → `undefined` → vẫn `return null` như cũ |
| 1909–1923 | `paintPagebar()` | `var paged = !!window.__WF_PAGE;` → **Đổi vai trò** = `../index.html` (paged) / `index.html`; **Xem board** chỉ render khi **không** paged | điều kiện chỉ đúng ở bản pages; `app.html` render y hệt trước |
| 2480–2517 | `pageParam()` + `restoreState()` (mới) + gọi `restoreState()` sau `applyRole()` | đọc `?exam=` (khớp `D.exams[].ma_kham`) · `?customer=` (`D.customers[].id`) · `?appt=` (`D.appointments[].id`) · `?due=` (`D.dues[].id`) · `?care=` · `?complaint=` (chuỗi) · `?date=` (chỉ `dd/mm`) · `?tab=` (chỉ `S-21a…S-21h`) rồi gán lại state trước `paint()` | `restoreState()` `return` ngay ở dòng đầu khi không có `__WF_PAGE` |

Không sửa: router, `resolve()`, `navStack`, `paint()`, dữ liệu demo, quyền, look.

## 7. Audit

```bash
python3 projects/gsv-mobile-app/ui/wireframe/audit-pages.py             # đủ 96 trang + 2 bộ test cũ
python3 projects/gsv-mobile-app/ui/wireframe/audit-pages.py --role admin
python3 projects/gsv-mobile-app/ui/wireframe/audit-pages.py --static    # không mở trình duyệt
python3 projects/gsv-mobile-app/ui/wireframe/audit-pages.py --skip-legacy
```

6 nhóm chấm:

1. **Tồn tại** — `_manifest.json` ↔ đĩa (2 chiều, kể cả file `.html` lạ), đủ `index.html`, 9 asset, `_headers`/`_redirects`/`robots.txt`; mỗi trang: `data-role`, `data-screen`, `window.__WF_PAGE`, thứ tự `boot.js` trước `app.js`, `<title>` chứa nhãn vai trò, mọi `../assets/…` có thật.
2. **DOM** (Edge headless, `?audit=1`) — 0 lỗi runtime · đúng **1** `.screen:not([hidden])` và `id == data-screen` · render đủ số màn của vai trò · dock đúng số tab của vai trò + **đúng 1** `dock-active` (0 cho màn ngoài tab và cho auth) · dải tab con đúng 1 tab chọn · **0** inline style · **0** mã màu trong inline style · **0** chữ placeholder (`Label`/`Text`/`Lorem`…) · CSS đã nạp (đọc được `--color-base-100`).
3. **Link chết** — mọi `a[href]` sau khi boot đổi href phải resolve tới file **có trên đĩa** (không ra ngoài `dist/pages`); **0** link còn dạng `a[href^="#S-"]`.
4. **State** (đọc chữ trong DOM, không đoán) — `bac-si/S-31.html?exam=PK-2711-013` phải hiện ca của **Lê Quốc Bảo** và **không** hiện khách mặc định (Nguyễn Thị Hồng) · `admin/S-21.html?tab=S-21f&customer=c4` phải mở tab **Thanh toán** và đúng khách **Vũ Đình Nam**. (Giá trị lấy từ `demo-data.js`: `exams[1].ma_kham`, `customers[3].id` — không có mã `K002` trong dữ liệu.)
5. **Test cũ** — `_selftest.html` (52 bước) + `_navtest.html` (568 bước) chạy trên **`app.html`**, không phải bản pages; PASS nghĩa là 3 chỗ sửa ở §6 không làm hỏng bản 1 trang. `_authtest.html` chạy thêm (auth shell) nhưng chỉ **cảnh báo**, không tính vào kết luận — nó dùng iframe nên phụ thuộc `--allow-file-access-from-files`.
6. **Bảng tổng hợp** — `trang · lỗi console · link chết · state · KẾT LUẬN`.

### Đã đối chiếu tay trong phiên tạo file (thay cho audit — không có shell)

| Việc | Cách kiểm | Kết quả |
|---|---|---|
| Số trang mỗi vai trò | tính lại `roleAllScreens()` bằng tay từ `roles.js` (tab → tab con → màn ngoài tab → frame link chéo) | 13 · 21 · 14 · 7+1 · 14 · 20 = **90** + 6 auth = **96** — khớp `EXPECTED` |
| Chuỗi thay trong `index.html` | so từng chuỗi của `PICKER_REPLACEMENTS` với file, kể cả thụt lề 8 space của khối 2 nút | 6/6 khớp; sau thay không còn `app.html` |
| `screen_titles()` | đối chiếu dạng khai báo `SCREENS['S-xx'] = {` + `title:` của 35 màn | khớp regex |
| `_authtest / _selftest / _navtest` | đọc dòng tổng kết trong file test | `ALL PASS / N bước` (khớp regex mới) |
| `authShell()` | màn auth render `.screen.screen--auth` + `data-dock="none"`, **không** dock | audit auth: dock 0 item, 0 active — đúng ngưỡng |
| `dock()` | luôn render đủ `ROLE.tabs`, màn ngoài tab không có `dock-active` | admin `S-13` (`data-dock="none"`) → 0 active — đúng ngưỡng |
| `app.js` không có `style="` | grep | 0 → `inline.count` sẽ = 0 |
| `?exam=PK-2711-013` | đối chiếu `demo-data.js` | `exams[1]` → khách `c2` **Lê Quốc Bảo** ✓ |
| `?customer=c4` | đối chiếu `demo-data.js` | `c4` = **Vũ Đình Nam** ✓, tab `S-21f` = Thanh toán ✓ |

### Trạng thái lần chạy này

> **Chưa chạy được trong phiên tạo file.** Phiên này chỉ có công cụ đọc/ghi file (không có shell, không chạy được `python3`, không mở được Edge headless), nên **không có số liệu audit thật**. Các con số ở §2 là số **đếm từ `roles.js`** (đã đối chiếu tay + script tự assert lúc build), không phải kết quả audit.
>
> Để có bằng chứng: chạy đúng 2 lệnh dưới trên máy có Python 3 + Microsoft Edge rồi dán output vào báo cáo review:
>
> ```bash
> python3 projects/gsv-mobile-app/ui/wireframe/build-pages.py
> python3 projects/gsv-mobile-app/ui/wireframe/audit-pages.py
> ```
>
> Điều kiện PASS (ngưỡng đã cố định trong script, **không** hạ để hợp thức hoá lỗi): 96 trang · 0 lỗi console · 0 link chết · `hashLinks = 0` mỗi trang · `inline = {count:0, hexCount:0}` mỗi trang · `placeholders = []` mỗi trang · dock đúng số tab + đúng 1 active · `state 2/2` · `_selftest` 52 bước ALL PASS · `_navtest` 568 bước ALL PASS. `_authtest` chỉ cần chạy (kết quả là cảnh báo, không chặn PASS).

## 8. Deploy Cloudflare Pages

```bash
# build lại trước mỗi lần deploy (dist/ bị gitignore)
python3 projects/gsv-mobile-app/ui/wireframe/build-pages.py
npx wrangler pages deploy projects/gsv-mobile-app/ui/wireframe/dist/pages --project-name gsv-wireframe --commit-dirty=true
```

- **Đang chạy: https://gsv-wireframe.pages.dev** — project `gsv-wireframe` (Pages, direct upload), tài khoản Cloudflare `linhlt.toshiba@gmail.com`.
- Lần đầu tạo project trên wrangler ≥ 4.168 phải dùng `wrangler pages project create gsv-wireframe --production-branch main --force` (không có `--force` wrangler chuyển sang Workers và báo lỗi "Could not detect a directory containing static files"). Các lần deploy sau **không** dùng `--force`.
- URL màn: `/bac-si/S-31` (Cloudflare tự 308 từ `S-31.html` sang không đuôi). Link nội bộ trong trang vẫn là `S-30.html` → thêm 1 hop 308, không lỗi.

- `_headers`: `/assets/*` cache 1h · `/*.html` `no-cache` · `/*` `X-Robots-Tag: noindex` (bản test nội bộ, không lên Google).
- `_redirects`: `/` → `/index.html` (200) · `/<role>` → `/<role>/S-10.html` (200, liệt kê đủ 6 vai trò) · `/auth/` → `/auth/S-00.html`. Cloudflare Pages tự phục vụ `/bac-si/S-10` cho file `S-10.html` nên không cần luật cho từng màn. Không dùng placeholder `/:role/` vì nó cũng khớp `/auth/` và `/assets/`.
- Không commit `dist/` (đã gitignore) — luôn deploy từ bản build mới.

## 9. Analytics — Microsoft Clarity

- Project Clarity: **Test wf GSV** · id `zkj24bjb92` · site `https://gsv-wireframe.pages.dev`.
- Snippet nằm ở `clarity-snippet.html`; `build-pages.py` tự chèn nếu không truyền `--snippet`.
- Kiểm tra: mở site, DevTools → Network phải có `https://www.clarity.ms/tag/zkj24bjb92`.
- Maze đã gỡ khỏi bản deploy (chỉ còn Clarity).

## 9. Giới hạn đã biết

- **Board không có** ở bản pages (mỗi màn 1 URL) — vẫn dùng `app.html?role=<id>&board=1` hoặc bản 1 file để review cả bộ.
- **Đổi tab trong `S-21`** = tải lại trang (`S-21.html?tab=S-21b`) — đúng ý đồ “1 URL = 1 trạng thái”, nhưng nặng hơn đổi tab trong SPA.
- **Nút Quay lại** trên app bar là **href thật** (do boot đổi), không dùng `navStack` như `app.html`: bấm back về đúng màn trước, nhưng lịch sử phiên không sống qua lần tải trang nên màn đích không hiện thêm nút back. Hành vi “back xong không mọc lại nút back” vẫn giữ.
- **State không đi theo** các lọc chỉ tồn tại trong màn (`chip` trạng thái khám, `inv-filter`…) và `examStarted` (đã bắt đầu khám) — đây là state UI trong phiên, không phải lựa chọn đối tượng. Muốn giữ thì mở rộng `QKEYS` + `restoreState` (không làm ở lô này vì đổi hành vi).
- `S-31` mở từ danh sách lịch hẹn `S-23` vẫn hiện **ca khám mặc định** (`D.exams[0]`): `app.js` đặt `currentAppt` từ `data-appt` nhưng `S-31` đọc `currentExam` — lỗi có sẵn của bản `app.html`, **không sửa ở lô này** (đổi luồng/dữ liệu). Vì vậy audit state dùng `?exam=` (đúng biến màn đọc).
