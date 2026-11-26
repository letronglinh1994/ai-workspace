# Vai trò UI → Text style — GSV Mobile App

> **Mục đích:** bảng tra duy nhất để chọn text style khi dựng UI/wireframe/board cho GSV Mobile App. Chọn theo **ngữ cảnh UI trước**, rồi lấy **con số** từ `ds-typography`. Chấm dứt việc chọn style theo cảm tính (board mẫu `10167:301` đang dùng `Table/table-cell` ×26 + `caption` ×4 cho 30/33 text = 91% đi sai vai trò).
> **File Figma:** `MoRZoglm5QBEAMhABK607c` · **DS:** `my-design-system` (DS của file thắng skill — `design-router` §Luật phạm vi).
> **Đo lại bằng API ngày 26/11/2026** (`figma.getLocalTextStylesAsync`): **52 text style / 16 nhóm**. Đối chiếu công thức `lhFor()` của `ds-typography` → **52/52 khớp line-height, 0 lệch**; tracking: chỉ `Title/display-lg` và `Title/display-xl` = −2, còn lại 0.
> **Phạm vi file này:** chỉ markdown. Không sửa text style, không sửa layer nào trong file Figma.

---

## 0. Luật thứ tự (bắt buộc, không được đảo)

1. **Ngữ cảnh → vai trò → nhóm style.**
   Khối này là gì trong app: tiêu đề màn · tiêu đề card · tên dòng danh sách · meta · nhãn field · nhãn nút · nhãn tab · chip trạng thái · ô bảng · số liệu chart · chữ viết tắt avatar? Tra bảng §1 (hoặc §2 nếu là board tài liệu) → ra **nhóm** (`Title/*`, `Body/*`, `Button/*`, `Form/*`, `Table/*`, `Tab/*`, `Chart/*`, `Avatar/*`, `Tag/*`).
2. **Số lấy từ `ds-typography`, không tự chọn.**
   Vai trò đã có style khớp trong file → dùng nguyên (nguồn chân lý là style, không phải trang doc). Nếu vai trò cần một bậc mà file không có → chọn bậc **gần nhất trên thang 4px** (10/12/14/16/18/20/22/24/28/36/48/64), lấy line-height theo `lhFor()`, và ghi log đúng một dòng:
   `snap: <vai trò> 15 → 16 (Title/title-sm)`.
3. **Handoff chỉ khi thiếu family/weight/mode, hoặc lệch ngoài ±1 step.**
   Ví dụ cần Semi Bold mà nhóm chỉ có Regular/Medium → Handoff, không tự dựng style mới. Mọi Handoff ghi ở §6.

**Cấm:** chọn style theo "trông vừa mắt" · set `fontSize`/`lineHeight` tay trên node · dùng style legacy chữ thường · tạo text style mới · dùng style nhóm này cho vai trò của nhóm khác (`Button/*` cho đoạn văn, `Table/*` cho danh sách không phải bảng — DS Typography §Phạm vi: *"Utility styles dành cho ngữ cảnh chức năng riêng. Với đoạn văn và mô tả, luôn dùng body-md hoặc body-sm"*).

---

## 1. Bảng vai trò → style (màn hình app — mobile first)

Kích thước mặc định cho **điện thoại**; tablet chỉ đổi bề rộng khối, **không đổi bậc chữ**.

### Tiêu đề

