# Nguồn dữ liệu demo — Wireframe Bác sĩ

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

## 2. Màn hình ↔ nguồn

| Màn | Nội dung | Nguồn |
|---|---|---|
| `S-10` Trang chủ | 4 KPI: `Chưa thực hiện` / `Lịch hẹn` / `Đã thực hiện` / `Đơn đã kê` | KPI tự chọn từ dữ liệu có thật (trạng thái khám + lịch hẹn + đơn thuốc); web không có màn dashboard mobile tương ứng → QĐ-3 |
| `S-23` Lịch khám | dải ngày + dòng lịch hẹn: giờ, `Loại`, `Dịch vụ`, `Thời lượng`, `Ghi chú` | `screen-inventory.md:40` (cột lịch hẹn) · `forms.md:40-54` (form lịch hẹn) |
| `S-30` Danh sách khám | filter theo `Trạng thái khám`; dòng: bệnh nhân, `Mục khám`, `STT`, `Đã TT`, giờ | `screen-inventory.md:54` (15 cột, M-S6 giữ `Trạng thái`/`Bệnh nhân`/`Loại khám`/`Đã TT`) |
| `S-31` Ca khám | `Mã khám bệnh`, `Mục khám`, `Trạng thái khám`, `Ngày khám`, `Tổng tiền`, `Đã TT`, `Mẫu khám`, `Ghi chú trước khám`, `Chẩn đoán`, `Kết luận` | `forms.md:66-76` (form ca khám) · `screen-inventory.md:54` (cột `Chẩn đoán`, `Kết luận`) |
| `S-32` Kê đơn | `Chẩn đoán`, dòng thuốc (tên, số lượng, liều, cách dùng), `Lời dặn bác sĩ` | `forms.md:88-96` |
| `S-33` Bệnh án | tra cứu + dòng: mã khám, ngày, `Mục khám`, `Chẩn đoán`, trạng thái | `screen-inventory.md:54` |
| `S-34` Đơn đã kê | mã đơn, ngày, khách, số thuốc, `Chẩn đoán & Lời dặn` | `screen-inventory.md:66` |
| `S-20` Khách hàng | tìm theo tên/SĐT; dòng 2 dòng chữ | `screen-inventory.md:26` (nhận xét: mobile chỉ nên hiện tên + SĐT ở dòng danh sách) |
| `S-21a` Thông tin | `Họ tên`, `Mã khách`, `Ngày sinh`, `Giới tính`, `Điện thoại`, `Địa chỉ`, `Chi nhánh`, `Hạng`, `Nguồn KH`, `Người chăm sóc`, `Ngày tạo` | `forms.md:14-23` · `screen-inventory.md:26` (19 cột) |
| `S-21b` Lịch hẹn | ngày, giờ, `Loại`, `Dịch vụ`, `Thời lượng`, ghi chú | `forms.md:40-54` |
| `S-21c` Dịch vụ | tên gói, tổng số buổi, đã dùng, còn lại, hiệu lực | BA để "Một phần"; web chỉ có đơn vị `Gói`, **không có danh mục gói** → tên gói là `[demo]` |
| `S-21d` Khám bệnh | ngày, `Mục khám`, `Chẩn đoán`, `Trạng thái khám` | `screen-inventory.md:54` |
| `S-21e` Đơn thuốc | mã đơn, ngày, số thuốc, `Chẩn đoán` | `screen-inventory.md:66` |
| `S-21f` Thanh toán | mã phiếu, tổng, đã thu, còn lại, `Trạng thái` | `enums.md:17` · `screen-inventory.md:98` (cột `Phải thu`/`Đã thu`/`Còn lại`) |
| `S-21g` Tiền sử | dị ứng, bệnh nền | `gap-vs-ba.md` §IA #5 — web **chưa có** trường tiền sử chi tiết |
| `S-21h` CSKH | việc chăm sóc (`Loại`, ngày, người xử lý, ghi chú) + khiếu nại | `enums.md:15,18` · `screen-inventory.md:118,147` |
| `S-60 → S-63` Tài khoản | nhân viên: mã, tên, vai trò, chi nhánh, tên đăng nhập | `screen-inventory.md:158` (vai trò & phân quyền) |

