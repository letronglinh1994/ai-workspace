# Mapping màn ↔ trường — Khách hàng (pilot)

> Phạm vi: **chỉ các màn có đọc/ghi thực thể Khách hàng** (Staff + Patient) theo `ux/IA-Architecture.md` §4.2 và §5.2.
> Mã màn giữ nguyên theo IA. Key trường tra trong `khach-hang.md`.
> Ghi chú: `R` = đọc · `W` = ghi · `RW` = đọc + ghi.

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-20 Danh sách khách hàng | `full_name` · `phone` · `ma_kh` | R | list row · search | Dòng danh sách chỉ 2 dòng chữ: `full_name` + `phone`; `ma_kh` dùng cho tìm kiếm và hồ sơ (screen-inventory.md §2: Mã/Hạng/Chi nhánh để trong hồ sơ, không lên dòng danh sách). Search theo tên / SĐT / mã → ô `Tìm tên hoặc số điện thoại` (glossary §2) |
| S-20 Danh sách khách hàng (lọc & sắp xếp) | `created_at` · `branch_id` · `care_staff_id` · `hang` · `nguon_kh` | R | filter · sort | Sắp xếp mặc định `created_at` giảm dần (web: `Sắp xếp theo Ngày tạo`); lọc chi nhánh theo chi nhánh phiên; 5 trường này chỉ dùng cho bộ lọc, không hiện trên dòng |
| S-21 Hồ sơ khách hàng (header) | `full_name` · `ma_kh` · `hang` · `branch_id` · `phone` | R | header · chip · nút gọi | Header dùng chung cho mọi vai trò (IA §9 giả định); `hang` chưa có giá trị thật (Q-32) → chip ẩn khi rỗng |
| S-21a Tab Thông tin | `full_name` · `phone` · `dob` · `gender` · `branch_id` · `province` · `ward` · `address` · `hang` · `nguon_kh` · `care_staff_id` · `created_at` · `created_by` · `last_transaction_at` | R | read-only · nút `Sửa` | Tab xem thuần trên Staff. `created_by` / `last_transaction_at` ẩn với vai trò chỉ-xem nếu BA chốt (IA §6) |
| S-22 Tạo khách hàng | `full_name` · `phone` · `dob` · `gender` · `address` · `province` · `ward` · `branch_id` | W | text* · text · date · select · searchable | Mobile: `full_name*` bắt buộc, các trường khác không bắt buộc theo web; `branch_id` chỉ hiện khi tạo hộ khách ở cơ sở khác (forms.md §1); `ward` chỉ bật sau khi chọn `province` |
| S-22 Tạo khách hàng (mã) | `ma_kh` | R | read-only | Hệ thống sinh sau khi lưu; không cho nhập tay trên mobile (forms.md §1) |
| S-24 Đặt lịch hẹn | `full_name` · `phone` · `ma_kh` | R | search khách · autofill | Chọn khách tự điền 3 trường (forms.md §8 `Chọn khách hàng`); nhánh "tạo nhanh khách" trong wizard ghi `full_name` + `phone` (dùng lại S-22 dạng rút gọn) |
| S-30 Danh sách chờ khám | `full_name` · `dob` · `gender` | R | list row | Hiển thị nhãn `Bệnh nhân` (glossary §1), không dùng `Khách hàng` trong ngữ cảnh khám |
| S-40 Worklist CSKH | `full_name` · `phone` | R | list row · nút gọi/nhắn | Gọi/nhắn trực tiếp từ dòng; quay lại đúng dòng sau khi gọi (IA §4.4) |
| S-45 Sinh nhật khách hàng | `full_name` · `dob` · `phone` | R | list row · lọc khoảng ngày | Lọc theo tháng/ngày của `dob`; năm sinh dùng để hiển thị tuổi (tuổi là trường suy ra, chưa đưa vào từ điển) |
| S-46 Khách hẹn không đến | `full_name` · `phone` · `dob` · `gender` | R | list row | Web có thêm cột `Tuổi` (suy ra từ `dob`) và `Nguồn chăm sóc` (ngoài phạm vi thực thể Khách hàng) |
| P-02 Đăng ký | `phone` | W | text* + OTP | SĐT là định danh đăng ký; nếu trùng hồ sơ → chuyển P-03 liên kết. Backend chưa có API tài khoản khách (api-notes.md §5, IA §9 #10) |
| P-03 Liên kết hồ sơ | `ma_kh` · `full_name` · `dob` | R | hiển thị để xác nhận | Chỉ hiện thông tin rút gọn để khách xác nhận đúng hồ sơ; cách xác thực thêm còn `[?]` (IA Q-12) |
| P-50 Tài khoản | `full_name` · `phone` · `hang` | R | header | Tên + SĐT ở header, `hang` hiển thị nếu có giá trị |
| P-51 Hồ sơ cá nhân | `full_name` · `dob` · `gender` · `ma_kh` · `hang` | R | read-only | brief §7: khách chỉ xem, không sửa trường nghiệp vụ (nguồn khách, người chăm sóc, phân loại) |
| P-52 Sửa email / địa chỉ | `email` · `address` | RW | text · keyboard email · text 2 dòng | `email` là mobile-only (web không có field) → phải chốt Q-31 trước khi dựng |
| P-53 Đổi số điện thoại | `phone` | W | text* + OTP số mới | Cần cảnh báo "SĐT là định danh đăng nhập" + OTP; trường `phone` ghi đè sau khi xác thực, không tạo trường mới |

## Chưa map trong đợt này

- **Màn khác sẽ bổ sung ở đợt sau** (khi làm 9 thực thể còn lại): S-10 Dashboard (đếm khách mới), S-11/S-12/S-23/S-25 (lịch hẹn đọc tên khách), S-31/S-32 (ca khám, đơn thuốc đọc khách), S-41 (chi tiết việc CSKH), S-43 (chi tiết khiếu nại), S-50/S-51 (phiếu thu), S-21b…h (tab con đọc khách), P-10/P-20/P-21/P-22 (lịch hẹn), P-30…P-41 (sức khoẻ, thanh toán), P-55/P-56 (khiếu nại), P-60 (thông báo).
- **Ngoài phạm vi mobile**: cột `Excel`, `Ẩn/hiện cột`, phân trang `20/50/100/200/500` của web — không map sang màn nào (glossary §3).
