# Giá trị enum thật của hệ thống

Chỉ ghi những giá trị **đã mở được trên web** (ngày 26/11/2026). Mục nào ghi *chưa lấy được* là danh mục trống hoặc phụ thuộc dữ liệu.

## Trạng thái & lựa chọn nghiệp vụ

| Nhóm | Giá trị | Nguồn |
|---|---|---|
| Giới tính | `Nam`, `Nữ` | Form khách hàng |
| Loại lịch hẹn | `Tư vấn`, `Điều trị` | Form lịch hẹn (radio `appointment_type`) |
| Thời lượng hẹn | `15 phút`, `30 phút`, `60 phút`, `90 phút`, `120 phút` | Form lịch hẹn |
| Giờ hẹn có thể chọn | `06:00`, `08:00`, `08:30`, `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, `12:30`, `13:00`, `13:30`, `14:00`, `14:30`, `15:00`, `15:30`, `16:00`, `16:30`, `17:00`, `17:30`, `18:00`, `18:30`, `19:00`, `19:30`, `20:00`, `20:30`, `21:00` | Form lịch hẹn |
| Trạng thái khám | `Chưa thực hiện` (mặc định), `Đã thực hiện`, `Hủy bỏ` | Form tạo ca khám |
| Mục khám | `Khám da liễu`, `Khám thẩm mỹ`, `Tái khám (Không thu tiền)`, `Khám online`, `Khám làm tiếp liệu trình`, `Khám lại sau 7 ngày` | Form tạo ca khám |
| Loại khiếu nại | `Dịch vụ`, `Nhân viên`, `Thuốc`, `Khác` | Form + filter khiếu nại |
| Trạng thái khiếu nại | `Chưa xử lý`, `Đang xử lý`, `Đã xử lý` | Filter khiếu nại |
| Trạng thái phiếu thu | `Tạo mới`, `Hoàn thành`, `Nộp thiếu` | Filter Tổng hợp phiếu thu |
| Chăm sóc sau điều trị — loại | `Chăm sóc`, `Điều trị` | Filter màn Chăm sóc |
| Chăm sóc sau điều trị — khoảng | `1 ngày`, `7 ngày`, `1 tháng` | Filter màn Chăm sóc |
| Đơn vị hàng hóa | `Gói`, `Hộp` | Cảnh báo tồn kho (dashboard) |
| Nhóm hàng hóa | `Thuốc`, `Mỹ phẩm` | Cảnh báo tồn kho (dashboard) |
| Trạng thái tồn kho | `Hết hàng`, `Sắp hết hàng` | Dashboard |

## Danh mục

| Nhóm | Giá trị | Ghi chú |
|---|---|---|
| Chi nhánh | `Phòng khám da liễu ABC`, `Nhà Thuốc ABC` | Tiền tố hiển thị `Chi nhánh:` |
| Tỉnh/Thành phố (34) | Thành phố Hà Nội · Tỉnh Cao Bằng · Tuyên Quang · Điện Biên · Lai Châu · Sơn La · Lào Cai · Thái Nguyên · Lạng Sơn · Quảng Ninh · Bắc Ninh · Phú Thọ · Hải Phòng · Hưng Yên · Ninh Bình · Thanh Hóa · Nghệ An · Hà Tĩnh · Quảng Trị · Huế · Đà Nẵng · Quảng Ngãi · Gia Lai · Khánh Hòa · Đắk Lắk · Lâm Đồng · Đồng Nai · TP Hồ Chí Minh · Tây Ninh · Đồng Tháp · Vĩnh Long · An Giang · Cần Thơ · Cà Mau | Danh mục 2 cấp VN sau sáp nhập; `Xã/Phường` phụ thuộc tỉnh |
| Bác sĩ (chi nhánh ABC) | `Trần Văn Anh`, `Vũ Thanh Bình` | Tên hiển thị trong form lịch hẹn |
| KTV/Phụ tá | `Vũ Văn Hải` | |
| Tư vấn viên (Tele) | `Đỗ Thị Huệ` | |
| Dịch vụ (gợi ý) | `Chăm sóc da`, `Làm đẹp` | 2 giá trị duy nhất xuất hiện trong dropdown dịch vụ |

> **Dữ liệu lẫn:** dropdown `Thời lượng`, `Chi nhánh`, `Bác sĩ`, `Tư vấn viên`, `Nguồn lịch hẹn` trên form lịch hẹn đều chứa 2 giá trị `Chăm sóc da`, `Làm đẹp` ở đầu danh sách — đây là lỗi hiển thị của component dùng chung, **không phải** lựa chọn hợp lệ. Đừng copy sang mobile.

## Chưa lấy được — cần hỏi lại

| Trường | Tình trạng |
|---|---|
| `Hạng` khách hàng (thẻ thành viên) | Cột tồn tại nhưng mọi dòng trống |
| `Nguồn KH` | Cột tồn tại, dữ liệu trống/không đọc được |
| `Nguồn lịch hẹn` | Dropdown trống |
| `Mẫu khám` | Dropdown trống (là danh mục mẫu bệnh án) |
| `Hình thức thu` | Không mở được form phiếu thu; chỉ có tên cột |
| Loại khám (cột `Loại khám` của danh sách khám bệnh) | Không có dữ liệu để xác thực; nhiều khả năng trùng `Mục khám` |
| `Nguồn chăm sóc`, `Xử lý` (Sinh nhật) | Không có dữ liệu |
| Loại phiếu thu (`Loại` ở Chờ thu phí) | Không có dữ liệu |

## Ghi chú cho thiết kế

1. **Không tự đặt thêm trạng thái.** Ví dụ lịch hẹn trên Patient App cần `Chờ xác nhận` (brief §7) — trạng thái này **chưa thấy trên web**, phải xác nhận với backend.
2. Web dùng **"Hủy bỏ"** cho ca khám, không dùng "Đã hủy".
3. Web dùng **"Chưa thực hiện / Đã thực hiện"**, không dùng "Chờ khám / Đã khám".
4. Khoảng thời gian lọc dùng đơn vị **ngày** (`1 ngày`, `7 ngày`, `1 tháng`), không dùng "hôm nay/tuần này".