## 3. Giá trị `[demo]` (web không có danh mục)

| Trường | Vì sao | Xử lý |
|---|---|---|
| `Hạng` khách | Web có cột `Hạng`, dữ liệu trống, không có danh mục | `[demo]` Kim cương / Vàng / Bạc / Mới — hiển thị bỏ tiền tố, ghi chú ở board |
| `Nguồn KH` | Web có cột `Nguồn KH`, không có danh mục | `[demo]` Khách tự đến / Hotline / Giới thiệu |
| Tên gói / liệu trình | BA để "Một phần", web không có danh mục gói | `[demo]` Liệu trình trị nám 6 buổi… |
| Tên thuốc trong đơn | Web có kho thuốc nhưng **không khảo sát** (ngoài phạm vi) | `[demo]` Tretinoin 0.025% · Hydroquinone 4% · Azelaic acid 20% · Clindamycin 1% · Minoxidil 5% · Vitamin C 15% · Kem chống nắng SPF50+ |
| Phác đồ / chẩn đoán chi tiết | Q-51: 5 nhóm nội dung khám chưa có trường | `[demo]` câu chẩn đoán theo từng khách (nám, mụn, nếp nhăn, sụt tóc, sẹo rỗ) |
| Tên khách, SĐT, địa chỉ | Không dùng dữ liệu thật | Dữ liệu giả |

## 4. Chỗ **không** hiển thị vì web chưa xác định

| Nội dung | Lý do | Mã |
|---|---|---|
| Badge trạng thái **lịch hẹn** | Web có cột `Trạng thái` nhưng 0 dòng → chưa biết bộ giá trị | Q-04 (`gap-vs-ba.md:65,164`) |
| Badge trạng thái **việc chăm sóc** | Web có cột nhưng 0 dòng | `gap-vs-ba.md` §CSKH |
| 5 nhóm nội dung khám, ICD-10, chỉ định cận lâm sàng, ảnh | Chưa có trường | Q-51 |
| Trạng thái "Đang khám" | Hệ thống chỉ có 3 trạng thái khám → không có bước trung gian | `enums.md:13` |
| `Mẫu khám` | Dropdown web **trống** khi khảo sát | `forms.md:69` |
| `Nguồn lịch hẹn`, `Chọn kho` | Dropdown trống | `forms.md:52,89` |

## 5. Luồng đã đối chiếu với web

| Luồng trên wireframe | Có thật trên web? | Ghi chú |
|---|---|---|
| Xem lịch hẹn theo ngày → mở ca khám | ✔ (`/appointment` → `/examination`) | Lịch hẹn và ca khám là **2 thực thể riêng**; web không tự sinh ca khám từ lịch hẹn |
| Danh sách khám lọc theo `Trạng thái khám` | ✔ (`/examination` filter) | |
| Tạo/đổi `Trạng thái khám` | ✔ (form ca khám) | Mobile: `Bắt đầu khám` → `Hoàn tất khám` = `Đã thực hiện` |
| Kê đơn sau khám | ✔ (`/prescription`) | Web có nút `Thêm mới và đi tới khám bệnh`; đơn gắn `Mã khách hàng` + `Chẩn đoán` |
| Tra hồ sơ khách, xem 8 nhóm dữ liệu | ✔ (`/customer` + các màn liên quan) | Mobile gộp thành tab trong hồ sơ |
| Khiếu nại: xem loại + trạng thái | ✔ (`/complain`) | Bác sĩ chỉ xem |
| Thu tiền trên mobile | ✘ | Ngoài phạm vi (AGENTS §2, AGENTS §4) |
| Đặt/đổi lịch hẹn | ✘ | Bác sĩ không có quyền → không dựng màn, không có nút `+` |

## 6. Cách kiểm lại

```bash
cd projects/gsv-mobile-app/ui/wireframe
grep -o "\[demo\]" demo-data.js | wc -l     # số giá trị bịa có nhãn
python3 audit-wireframe.py                  # audit cấu trúc + a11y
```
