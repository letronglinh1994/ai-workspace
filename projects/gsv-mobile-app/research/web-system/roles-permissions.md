# Vai trò & phân quyền trên web

Nguồn: `/role` (ma trận phân quyền) — khảo sát 26/11/2026, chi nhánh *Phòng khám da liễu ABC*.

## 1. Vai trò đang có

| Vai trò | Số quyền | Ghi chú cho Staff App |
|---|---|---|
| `Bác sĩ` | 152 | Nhiều quyền nhất; vào khám bệnh, đơn thuốc, xem hồ sơ |
| `Hotline` | 45 | Lễ tân/CSKH: tiếp đón, lịch hẹn, chăm sóc khách hàng |
| `Kế toán` | 22 | Thu phí, phiếu thu; **không** khám bệnh |
| `Marketing` | 17 | Chăm sóc khách hàng, báo cáo; không nghiệp vụ y |
| `Admin chi nhánh` | 13 | Quản trị chi nhánh, phân quyền |
| `Dược sỹ` | 11 | Kho, đơn thuốc; chỉ nhận push cảnh báo tồn kho trên mobile |

> Tài khoản khảo sát là **Admin chi nhánh** (tên đăng nhập đã lược bỏ).

## 2. Ma trận phân quyền — nhóm chức năng

Cột = vai trò, ô = `số quyền được cấp / tổng quyền của nhóm`.

| Nhóm chức năng | Kế toán | Bác sĩ | Dược sỹ | Admin CN | Hotline | Marketing |
|---|---|---|---|---|---|---|
| Phân quyền | 2/22 | 2/22 | 2/22 | **9/22** | 2/22 | 6/22 |
| Danh mục | 29/143 | **33/143** | 61/143 | **133/143** | 2/143 | 0/143 |
| Tiếp đón | 23/24 | 23/24 | 4/24 | 24/24 | **9/24** | 24/24 |
| Khám bệnh | 10/12 | **12/12** | 3/12 | 11/12 | 2/12 | 9/12 |
| Kho hàng | 34/34 | 2/34 | **34/34** | 34/34 | 7/34 | 0/34 |
| Thu phí | 13/21 | 0/21 | 13/21 | **17/21** | 0/21 | 14/21 |
| Chăm sóc khách hàng | 0/5 | 0/5 | 0/5 | **5/5** | **5/5** | **5/5** |
| Báo cáo | 33/33 | 10/33 | 27/33 | **33/33** | 2/33 | 9/33 |

## 3. Suy ra phạm vi mobile theo vai trò

> Đây là **suy luận từ ma trận trên**, cần BA xác nhận trước khi thiết kế.

| Vai trò | Màn mobile nên thấy | Không nên thấy |
|---|---|---|
| Bác sĩ | Dashboard, Khám bệnh, Đơn thuốc, Hồ sơ KH, Lịch hẹn (xem), Bệnh án | Thu phí, Kho, Báo cáo doanh thu |
| Hotline / Lễ tân | Dashboard, Tiếp đón, Khách hàng, Lịch hẹn, CSKH (5 việc), Thu nhanh | Khám bệnh, Kho, Báo cáo |
| Kế toán | Thu phí, Chờ thu phí, xem lịch sử thanh toán KH | Khám bệnh, CSKH |
| Dược sỹ | Push cảnh báo tồn kho, xem đơn thuốc | Mọi thao tác kho, thu phí |
| Marketing | CSKH (nhắc hẹn, sinh nhật, khiếu nại), xem dashboard | Khám bệnh, thu phí |
| Admin chi nhánh | Dashboard, xem tất cả, không thao tác chuyên môn | Cấu hình hệ thống (giữ ở Desktop) |

## 4. Hệ quả UI

1. **Menu phải sinh theo quyền**, không hard-code 8 module cho mọi người — web đã làm đúng như vậy (menu đổi theo vai trò).
2. Mobile không làm màn "Phân quyền"; nhưng cần màn **"Không có quyền truy cập"** khi deep-link vào màn bị chặn.
3. Dashboard cần ẩn/hiện thẻ theo quyền: doanh thu chỉ Kế toán/Admin; cảnh báo tồn kho chỉ Dược sỹ/Admin; khiếu nại chưa xử lý cho Hotline/Marketing.
4. Patient App dùng **cơ chế quyền khác hoàn toàn** (chỉ dữ liệu của chính mình) — không kế thừa 6 vai trò trên.
