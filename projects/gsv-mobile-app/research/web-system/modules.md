# Menu & module của web GSV DTech

> Crawl ngày 26/11/2026, tài khoản **Admin chi nhánh**. Menu thay đổi theo phân quyền — vai trò khác có thể thấy ít mục hơn.

## 1. Cây menu thực tế

| # | Nhóm menu | Mục | Route | Mobile? |
|---|---|---|---|---|
| 1 | **Tiếp đón** | *(nhóm mở trang chủ)* | `/home` | — |
| 2 | | Danh sách khách hàng | `/customer` | ✅ M-S3 |
| 3 | | Lịch hẹn | `/appointment` | ✅ M-S4 |
| 4 | **Khám bệnh** | *(nhóm mở trang chủ)* | `/home` | — |
| 5 | | Danh sách khám bệnh | `/examination` | ✅ M-S6 |
| 6 | | Đơn thuốc | `/prescription` | ✅ M-S6 |
| 7 | | Đơn thuốc quốc gia | `/don-thuoc-quoc-gia` | ⛔ Desktop-only |
| 8 | **Kho hàng** | Danh sách sản phẩm | `/inv-item` | ⛔ (chỉ push cảnh báo) |
| 9 | | Quản lý giá | `/inv-item-price` | ⛔ |
| 10 | | Nhập hàng | `/inv-receipt` | ⛔ |
| 11 | | Xuất hàng | `/inv-transfer-out` | ⛔ |
| 12 | | Phiếu bán hàng | `/inv-transfer-out-sale` | ⛔ |
| 13 | | Cảnh báo hết hàng | `/inv-out-of-stock` | 🟡 push M-S2 |
| 14 | | Chốt kho | `/inv-stock-close` | ⛔ |
| 15 | | Phiếu dự trù | `/inv-provision` | ⛔ |
| 16 | **Thu phí** | Quy tắc sinh mã | `/fin-receipt-code-rule` | ⛔ |
| 17 | | Mẫu phiếu thu | `/fin-receipt-template` | ⛔ |
| 18 | | Viết phiếu thu | `/fin-receipt` | 🟡 M-S7 (thu nhanh) |
| 19 | | Chờ thu phí | `/fin-pending` | 🟡 M-S7 (chỉ xem) |
| 20 | | Tổng hợp | `/fin-receipt-report` | ⛔ |
| 21 | | Tổng hợp chi tiết | `/fin-receipt-report-item` | ⛔ |
| 22 | | Xuất hóa đơn điện tử | `/e-invoice` | ⛔ |
| 23 | **Chăm sóc khách hàng** | Nhắc hẹn | `/customer-care/reminder` | ✅ M-S5 |
| 24 | | Chăm sóc sau điều trị | `/care` | ✅ M-S5 |
| 25 | | Khách hẹn không đến | `/customer-care/missed-appointment` | ✅ M-S5 |
| 26 | | Sinh nhật | `/holiday` | ✅ M-S5 |
| 27 | | Khiếu nại | `/complain` | ✅ M-S5 |
| 28 | **Báo cáo** | Doanh thu - Doanh số | `/report/fin` | ⛔ |
| 29 | | Dịch vụ - Điều trị | `/report/customer-service` | ⛔ |
| 30 | | Thống kê khách hàng | `/report/customer` | ⛔ |
| 31 | | Chăm sóc khách hàng | `/report/care` | ⛔ |
| 32 | | Kế toán | `/report/accountant` | ⛔ |
| 33 | | Kết toán kho | `/report/inventory` | ⛔ |
| 34 | | Hoa hồng | `/commission-report` | 🟡 M-S2 (của chính mình) |
| 35 | **Danh mục** | *(nhóm mở trang chủ)* | `/home` | ⛔ |
| 36 | **Phân quyền** | *(nhóm mở trang chủ)* | `/home` | ⛔ |
| 37 | | Vai trò | `/role` | ⛔ |
| 38 | | Người dùng | `/user` | ⛔ |
| 39 | | Chi nhánh | `/branch` | ⛔ |
| 40 | | Đơn vị | `/vendor` | ⛔ |

> Trang chủ (`/home`) đóng vai trò **Dashboard**, đồng thời là đích của các nhóm menu chưa mở.

## 2. Header dùng chung (mọi trang)

| Thành phần | Nội dung thực tế |
|---|---|
| Logo | GSV / DTech Clinic |
| Breadcrumb | `Trang chủ / <Nhóm> / <Màn>` |
| Tìm kiếm toàn cục | placeholder `Tìm kiếm họ tên, số điện thoại,...` |
| Chọn chi nhánh | `Chi nhánh: Phòng khám da liễu ABC` — đổi chi nhánh mặc định |
| Chuông thông báo | icon, có badge |
| Cài đặt | icon bánh răng |
| Tài khoản | tên + username, menu `Đổi mật khẩu`, `Đăng xuất` |
| Công tắc nghiệp vụ | `Đã thu tiền đầy đủ trong ngày` + `Cấu hình` |
| Sidebar | Thu gọn / mở (`Thu nhỏ`), ô `Tìm kiếm chức năng` |