| Vai trò UI | Nhóm | Style | size/line-height | Ghi chú |
|---|---|---|---|---|
| Hero / onboarding (Splash S-00, Patient home) | Title | `Title/display-sm` | 28/40 | 1 khối duy nhất mỗi màn; chỉ Patient App + auth |
| Hero tablet (chỉ khi ≥ 768px) | Title | `Title/display-md` | 36/52 | Không dùng trên điện thoại — `display-lg`/`display-xl` **cấm** trong app mobile |
| Tiêu đề màn (app bar, 1 dòng) | Title | `Title/title-lg` | 22/32 | ≤ 24 ký tự; DS Layout Mobile dùng đúng bậc này cho "Title" |
| Tiêu đề màn con / bottom sheet / dialog | Title | `Title/title-md` | 18/28 | Sheet chi tiết, dialog xác nhận; không lặp lại trong vùng scroll |
| Tiêu đề card / khối | Title | `Title/title-sm` | 16/24 | Bậc nhỏ nhất của `Title/*`; **không xuống 14** (14 là bậc body — mất phân cấp) |
| Tiêu đề phụ trong card (nhóm field, nhãn section nhỏ) | Body | `Body/body-M 500` | 14/20 | Phân cấp bằng **weight**, không thêm bậc `Title` thứ 4 |

### Nội dung

| Vai trò UI | Nhóm | Style | size/line-height | Ghi chú |
|---|---|---|---|---|
| Tiêu đề dòng danh sách (tên khách, tên ca, tên dịch vụ) | Body | `Body/body-M 500` | 14/20 | Row title luôn là body M 500, **không** dùng `Title/*` trong list |
| Nội dung chính (mô tả, đoạn văn, giá trị field dài) | Body | `Body/body-M 400` | 14/20 | Bậc mặc định của mọi đoạn văn/mô tả |
| Nội dung đọc dài (ghi chú khám, mô tả bệnh án, điều khoản) | Body | `Body/body-L 400` | 16/24 | Vùng đọc > 4 dòng; không dùng cho list row |
| Nội dung đọc dài — nhấn (câu hỏi FAQ, đoạn cần lưu ý) | Body | `Body/body-L 500` | 16/24 | Hiếm; nếu phải nhấn cả đoạn thì dùng weight, không đổi màu chữ |
| Nội dung nhấn (giá trị quan trọng, số tiền inline, tên trong bảng) | Body | `Body/body-M 500` | 14/20 | Nhấn bằng weight; **không** nhấn bằng cách tăng size |
| Meta / phụ đề (giờ hẹn, mã hồ sơ, SĐT, phụ đề row) | Body | `Body/body-S 400` | 12/16 | Màu tertiary; 1 dòng, không xuống dòng |
| Meta nhấn (mã chứng từ, trạng thái bằng chữ) | Body | `Body/body-S 500` | 12/16 | Thay cho việc tô đậm bằng style khác |

### Form

| Vai trò UI | Nhóm | Style | size/line-height | Ghi chú |
|---|---|---|---|---|
| Nhãn field (luôn hiển thị, không dùng placeholder thay label) | Form | `Form/Large 500` | 14/20 | Field mobile = control 40px → nhóm Large (xem §4) |
| Giá trị trong input / placeholder | Form | `Form/Large` | 14/20 | Placeholder cùng style với giá trị, chỉ khác màu |
| Helper / hint dưới field | Body | `Body/body-S 400` | 12/16 | Helper **không** theo ladder Form (DS: helper luôn 12/16 ở mọi cỡ field) |
| Lỗi dưới field | Body | `Body/body-S 400` | 12/16 | Chỉ đổi màu chữ sang token danger của DS; không tăng size, không thêm weight |

### Nút & điều hướng

| Vai trò UI | Nhóm | Style | size/line-height | Ghi chú |
|---|---|---|---|---|
| Nhãn nút chính (CTA, control 48px) | Button | `Button/XLarge` | 16/24 | **1 CTA / màn**; a11y: hành động chính 48×48 |
| Nhãn nút phụ (control 40px) | Button | `Button/Large` | 14/20 | Cùng số với `Medium`, khác chiều cao control — chọn theo control |
| Nhãn nút nhỏ / action trong row (control 32px) | Button | `Button/Medium` | 14/20 | Mobile hạn chế; vùng chạm vẫn phải ≥ 40 |
| Nhãn text-action / nút rất nhỏ (28px) | Button | `Button/Small` | 12/16 | Chip-action, "Xem tất cả" trong header card |
| Nhãn tab (bottom tab, tab trong màn S-21a…h) | Tab | `Tab/Large` | 14/20 | Tab 44/46px; `Tab/Small` (36px) **cấm trên mobile** (dưới ngưỡng chạm) |
| Nhãn segmented control (Hôm nay / Tuần / Tháng) | Button | `Button/Medium` | 14/20 | Segment master dùng `Button/*` (đo 26/11) — không gán `Tab/*` vào Segment |

