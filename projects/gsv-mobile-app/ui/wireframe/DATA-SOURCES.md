# Nguồn dữ liệu demo — Wireframe 6 vai trò (Staff App)

> Mục đích: mọi giá trị trong `demo-data.js` phải truy vết được. Ba mức:
> **① Web thật** (enum/nhãn lấy từ `research/web-system/`, kèm số dòng) · **② `[demo]`** (web không có danh mục → giá trị do mình đặt, đã gắn tiền tố `[demo]` trong data, khi hiển thị bỏ tiền tố) · **③ Chưa xác định** (web có cột nhưng không có dòng → **không hiển thị**, ghi mã câu hỏi).
>
> Nguyên tắc: **không thêm giá trị enum nào ngoài web**. Thiếu thì để trống hoặc ghi "chưa xác định", không suy diễn.

## 1. Enum dùng trong app

| Trường | Giá trị dùng | Nguồn |
|---|---|---|
| `Trạng thái khám` | `Chưa thực hiện` · `Đã thực hiện` · `Hủy bỏ` | `research/web-system/enums.md:13` · `forms.md:70` |
| `Mục khám` | 6 giá trị: `Khám da liễu` · `Khám thẩm mỹ` · `Tái khám (Không thu tiền)` · `Khám online` · `Khám làm tiếp liệu trình` · `Khám lại sau 7 ngày` | `enums.md:14` · `forms.md:68` |
| `Loại lịch hẹn` | `Tư vấn` · `Điều trị` | `enums.md:10` · `forms.md:40` |
| `Thời lượng` lịch hẹn | `15` · `30` · `60` · `90` · `120 phút` | `options.json` → `appointment.dropdowns["Chọn thời lượng"]` |
| `Chi nhánh` | `Phòng khám da liễu ABC` · `Nhà Thuốc ABC` | `forms.md:19` |
| `Giới tính` | `Nam` · `Nữ` | `forms.md:18` |
| Bác sĩ / KTV / Tele | `Trần Văn Anh` · `Vũ Thanh Bình` · `Vũ Văn Hải` · `Đỗ Thị Huệ` | `enums.md:30-32` · `forms.md:49-51` |
| `Dịch vụ` (dịch vụ quan tâm) | chỉ `Chăm sóc da` · `Làm đẹp` | `forms.md:53`; `enums.md:35` cảnh báo các giá trị khác trong dropdown là **lỗi component**, không copy |
| `Loại khiếu nại` | `Dịch vụ` · `Nhân viên` · `Thuốc` · `Khác` | `enums.md:15` · `forms.md:111` |
| `Trạng thái khiếu nại` | `Chưa xử lý` · `Đang xử lý` · `Đã xử lý` | `enums.md:16` |
| `Trạng thái phiếu thu` | `Tạo mới` · `Hoàn thành` · `Nộp thiếu` | `enums.md:17` |
| `Loại chăm sóc` | `Chăm sóc` · `Điều trị` | `enums.md:18` |
| Khoảng chăm sóc | `1 ngày` · `7 ngày` · `1 tháng` | `screen-inventory.md` §9–§10 (dropdown lọc) |
| `Trạng thái tồn kho` | `Hết hàng` · `Sắp hết hàng` | `enums.md` §tồn kho · `screen-inventory.md` §8 |
| `Đơn vị` (hàng) | chỉ `Gói` · `Hộp` là giá trị thật | `enums.md` §đơn vị; `Tuýp` / `Lọ` là `[demo]` |
| `Nhóm hàng` | `Thuốc` · `Mỹ phẩm` | `screen-inventory.md` §8 |

## 2. Màn hình ↔ nguồn