**Modal chặn đầu tiên:** *"Khởi tạo – Chọn chi nhánh"* — bắt buộc chọn chi nhánh trước khi dùng; có nút `Đăng xuất` và `Xác nhận`, lỗi `Vui lòng chọn chi nhánh`. Đây là hành vi cần mô phỏng trên Staff App (chọn cơ sở khi đăng nhập hoặc khi đổi cơ sở).

## 3. Map sang module mobile

### Staff App — có nguồn web

| Module mobile | Nguồn web | Ghi chú chuyển đổi |
|---|---|---|
| **M-S1** Authentication & Security | `/login`, đổi mật khẩu, phân quyền | Web chỉ có username/password; mobile thêm sinh trắc học (brief §6.2) |
| **M-S2** Dashboard | `/home` (widget) | Web: 5 khối (Lịch hẹn trong ngày, Trạng thái lịch hẹn, Nhắc hẹn, Cảnh báo tồn kho, Loại khám trong ngày) → mobile rút còn 4–6 thẻ |
| **M-S3** Hồ sơ khách hàng | `/customer` + form Thêm mới | Web 14 cột bảng; mobile = 1 màn + tab cuộn ngang (brief §6.2) |
| **M-S4** Quản lý tiếp đón | `/appointment`, form Lịch hẹn | Web là bảng + dialog; mobile cần grid khung giờ |
| **M-S5** CSKH | `/customer-care/reminder`, `/care`, `/customer-care/missed-appointment`, `/holiday`, `/complain` | 5 danh sách rời → mobile gộp thành 1 worklist có filter loại việc |
| **M-S6** Phòng khám | `/examination`, `/prescription` | Web tách 2 màn; mobile giữ 2 màn nhưng nối liền mạch khám → kê đơn |
| **M-S7** Thanh toán | `/fin-pending`, `/fin-receipt` | Web: chờ thu phí + viết phiếu thu theo tab; mobile chỉ thu nhanh |
| **M-S8** Bệnh án điện tử | `/examination` (chi tiết ca khám) | Web hiện chưa tách màn bệnh án riêng trong menu — xem chi tiết trong ca khám |

### Staff App — chỉ có một phần

| Module | Nguồn web | Mobile lấy gì |
|---|---|---|
| Cảnh báo tồn kho | `/inv-out-of-stock` + widget `/home` | Chỉ push + trạng thái hết hàng/sắp hết; không thao tác kho |
| Hoa hồng cá nhân | `/commission-report` | Chỉ số của chính mình; web là báo cáo nhiều cột |

### Patient App — **không có nguồn web**

Hệ thống không có cổng khách hàng. Chỉ tái dùng được dữ liệu/nhãn:

| Module mobile | Dữ liệu web tương ứng | Thiết kế |
|---|---|---|
| M-P1 Authentication | tài khoản nhân viên (`/user`) | Phải làm mới: SĐT + OTP, liên kết hồ sơ |
| M-P2 Personal Profile | Form khách hàng (`/customer`) | Lấy field: Họ tên, Điện thoại, Ngày sinh, Giới tính, Địa chỉ, Mã KH |
| M-P3 Appointment Booking | Form Lịch hẹn (`/appointment`) | Lấy field + ràng buộc giờ/thời lượng; thêm trạng thái "Chờ xác nhận" |
| M-P4 My Appointments | `/appointment` | Lấy cột + trạng thái |
| M-P5 My Medical History | `/examination` | Lấy cột ngày khám, bác sĩ, chẩn đoán, kết luận |
| M-P6 My Prescriptions | `/prescription` | Lấy cấu trúc đơn: thuốc, liều dùng, lời dặn |
| M-P7 My Services | chưa có màn web tương ứng trong menu | **[cần xác nhận]** — dịch vụ/gói nằm trong chi tiết khách hàng |
| M-P8 My Payments | `/fin-pending`, `/fin-receipt-report` | Lấy trạng thái phiếu thu + công nợ |
| M-P9 My Medical Records | `/examination` | Web không có màn tải bản sao → làm mới |
| M-P10 Notifications & Support | `/complain`, `/customer-care/*` | Lấy loại khiếu nại + trạng thái xử lý |

## 4. Những chỗ mobile **không được** bám theo web

| Đặc điểm web | Vì sao không copy |
|---|---|
| Bảng 12–19 cột, lọc theo từng cột, ẩn/hiện cột | Không dùng được trên 390px |
| Dialog "Thêm mới" 1 cột dài, cuộn trong modal | Mobile nên là màn hình đầy đủ (full-screen sheet) |
| Tab phiếu thu song song (`Thêm tab mới`, `Untitled`) | Mô hình desktop đa nhiệm; mobile là 1 luồng tuyến tính |
| Xuất Excel / Download / in | Ngoài phạm vi mobile |
| Bộ lọc ngày mặc định `Hôm nay` + dropdown thời gian rời | Mobile nên là segmented `Hôm nay / Tuần / Tháng` |