### Trạng thái, chip, bảng, chart, avatar

| Vai trò UI | Nhóm | Style | size/line-height | Ghi chú |
|---|---|---|---|---|
| Tag / chip trạng thái (lịch hẹn, ca khám, thanh toán) | Tag | `Tag/Default` | 12/16 | **Bắt buộc instance component `Tag`** — không dựng frame + text |
| Header bảng (nhãn cột) | Table | `Table/Header` | 12/16 | Medium; sentence case tiếng Việt, không IN HOA |
| Ô bảng — nội dung | Table | `Table/table-cell` | 12/16 | Đúng bậc mà master `Table/Cell` đang ship — không override instance |
| Ô bảng — nhấn (mã, số tiền, tên khách) | Table | `Table/table-cell-medium` | 12/16 | Medium |
| Ô bảng — caption trong ô (phụ đề dưới tên, đơn vị) | Table | `Table/Caption` | 12/16 | Màu tertiary |
| Ô bảng — tệp đính kèm (ảnh, PDF hồ sơ) | Table | `Table/File` | 14/20 | Bậc 14 duy nhất trong ô bảng — dùng cho tên tệp |
| Chart — giá trị lớn (KPI/chart card) | Chart | `Chart/Center Value` | 20/28 | Bold. Nếu là KPI tile thuần chữ (không có chart) → `Title/title-md` 18/28 |
| Chart — tiêu đề chart | Chart | `Chart/Title` | 14/20 | Semi Bold |
| Chart — nhãn trục | Chart | `Chart/Axis Label` | 12/16 | |
| Chart — legend | Chart | `Chart/Legend` | 12/16 | Kèm chấm màu bằng shape, không bằng ký tự |
| Chart — giá trị trên điểm dữ liệu | Chart | `Chart/Value` | 12/16 | Medium |
| Chart — nhãn giữa donut/progress | Chart | `Chart/Center Label` | 10/14 | Ngoại lệ 10px có sẵn trong DS — chỉ trong donut |
| Chữ viết tắt avatar | Avatar | `Avatar/XL` · `LG` · `MD` · `SM` · `XS` | 24/36 · 18/28 · 16/24 · 14/20 · 10/14 | Chọn theo đường kính avatar: **64→XL · 48→LG · 40→MD · 32→SM · 24→XS** |
| Empty / loading / error — tiêu đề khối | Title | `Title/title-sm` | 16/24 | Empty 3 dòng: tiêu đề / mô tả / action |
| Empty / loading / error — mô tả | Body | `Body/body-M 400` | 14/20 | Không dùng `caption` cho câu mô tả |

> **Không có vai trò nào cần bậc ngoài thang** → hiện **0 snap** cho màn app. Mọi chuyển đổi từ legacy sang style mới là **cùng số** (12/16 hoặc 14/20), chỉ đổi tên + weight → không cần log snap, chỉ cần log đổi style.

---

## 2. Bảng riêng cho board sitemap (tài liệu, không phải UI sản phẩm)

Áp dụng cho board/ma trận/danh sách màn vẽ trên canvas để review. Board là **tài liệu** → dùng nhóm `Title/*` + `Body/*`, **không** dùng `Table/*` cho danh sách màn (đó là lý do `10167:301` lệch 91%).

