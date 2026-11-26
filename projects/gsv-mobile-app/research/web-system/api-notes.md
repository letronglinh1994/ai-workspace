# Ghi chú kỹ thuật API (cho dev — không dùng cho thiết kế)

Thu thập bằng cách đọc bundle JS công khai của web (`/assets/index-*.js`, `UnAuthorizedContent-*.js`, `AuthorizedContent-*.js`), không truy cập API nội bộ.

## 1. Host

| Vai trò | Host |
|---|---|
| Web app (SPA, cùng origin API) | `https://medtech.gsvdtech.com` |
| Auth (OIDC) | `https://auth.gsvtechnology.com.vn` |
| Backend/API dev | `https://med-dev.gsvtechnology.com.vn` |

> Bundle có cả cấu hình `OIDC_CLIENT_ID: "uat"` và các URL redirect `https://med-dev.gsvtechnology.com.vn` — môi trường build hiện tại trỏ UAT. **Không** sao chép `OIDC_CLIENT_SECRET` từ bundle vào bất kỳ file nào.

## 2. Xác thực

| Mục | Giá trị |
|---|---|
| Đăng nhập | `POST /account/login` — body JSON: `username`, `password` (+ field OIDC `access_token`, `id_token`, `refresh_token`, `reCaptchaToken` — gửi rỗng nếu chưa có) |
| Lấy hồ sơ | `GET /account/info` — header `Authorization: Bearer <access_token>` |
| Đổi mật khẩu | `PUT /account/change-password` |
| Lưu token | `localStorage.access_token`, `localStorage.refresh_token` |
| Response login | `{ is_success, status_code, message, token_info: { access_token, ... }, profile: { user_id, ... } }` |

**Lưu ý khi test bằng curl:** gọi thẳng `POST /account/login` trả `HTTP 500 {"is_success":false,"status_code":500,"message":"Có lỗi."}` dù đúng mật khẩu — endpoint có reCAPTCHA + kiểm tra origin. Đăng nhập qua trình duyệt (form thật) thì thành công và chuyển tới `/home`. Vì vậy nếu dev muốn dựng mock, dùng flow trình duyệt.

**Ý nghĩa cho mobile:** backend hiện gắn reCAPTCHA vào luồng đăng nhập web → app mobile cần endpoint/tham số riêng hoặc tắt reCAPTCHA cho mobile. → **[cần xác nhận]** với backend GSV.

## 3. Nhóm endpoint nghiệp vụ (tên resource trong bundle)

| Nhóm | Resource |
|---|---|
| Khách hàng | `customer` (kèm `crm/…`) |
| Lịch hẹn | `crm/appointment`, `crm/appointment/appointment-source` |
| Khám bệnh | `examination` |
| Đơn thuốc | `prescription` |
| Dịch vụ / gói | `service-customer/service-info`, `service-customer/service-combo`, `service-customer/service-combo-detail`, `service-customer/service-type`, `service-customer/service-info/material` |
| Thu phí | `fin/payment-voucher`, `fin/payment-voucher-type` |
| Kho | `inv-item`, `inv-item/detail` |
| Hoá đơn điện tử | `einvoice/config`, `einvoice/config-key`, `einvoice/document`, `einvoice/provider` |
| Phân quyền | `role`, `user`, `branch`, `vendor`, `api/add-role`, `api/remove-role`, `api/sub-system` |
| Báo cáo | `report/accountant`, `report/care`, `report/customer`, `report/fin`, `report/inventory`, `report/service-customer` |

Tên resource cho thấy **dịch vụ/gói nằm trong `service-customer/*`** — đây là nơi cần xem để làm M-P7 (My Services) và tab "Dịch vụ & điều trị" của hồ sơ khách hàng.

## 4. Hành vi hệ thống ảnh hưởng thiết kế

| Hành vi | Chi tiết |
|---|---|
| Bắt buộc chọn chi nhánh | Sau đăng nhập, mọi trang chặn bằng modal `Khởi tạo – Chọn chi nhánh`; chọn qua selector header `Chi nhánh: …`. Chi nhánh lưu theo phiên → mobile nên có bước chọn cơ sở sau login nếu user thuộc nhiều cơ sở |
| Đa chi nhánh | Danh sách lịch hẹn cho chọn nhiều chi nhánh một lúc (`Phòng khám da liễu ABC, Nhà Thuốc ABC`) |
| Tab công việc | `Viết phiếu thu` mở tab nội bộ (`Thêm tab mới`, `Untitled`) — mô hình desktop, không áp dụng mobile |
| Tìm kiếm toàn cục | Header luôn có `Tìm kiếm họ tên, số điện thoại,...` → mobile nên có search tương đương |
| Công tắc toàn cục | `Đã thu tiền đầy đủ trong ngày` + `Cấu hình` — ảnh hưởng hiển thị số liệu thu phí |
| reCAPTCHA | Có `ReCAPTCHA_KEY` cấu hình; site key hiển thị khi khác rỗng (form login có reCAPTCHA invisible) |

## 5. Không có API cho khách hàng

Không tìm thấy endpoint/portal nào cho vai trò khách hàng (không có `patient`, `portal`, `customer-login`). Patient App phải **thêm mới** phía backend: đăng ký/OTP, liên kết hồ sơ, phạm vi dữ liệu của chính mình. Đây là hạng mục lớn chưa có trong hệ thống hiện tại → ghi vào rủi ro dự án.
