# Thuật ngữ web đang dùng (bắt buộc đồng bộ trên mobile)

Web là bản Desktop đang chạy thật. Mobile dùng chung backend và người dùng đã quen các từ này — **không đổi từ** khi không có lý do.

## 1. Tên nghiệp vụ

| Thuật ngữ web | Nghĩa | Dùng ở đâu trên mobile |
|---|---|---|
| **Tiếp đón** | Nhóm nghiệp vụ đón khách: khách hàng + lịch hẹn | Tên nhóm trong menu Staff App (M-S4) |
| **Khách hàng** | Cá nhân đến khám/mua (không dùng "bệnh nhân" ở cấp hồ sơ) | Danh sách, hồ sơ (M-S3) |
| **Bệnh nhân** | Cách gọi trong ngữ cảnh ca khám | Chỉ trong ngữ cảnh khám bệnh (M-S6) |
| **Lịch hẹn** | Cuộc hẹn khách với phòng khám | M-S4, M-P3, M-P4 |
| **Khám bệnh** | Ca khám (examination) | M-S6 |
| **Đơn thuốc** | Toa thuốc của 1 ca khám | M-S6, M-P6 |
| **Đơn thuốc quốc gia** | Đơn đẩy lên hệ thống dược quốc gia | Không dùng trên mobile |
| **Mục khám** | Loại hình khám (da liễu/thẩm mỹ/tái khám…) | Form tạo ca khám |
| **Mẫu khám** | Biểu mẫu bệnh án áp dụng cho ca | Form tạo ca khám |
| **Trạng thái khám** | Tiến độ ca khám | Danh sách khám, chi tiết |
| **Chờ thu phí** | Danh sách khoản chưa thu | M-S7 |
| **Viết phiếu thu** | Tạo phiếu thu tại quầy | M-S7 (thu nhanh) |
| **Phiếu thu** | Chứng từ thu tiền | M-S7, M-P8 |
| **Hình thức thu** | Cách trả tiền (tiền mặt/CK/QR…) | M-S7, M-P8 |
| **Nhắc hẹn** | Việc gọi/nhắn nhắc khách trước hẹn | M-S5, M-P10 |
| **Chăm sóc sau điều trị** | Việc theo dõi sau buổi điều trị | M-S5 |
| **Khách hẹn không đến** | Danh sách khách bỏ hẹn (no-show) | M-S5 |
| **Sinh nhật** | Danh sách khách có sinh nhật trong khoảng ngày | M-S5, M-P10 |
| **Khiếu nại** | Phản ánh của khách | M-S5, M-P10 |
| **Nguồn KH / Nguồn lịch hẹn** | Kênh khách đến (walk-in, fanpage, giới thiệu…) | Hồ sơ, chi tiết lịch hẹn |
| **Hạng** | Hạng thẻ khách hàng | Hồ sơ (M-P2) |
| **Telesale / Tele phụ trách** | Nhân viên tư vấn qua điện thoại phụ trách khách | Chi tiết lịch hẹn |
| **KTV/Phụ tá** | Kỹ thuật viên hỗ trợ ca | Chi tiết lịch hẹn, ca khám |
| **Chi nhánh** | Cơ sở (phòng khám/nhà thuốc) | Chọn cơ sở, mọi danh sách |
| **Chốt kho / Kết toán kho** | Nghiệp vụ kho cuối kỳ | Không dùng trên mobile |

## 2. Nhãn UI dùng lại được nguyên văn

- `Danh sách khách hàng`, `Danh sách khám bệnh`, `Danh sách lịch hẹn`
- `Hôm nay (ngày 26/11)` → mobile: `Hôm nay`
- `Từ ngày` – `Đến ngày`
- `Tìm kiếm họ tên, số điện thoại,...` → mobile: `Tìm tên hoặc số điện thoại`
- `Thêm mới`, `Làm mới`, `Lưu`, `Cập nhật`, `Đóng`
- `Thêm mới và đi tới khám bệnh`
- `Gõ phím @ để mở cửa sổ mẫu câu` → mobile: nút `Mẫu câu`
- `Vui lòng chọn chi nhánh`
- `Chưa thực hiện` / `Đã thực hiện` / `Hủy bỏ`

## 3. Nhãn **không** nên bê nguyên

| Web | Vì sao | Gợi ý mobile |
|---|---|---|
| `Excel`, `Download`, `Xuất excel` | Không có trên mobile | Bỏ |
| `Ẩn/ hiện cột` | Không có cột | Bỏ |
| `Dạng bảng` / `Dạng danh sách` | Mobile mặc định là danh sách | Bỏ toggle |
| `Thêm tab mới`, `Untitled` | Mô hình tab desktop | Bỏ |
| `Page size 20/50/100/200/500` | Phân trang desktop | Infinite scroll / `Tải thêm` |
| `Xem tất cả` (link nhỏ) | Quá nhỏ cho chạm | Nút `Xem tất cả` ≥ 44px |
| `Đã thu tiền đầy đủ trong ngày` | Công tắc nghiệp vụ toàn cục | Không đưa lên mobile (trừ khi BA yêu cầu) |

## 4. Quy ước viết

- Tiếng Việt **có dấu** đầy đủ (`Đăng xuất`, không phải `Dang xuat`).
- Không viết tắt tuỳ tiện: dùng `Số điện thoại` (web dùng `Điện thoại` ở nhãn form — mobile thống nhất `Số điện thoại` khi có chỗ rộng, `Điện thoại` trong bảng).
- `Mã KH` (web) → mobile hiển thị `Mã khách hàng` ở hồ sơ, `Mã KH` trong danh sách hẹp.
- Ngày: `dd/MM/yyyy`; giờ 24h (`14:30`), không dùng AM/PM.
- Tiền: `đ` sau số, phân cách nghìn bằng dấu chấm (`1.200.000 đ`).