| Vai trò UI | Nhóm | Style | size/line-height | Ghi chú / layer tương ứng |
|---|---|---|---|---|
| Tiêu đề section (tên board) | Title | `Title/title-lg` | 22/32 | `Heading/Title` — "Sitemap · Staff App theo vai trò" |
| Tiêu đề khối/card trên board (tên bảng, tên nhóm chú giải) | Title | `Title/title-sm` | 16/24 | `Heading/Table Title` — "Ma trận tab theo vai trò" |
| Tên vai trò (headline của card role) | Title | `Title/title-md` | 18/28 | `Text/Role Name` — "Bác sĩ". Đây là headline của card, không phải dòng màn |
| Meta card (số nhóm · số màn · nguồn · "Không có quyền: …") | Body | `Body/body-S 400` | 12/16 | Thay `caption` ×4 — `Heading/Meta`, `Text/Role Meta`, `Text/No Access` |
| Dòng màn `S-xx` (danh sách màn trong card role) | Body | `Body/body-M 400` | 14/20 | Thay `Table/table-cell` ×26. Mã `S-xx` nằm cùng dòng **cùng style**, chỉ khác màu tertiary; chỉ khi mã đứng thành cột riêng mới dùng `Body/body-S 500` |
| Ô bảng ma trận (6 vai trò × 7 tab) | Table | `Table/Header` / `Table/table-cell` / `Tag/Default` | 12/16 | **Bảng thật → dùng `Table/*` là đúng domain.** Trạng thái ô là instance `Tag`, không gõ `✔`/`✕` bằng text |
| Legend (chấm màu + nhãn "có tab / không có quyền") | Body | `Body/body-S 400` | 12/16 | Nhãn chú giải 12/16; chấm màu là shape/instance, không là glyph |

**Quy ước riêng của board:** mỗi card chỉ 2 bậc chữ (`Title` + `Body`) ngoài phần bảng; chữ trong bảng ma trận giữ `Table/*` đúng domain. Không trộn `Table/*` vào danh sách màn.

---

## 3. Legacy bị cấm → style thay thế

6 style chữ thường còn trong file (đo 26/11). **0 text được dùng các style này** trong màn/board mới; chỗ đang dùng phải chuyển theo bảng dưới (sửa ở nơi dùng, hoặc ở master nếu là component — xem §6).

| Legacy | Thông số thực tế | Style thay thế | Ghi chú |
|---|---|---|---|
| `caption` | 12/16 Medium | `Body/body-S 400` 12/16 | Dùng nhiều nhất (board ×4, Layout Mobile ×5). Legacy là **Medium**, thay thế là **Regular** → chữ nhẹ hơn, không to hơn |
| `button` | 14/20 Semi Bold | `Button/Medium` 14/20 | Cùng số; `Button/Large`/`XLarge` nếu control 40/48 |
| `nav-link` | 14/20 Medium | `Body/body-M 500` 14/20 | Mục điều hướng dạng text; bottom tab thì dùng `Tab/Large` |
| `code` | 14/20 Regular | `Body/body-M 400` 14/20 | Mã đơn thuốc, mã hồ sơ dạng monospace-like — DS chưa có style mono, dùng body M |
| `stepper-title` | 12/16 Medium | `Body/body-S 500` 12/16 | **Còn nằm trong master `Step Item`/`Stepper` → phải sửa ở master** (§6 H-03) |
| `stepper-description` | 12/16 Medium | `Body/body-S 400` 12/16 | Description của master ghi "11/14" nhưng thực tế 12/16 — sai mô tả, không sai số |

---

## 4. Hai style 13px lệch grid 4px — `Form/Medium` và `Tab/Medium`

**Kết luận: KHÔNG snap, KHÔNG sửa master.** Đây là ngoại lệ **được `ds-typography` cho phép** (component-relative scale), không phải lỗi.

