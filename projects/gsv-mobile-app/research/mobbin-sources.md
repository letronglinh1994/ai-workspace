# Mobbin Sources — GSV Mobile App (thử nghiệm ux-app-audit)

> Báo cáo thử nghiệm cho skill `ux-app-audit`. Phạm vi: **1 flow** — Đặt lịch hẹn (Staff App). Không phải báo cáo research đầy đủ của dự án.

| Trường | Giá trị |
| --- | --- |
| Ngày truy cập | 2026-11-24 |
| Tài khoản | Tài khoản Mobbin do user cấp (đã đăng nhập trong Browser) |
| Nền tảng xem | iOS (mobile) |
| App tham khảo | Zocdoc |
| Link app | https://mobbin.com/apps/zocdoc-ios-89d74a60-29fd-45d7-99b4-da5dc37538e5/caedab05-4e1b-40e4-9e2d-91ce8f47800b/screens |
| Flow | Making a doctor appointment (12 screens) |
| Link flow | https://mobbin.com/flows/26c741b6-0231-4040-b5e9-890f0b6db100 |

## Ảnh đã dùng

| File | Màn hình | Nguồn |
| --- | --- | --- |
| `screenshots/01-zocdoc-appointment-select-slot.webp` | Chọn hình thức + địa điểm + khung giờ theo ngày | Flow trên (ảnh thứ 1 trong gallery) |
| `screenshots/02-zocdoc-appointment-week.webp` | Lịch theo tuần, ngày trống ghi "No availability" | Flow trên (ảnh thứ 2) |
| `screenshots/03-zocdoc-appointment-confirm.webp` | Bottom sheet xác nhận đặt lịch | Flow trên (ảnh thứ 4) |

## Giới hạn

- Mobbin **không** có app quản lý phòng khám nội bộ. Zocdoc là app **phía bệnh nhân**, nên chỉ dùng để học pattern chọn khung giờ và xác nhận — không dùng làm chuẩn cho luồng lễ tân đặt hộ.
- Gallery flow không xuất link riêng cho từng screen; nguồn cấp màn hình ghi theo **flow URL**. Các screen lẻ (nếu cần) phải mở từ gallery và lấy link `/screens/<uuid>`.
- Ảnh giữ nguyên thanh "curated by Mobbin"; chỉ dùng nội bộ để research.
- Khi search screen trên Mobbin, kết quả render chậm 3–5 giây; đã ghi vào playbook của skill.