| Màn | Nội dung | Nguồn |
|---|---|---|
| `S-10` Trang chủ | 4 KPI: `Chưa thực hiện` / `Lịch hẹn` / `Đã thực hiện` / `Đơn đã kê` | KPI tự chọn từ dữ liệu có thật (trạng thái khám + lịch hẹn + đơn thuốc); web không có màn dashboard mobile tương ứng → QĐ-3 |
| `S-23` Lịch khám | dải ngày + dòng lịch hẹn: giờ, `Loại`, `Dịch vụ`, `Thời lượng`, `Ghi chú` | `screen-inventory.md:40` (cột lịch hẹn) · `forms.md:40-54` (form lịch hẹn) |
| `S-30` Danh sách khám | filter theo `Trạng thái khám`; dòng: bệnh nhân, `Mục khám`, `STT`, `Đã TT`, giờ | `screen-inventory.md:54` (15 cột, M-S6 giữ `Trạng thái`/`Bệnh nhân`/`Loại khám`/`Đã TT`) |
| `S-31` Ca khám | `Mã khám bệnh`, `Mục khám`, `Trạng thái khám`, `Ngày khám`, `Tổng tiền`, `Đã TT`, `Mẫu khám`, `Ghi chú trước khám`, `Chẩn đoán`, `Kết luận` · 4 việc sau khám: `Cho về` · `Kê đơn` · `Kê dịch vụ` `[?]` · `Hẹn tái khám` `[?]` | `forms.md:66-76` (form ca khám) · `screen-inventory.md:54` (cột `Chẩn đoán`, `Kết luận`) · `forms.md:88-96` (kê đơn) · `gap-vs-ba.md:90,158` (thiếu chỉ định dịch vụ, chưa mở màn ca khám) |
| `S-32` Kê đơn | `Chẩn đoán`, dòng thuốc (tên, số lượng, liều, cách dùng), `Lời dặn bác sĩ` | `forms.md:88-96` |
| `S-33` Bệnh án | tra cứu theo mã/tên/SĐT/**chẩn đoán** · lọc theo `Chẩn đoán` · dòng: mã khám, ngày, `Mục khám`, `Chẩn đoán`, trạng thái · nút `PDF` `[?]` | `screen-inventory.md:54` · brief §6.2 (tra theo chẩn đoán + tải PDF = Một phần) · PDF: chưa có nguồn file + log lượt tải → **Q-106** |
| `S-34` Đơn đã kê | mã đơn, ngày, khách, số thuốc, `Chẩn đoán & Lời dặn` | `screen-inventory.md:66` |
| `S-00` Splash / kiểm tra phiên | phiên lưu trên thiết bị, lần đăng nhập gần nhất, 2 nhánh Khoá phiên / Đăng nhập | Không có màn web — đặc thù mobile (brief §6.2 tự khoá phiên); thời gian tự khoá **Q-107** |
| `S-01` Đăng nhập | tên đăng nhập (lấy `staffByRole.<role>.username`), mật khẩu, link Quên mật khẩu, Face ID | `api /account/login` (modules.md §2) — mobile **bỏ reCAPTCHA**; số lần sai chưa có quy định → `[?]` |
| `S-02` Chọn chi nhánh | 2 chi nhánh (`forms.md:19`), nút `Đăng xuất`/`Xác nhận`, lỗi `Vui lòng chọn chi nhánh` | `modules.md` §2 (modal chặn Khởi tạo – Chọn chi nhánh) + `forms.md` §8 lỗi confirm |
| `S-03` Quên mật khẩu | ô tên đăng nhập/SĐT; kênh gửi ghi `[?] Q-01` | Web chỉ có `Đổi mật khẩu`; luồng quên **chưa khảo sát** (`Q-01`) |
| `S-04` Khoá phiên | khách đang đăng nhập, chi nhánh, giờ khoá, mở bằng Face ID / mật khẩu | brief §6.2; ngưỡng tự khoá **Q-107** |
| `S-05` Cài đặt bảo mật | công tắc Face ID, thời gian tự khoá `[?]`, thiết bị tin cậy `[?]`, thu hồi phiên | brief §6.2; danh sách thiết bị + ngưỡng chưa có nguồn → `[?]` |
| `S-20` Khách hàng | tìm theo tên/SĐT; dòng 2 dòng chữ | `screen-inventory.md:26` (nhận xét: mobile chỉ nên hiện tên + SĐT ở dòng danh sách) |
| `S-21a` Thông tin | `Họ tên`, `Mã khách`, `Ngày sinh`, `Giới tính`, `Điện thoại`, `Địa chỉ`, `Chi nhánh`, `Hạng`, `Nguồn KH`, `Người chăm sóc`, `Ngày tạo` | `forms.md:14-23` · `screen-inventory.md:26` (19 cột) |
| `S-21b` Lịch hẹn | ngày, giờ, `Loại`, `Dịch vụ`, `Thời lượng`, ghi chú | `forms.md:40-54` |
| `S-21c` Dịch vụ | tên gói, tổng số buổi, đã dùng, còn lại, hiệu lực | BA để "Một phần"; web chỉ có đơn vị `Gói`, **không có danh mục gói** → tên gói là `[demo]`. Chưa có chi tiết từng buổi (Q-78) → ghi chú trong màn, không dựng danh sách |
| `S-21d` Khám bệnh | ngày, `Mục khám`, `Chẩn đoán`, **`Bác sĩ`**, `Trạng thái khám` | `screen-inventory.md:54` · `screens.json` `/examination` tableHeaders[5] `Bác sĩ` |
| `S-21e` Đơn thuốc | mã đơn, ngày, số thuốc, `Chẩn đoán` | `screen-inventory.md:66` |
| `S-21f` Thanh toán | mã phiếu, tổng, đã thu, còn lại, `Trạng thái` | `enums.md:17` · `screen-inventory.md:98` (cột `Phải thu`/`Đã thu`/`Còn lại`) |
| `S-21g` Tiền sử | dị ứng, bệnh nền | `gap-vs-ba.md` §IA #5 — web **chưa có** trường tiền sử chi tiết |
| `S-21h` CSKH | việc chăm sóc (`Loại`, ngày, người xử lý, ghi chú) + khiếu nại | `enums.md:15,18` · `screen-inventory.md:118,147` |
| `S-60 → S-63` Tài khoản | nhân viên: mã, tên, vai trò, chi nhánh, tên đăng nhập | `screen-inventory.md:158` (vai trò & phân quyền) |

### 2b. Màn chỉ có ở các vai trò khác

| Màn | Nội dung | Nguồn |
|---|---|---|
| `S-13` Cảnh báo tồn kho (Dược sỹ, Admin — ngoài tab) | tên hàng, mã, đơn vị, nhóm, `Trạng thái` (`Hết hàng` / `Sắp hết hàng`) | `screen-inventory.md` §8 (dashboard `/home` + `/inv-out-of-stock`); **số tồn thực tế chưa khảo sát** (XĐ-25) → không hiển thị |
| `S-15` Doanh thu tạm tính (Kế toán, Admin) | khối "Chờ dữ liệu" + mã câu hỏi | Chưa có nguồn `/report/fin` (Q-21) → **không hiện số** |
| `S-22` Tạo khách (Hotline, Kế toán) | `Họ tên`, `Điện thoại`, `Giới tính`, `Ngày sinh`, `Tỉnh/Thành`, `Địa chỉ`, `Chi nhánh`, `Nguồn KH`, `Người chăm sóc`, `Ghi chú` | `forms.md` §form khách hàng · `screen-inventory.md:26` |
| `S-24` Đặt lịch (Hotline) | chọn `Dịch vụ` · `Loại` · `Thời lượng` · ngày · giờ · bác sĩ/KTV | `forms.md:40-54`; quy trình duyệt lịch **chưa có trên web** → không thêm bước duyệt |
| `S-25` Chi tiết lịch hẹn (Hotline, Kế toán, Admin) | ngày, giờ, `Loại`, `Dịch vụ`, `Thời lượng`, bác sĩ, ghi chú, khách · `Sửa lịch` nạp đúng các field này vào wizard `S-24` (bước 3) | `forms.md:40-54` · `screen-inventory.md:40`; quyền sửa giờ theo vai trò chưa chốt → **Q-104** |
| `S-40` Worklist CSKH (Hotline, Marketing, Admin) | 5 loại việc trong 1 danh sách: `Nhắc hẹn` · `Chăm sóc sau điều trị` · `Khách hẹn không đến` · `Sinh nhật` · `Khiếu nại`; nhóm **Quá hạn / Hôm nay** suy từ `due` | `modules.md` §M-S5 (gộp 5 danh sách rời) · cột mẫu `/customer-care/reminder` (`screen-inventory.md` §9, 18 cột) |
| `S-41` Chi tiết việc chăm sóc | khách, `Loại việc`, `Hạn xử lý`, `Người xử lý`, nội dung; ô ghi kết quả **tự do** | Danh mục "kết quả chăm sóc" chưa có trên web → không đặt enum |
| `S-42` Khiếu nại (danh sách) | `Loại`, `Trạng thái`, khách, nội dung | `enums.md:15-16` · `screen-inventory.md` §13 |
| `S-43` Chi tiết khiếu nại | `Nội dung khiếu nại`, `Nội dung xử lý`, `Ngày xử lý`, `Người xử lý` | `screen-inventory.md` §13 (11 cột) |
| `S-44` Chăm sóc sau điều trị | khách, `Loại` (`Chăm sóc`/`Điều trị`), `Ngày điều trị`, `Dịch vụ`, ghi chú | `/care` (`screen-inventory.md` §10) |
| `S-45` Sinh nhật khách hàng | khách, ngày sinh, tuổi, SĐT | `screen-inventory.md` §12 (danh sách sinh nhật) |
| `S-46` Khách hẹn không đến | khách, ngày, giờ, `Loại`, `Dịch vụ`, người xử lý, ghi chú | `/customer-care/missed-appointment` (`screen-inventory.md` §11); nguồn dữ liệu "không đến" còn `[?]` Q-49 |
| `S-50` Cần thu (Hotline, Kế toán, Admin) | `Tên hàng` · `ĐVT` · `SL` · `Đơn giá` · **`NV Tư vấn`** · `NV Hỗ trợ` · `Phải thu` · `Đã thu` · `Còn lại` theo dòng + tổng 3 KPI | `screens.json` `/fin-pending` (19 cột) · `screen-inventory.md` §phiếu thu (`due_amount` / `paid_amount` / `remaining_amount`) |
| `S-51` Thu nhanh | `Số tiền thu lần này` (mặc định = còn lại) | Form phiếu thu + danh mục `Hình thức thu` **chưa khảo sát** (Q-14) → ghi "Chưa khảo sát (Q-14)", không đặt giá trị mặc định |
| `S-52` Biên nhận điện tử | mã phiếu, khách, số tiền, thời điểm, trạng thái | `enums.md:17` (chỉ `Hoàn thành` sau khi thu) |

## 3. Giá trị `[demo]` (web không có danh mục)

| Trường | Vì sao | Xử lý |
|---|---|---|
| `Hạng` khách | Web có cột `Hạng`, dữ liệu trống, không có danh mục | `[demo]` Kim cương / Vàng / Bạc / Mới — hiển thị bỏ tiền tố, ghi chú ở board |
| `Nguồn KH` | Web có cột `Nguồn KH`, không có danh mục | `[demo]` Khách tự đến / Hotline / Giới thiệu |
| Tên gói / liệu trình | BA để "Một phần", web không có danh mục gói | `[demo]` Liệu trình trị nám 6 buổi… |
| Tên thuốc trong đơn | Web có kho thuốc nhưng **không khảo sát** (ngoài phạm vi) | `[demo]` Tretinoin 0.025% · Hydroquinone 4% · Azelaic acid 20% · Clindamycin 1% · Minoxidil 5% · Vitamin C 15% · Kem chống nắng SPF50+ |
| Phác đồ / chẩn đoán chi tiết | Q-51: 5 nhóm nội dung khám chưa có trường | `[demo]` câu chẩn đoán theo từng khách (nám, mụn, nếp nhăn, sụt tóc, sẹo rỗ) |
| Tên khách, SĐT, địa chỉ | Không dùng dữ liệu thật | Dữ liệu giả |
| Tên hàng tồn kho (`S-13`) | Ngoài phạm vi khảo sát kho thuốc | `[demo]` 14 dòng, đơn vị `Tuýp`/`Lọ` là bịa (web chỉ có `Gói`/`Hộp`) |
| Nhân viên của Kế toán · Dược sỹ · Marketing · Admin | Web chỉ có 4 tên thật (bác sĩ/KTV/tele) | `[demo]` Nguyễn Thu Trang · Lê Hoàng Yến · Phan Minh Khoa · Vũ Quốc Bảo. Bác sĩ · Hotline dùng tên thật trên web |
| Nội dung việc CSKH (`S-40`, `S-41`) | 5 danh sách web có cột nhưng nội dung mẫu không đủ | `[demo]` câu việc theo từng khách; loại việc thì lấy đúng 5 danh mục web |
| Nội dung khiếu nại / xử lý (`S-42`, `S-43`) | Dữ liệu thật là PII | `[demo]` 3 khiếu nại, giữ đúng `Loại` + `Trạng thái` thật |

## 4. Chỗ **không** hiển thị vì web chưa xác định

| Nội dung | Lý do | Mã |
|---|---|---|
| Badge trạng thái **lịch hẹn** | Web có cột `Trạng thái` nhưng 0 dòng → chưa biết bộ giá trị | Q-04 (`gap-vs-ba.md:65,164`) |
| Badge trạng thái **việc chăm sóc** | Web có cột nhưng 0 dòng | `gap-vs-ba.md` §CSKH |
| 5 nhóm nội dung khám, ICD-10, chỉ định cận lâm sàng, ảnh | Chưa có trường | Q-51 |
| Chỉ định dịch vụ trong ca khám (`S-31` → `Kê dịch vụ`) | Không có trên form ca khám đã khảo sát; `gap-vs-ba.md:90` xếp "Thiếu" | Q-51 · Q-99 |
| `Ngày tái khám` / `Số ngày tái khám` | Không có trường trên ca khám; web chỉ có `Mục khám = Tái khám (Không thu tiền)` | Q-100 |
| Hành động "Cho về" như một nghiệp vụ riêng | `Trạng thái khám` chỉ 3 giá trị, không có "Cho về" | Q-98 |
| Trạng thái "Đang khám" | Hệ thống chỉ có 3 trạng thái khám → không có bước trung gian | `enums.md:13` |
| `Mẫu khám` | Dropdown web **trống** khi khảo sát | `forms.md:69` |
| `Nguồn lịch hẹn`, `Chọn kho` | Dropdown trống | `forms.md:52,89` |
| Số tồn thực tế (`S-13`) | Chỉ có trạng thái `Hết hàng`/`Sắp hết hàng`, chưa khảo sát cột số lượng | XĐ-25 |
| Doanh thu / hoa hồng (`S-15`, `S-64`) | Chưa có thực thể dữ liệu | Q-21 · Q-97 · XĐ-32 |
| `Hình thức thu` + form phiếu thu (`S-51`) | Danh mục và form chưa khảo sát | Q-14 |
| Mẫu biên nhận (`S-52`) | Chưa có mẫu in/điện tử trên web | `[?]` — chỉ dựng phần đã biết |

## 5. Luồng đã đối chiếu với web

| Luồng trên wireframe | Có thật trên web? | Ghi chú |
|---|---|---|
| Xem lịch hẹn theo ngày → mở ca khám | ✔ (`/appointment` → `/examination`) | Lịch hẹn và ca khám là **2 thực thể riêng**; web không tự sinh ca khám từ lịch hẹn |
| Danh sách khám lọc theo `Trạng thái khám` | ✔ (`/examination` filter) | |
| Tạo/đổi `Trạng thái khám` | ✔ (form ca khám) | Mobile: `Bắt đầu khám` → nhập chẩn đoán/kết luận → `Kết thúc khám` mở 4 việc; **`Cho về` = đặt `Đã thực hiện`** (chờ BA xác nhận — Q-98) |
| Chỉ định dịch vụ / cận lâm sàng trong ca khám | ✕ (không có trên form đã khảo sát) | `gap-vs-ba.md:90` xếp "Thiếu"; chỉ dựng khối "chờ dữ liệu" + badge `Chờ BA`, không bịa field (Q-51 · Q-99) |
| Hẹn tái khám từ ca khám | ✕ (web chỉ có `Mục khám = Tái khám (Không thu tiền)`) | Dựng nút mở `S-24` với khách đã chọn; trường ngày tái khám chưa có (Q-100) |
| Kê đơn sau khám | ✔ (`/prescription`) | Web có nút `Thêm mới và đi tới khám bệnh`; đơn gắn `Mã khách hàng` + `Chẩn đoán` |
| Tra hồ sơ khách, xem 8 nhóm dữ liệu | ✔ (`/customer` + các màn liên quan) | Mobile gộp thành tab trong hồ sơ |
| Khiếu nại: xem loại + trạng thái | ✔ (`/complain`) | Marketing/Hotline ghi nội dung xử lý; Admin chỉ đọc; Bác sĩ chỉ xem |
| Thu tiền trên mobile | ✔ một phần (`/receipt` tồn tại) | Hotline · Kế toán · Admin có `S-50`→`S-51`→`S-52` (rút gọn: 1 khoản, 1 số tiền). Chứng từ chi tiết + đồng bộ hoá đơn điện tử vẫn ở Desktop (AGENTS §2, §4) |
| Đặt / đổi lịch hẹn | ✔ (`/appointment`) | Hotline có `S-24` Đặt lịch · `S-25` Chi tiết; **không thêm bước duyệt lịch** vì web chưa có. Bác sĩ không có quyền → không dựng nút `+` |
| Cảnh báo tồn kho | ✔ (`/home`, `/inv-out-of-stock`) | Chỉ đọc, chỉ trạng thái — số tồn chưa khảo sát (XĐ-25) |

## 6. Cách kiểm lại

```bash
cd projects/gsv-mobile-app/ui/wireframe
grep -o "\[demo\]" demo-data.js | wc -l     # số giá trị bịa có nhãn (62)
python3 audit-wireframe.py                  # audit cấu trúc + a11y cho cả 6 vai trò + 6 màn auth
python3 audit-wireframe.py --role admin     # chạy lẻ 1 vai trò
# _selftest.html 52 bước · _navtest.html 568 bước · _authtest.html 33 bước (mở bằng Edge/Chrome)
python3 screenshot.py                       # chụp lại ảnh review vào preview/
```

Kiểm khai báo vai trò khớp sitemap (số tab · số màn · mã):

```bash
node -e "global.window={};require('./roles.js');for(const id of window.ROLE_ORDER){const r=window.ROLES[id];console.log(id,r.count.tabs,r.tabs.length,window.roleScreens(id).length===r.count.screens)}"
```