- `ds-typography` §Component-relative scale: *"Controls are sized by the control, not by the text: a 28/32/40 px field ladder reads as even only if the text steps 12/13/14. 13 exists **only** inside the component family (`Form/*`)"*. Line-height `lhFor(13) = 20` → 13/20 là **đúng công thức** (nhánh `12 < FS ≤ 14 → 20`).
- Đối chiếu master trong file (đo 26/11):
  - `Form Field` — Size=28px → `Form/Small` 12/16 · Size=32px → `Form/Medium` 13/20 · Size=40px → `Form/Large` 14/20. Đủ 3 bậc, đúng ladders.
  - `Tab` — Size=Small h36 → `Tab/Small` 12/16 · Size=Medium h40 → `Tab/Medium` 13/20 · Size=Large h44/46 → `Tab/Large` 14/20. Cùng logic control-relative.
- **Hệ quả cho GSV Mobile App (bắt buộc):**
  - Field trên mobile **chỉ dùng Size=40px** (`Form/Large` + `Form/Large 500`). Size=32/28 dưới ngưỡng chạm 40 → **cấm** ⇒ `Form/Medium`/`Form/Medium 500`/`Form/Small`/`Form/Small 500` **không xuất hiện** trên màn GSV.
  - Tab trên mobile dùng `Tab/Large`; `Tab/Medium` chỉ khi tab bar đúng 40px; `Tab/Small` cấm.
  - **Cấm dùng 13px ngoài component:** nếu cần chữ 13 cho nhãn/card/meta (ngoài field & tab) → đó là lỗi ngữ cảnh, snap theo §0 bước 2: **13 → 12** (`Body/body-S 500`, LH 16) hoặc **13 → 14** (`Body/body-M 500`, LH 20), và ghi log `snap: <vai trò> 13 → 14 (Body/body-M 500)`.
- Nếu tương lai DS muốn bỏ hẳn 13px: phải đổi **master** (`Form Field` 32px và `Tab` 40px) + regenerate 2 style theo `lhFor`, rồi mới bỏ ngoại lệ. Việc đó thuộc `ui-design-system` (§6 H-02/H-05), **không** sửa lẻ trong file này.

---

## 5. Ngưỡng kiểm (dùng khi dựng và khi audit)

| Ngưỡng | Giá trị | Cách đo |
|---|---|---|
| Bậc chữ / khối | **≤ 5** bậc khác nhau trong 1 card/section màn | liệt kê style trong khối, đếm distinct |
| Style legacy | **0** (`caption`, `button`, `nav-link`, `code`, `stepper-*`) | `getLocalTextStylesAsync` + đếm node dùng |
| Text không có style | **0** (`textStyleId` rỗng) | cùng script; lưu ý master `Card/*` + `Badge` hiện 100% chưa gán style (§6 H-01/H-04) |
| Snap có log | **100%** — mỗi chỗ lệch thang có đúng 1 dòng `snap: …` trong spec/báo cáo | grep `snap:` trong `ui/screens/*.md` |
| `fontSize` / `lineHeight` set tay | **0** — mọi text phải có `textStyleId` | so `node.fontSize` với `style.fontSize` |
| Vai trò khớp bảng | **100%** — mỗi text thuộc đúng vai trò §1/§2 | đối chiếu tên layer (`Text/…`, `Heading/…`) với vai trò |
| Nhóm style đúng domain | 100% — `Table/*` chỉ trong bảng, `Button/Form/Tab/Chart` chỉ trong control/chart | spot-check 5 text/khối |

Thứ tự áp dụng khi sửa một màn đang lệch: **(1)** đổi style theo vai trò → **(2)** đếm lại bậc chữ/khối → **(3)** chụp ảnh, kiểm grayscale xem phân cấp còn đọc được → **(4)** mới sửa nhóm kế tiếp.

---

## 6. Handoff

### Cho Design System (`ui-design-system`) — không được sửa lẻ ở instance

| Mã | Vấn đề (đo 26/11/2026) | Đề xuất | Màn/khối dùng |
|---|---|---|---|
| **H-01** | 5 component set Card (`KPI Card`, `Analytics Card`, `Components/Card/Summary`, `Components/Card/KPI`, `Components/Card/Chart`) — **100% text `NO_STYLE`** | Gán style theo §1: card title → `Title/title-sm`; label → `Body/body-S 500`; value → `Chart/Center Value`; description/meta → `Body/body-S 400` | Dashboard S-10, Dashboard quản lý, Patient home, S-21* |
| **H-02** | Trùng nghĩa 4 style bảng: `Table/table-cell` ≡ `Table/Caption` (12/16 Regular), `Table/table-cell-medium` ≡ `Table/Caption Medium` (12/16 Medium); `Table/Body` 14/20 không được `Table/Cell` master dùng | Chốt 1 cặp: `Table/Body` = ô đọc, `Table/table-cell` = ô mật độ cao, `Table/Caption` = phụ đề; deprecate phần còn lại | S-21e Đơn thuốc, S-21f Thanh toán, S-34 |
| **H-03** | Master `Step Item` / `Stepper` / `Step Item Horizontal` còn ship `stepper-title` + `stepper-description` (Medium 12/16, description ghi sai "11/14") | Đổi ở **master** sang `Body/body-S 500` + `Body/body-S 400`, cập nhật description. Chưa sửa thì không thể đạt "0 legacy" | S-32 Kê đơn, S-31 Ca khám |
| **H-04** | `Badge` (2075:5023) text `NO_STYLE` | Gán `Body/body-S 500` 12/16 (badge 20px) hoặc `Avatar/XS` 10/14 nếu badge ≤ 20px | Bottom tab có số đếm, chuông thông báo |
| **H-05** | `Button/XLarge` có `letterSpacing = PERCENT 0` (mọi style khác `PIXELS 0`) | Chuẩn hoá về `PIXELS 0`; thêm description "manual — component ladder" cho `Form/Medium`, `Tab/Medium` (đang trống) | Toàn app |
| **H-06** | Trang doc `Typo · 2628:30773` ghi số cũ: Avatar/SM 13/18 (thật 14/20), Form/Medium 13/18 (thật 13/20), Button/* "Medium" (thật Semi Bold) | Cập nhật bảng "Component Typography" + "Recommended usage" cho khớp style thật, tránh agent đọc doc rồi snap sai | Mọi lần dựng mới |
| **H-07** | `Layout Mobile` (2922:69211) dùng `caption` ×5 cho nhãn bottom nav trong demo | Sửa demo sang `Tab/Large` (hoặc `Body/body-S 500`) — fix at source, không chỉ sửa màn | Trang demo DS |
| **H-08** | 6 legacy style chưa có kế hoạch deprecate | Sau khi H-03 + H-07 xong: đo lại usage, nếu 0 → deprecate/rename, ghi ngày | Toàn file |

### Cho Motion (`ui-motion-designer`)

| Ưu tiên | Điểm cần chuyển động | Ghi chú ràng buộc typography |
|---|---|---|
| Cao | Số liệu chart/KPI đổi giá trị (`Chart/Center Value`, `Chart/Value`) — number roll | Giữ nguyên khung 20/28 và 12/16 để khối không nhảy |
| Trung bình | Skeleton loading cho text line | Skeleton phải đúng chiều cao line-height của bậc đang thay (16/20/24/32/40) — sai chiều cao = layout shift |
| Thấp | Tag trạng thái đổi trạng thái (`Tag/Default`) | Chỉ đổi màu/nền; **không** đổi size/weight khi đổi trạng thái |

---

## 7. Cách dùng nhanh (3 dòng)

1. Đọc vai trò trong §1 (màn app) hoặc §2 (board tài liệu) → lấy tên style.
2. Gán **style**, không set số. Text nào cũng phải có `textStyleId`.
3. Không thấy vai trò trong bảng → **dừng**, ghi Handoff §6, không tự chọn style.
