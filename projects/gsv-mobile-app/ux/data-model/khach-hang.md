# Khách hàng

| Mục | Nội dung |
|---|---|
| Tên thực thể | Khách hàng |
| Mã | customer |
| Module | M-S3 (Hồ sơ khách hàng) · M-S4 (Tiếp đón) · M-P2 (Hồ sơ cá nhân) |
| Màn dùng | S-20 · S-21 · S-21a · S-22 · S-24 · S-30 · S-40 · S-45 · S-46 · P-02 · P-03 · P-50 · P-51 · P-52 · P-53 |
| Khoá chính | `ma_kh` — mã nghiệp vụ, hệ thống sinh ở Desktop (IA §3) |
| Quan hệ | n–1 Chi nhánh · 1–n Lịch hẹn · 1–n Ca khám · 1–n Đơn thuốc · 1–n Phiếu thu · 1–n Việc CSKH · 1–n Khiếu nại · n–n Gói dịch vụ · 1–1 Tài khoản Patient App (chưa có) |
| Mức đủ | Một phần — 29% trường Đủ (5/17) · 8 trường Một phần · 3 trường `[?]` · 1 mobile-only. Lý do: web không công bố độ dài/định dạng trường; cột `Hạng`, `Nguồn KH` tồn tại nhưng dữ liệu trống; danh mục `Xã/Phường` chưa lấy được; web không có field `email` |

> **Cách đọc bảng:** `Kiểu = ?` nghĩa là **chưa có bằng chứng** về kiểu/độ dài — không suy diễn `varchar(n)`. Mỗi `?` đều có mã `Q-xx` ở cột `Kiểm tra` hoặc `Trạng thái`, chi tiết ở `index.md` §4. `Control UI` có `*` = bắt buộc **ở giao diện** (không đồng nghĩa `NOT NULL` ở DB).

## Trường

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `ma_kh` | Mã khách hàng | ? | ? | NOT NULL | Hệ thống sinh | unique toàn hệ thống | Form web đánh dấu bắt buộc; quy tắc sinh mã chỉ có ở Desktop, chưa có đặc tả (Q-30, Q-41) | read-only | forms.md §1 · screens.json customer.tableHeaders (`Mã`) · IA §3 | Một phần |
| 2 | `full_name` | Họ tên | ? | ? | ? | — | — | PII · form web bắt buộc; độ dài + ký tự cho phép chưa rõ (Q-30, Q-37) | text* | forms.md §1 · forms.json customer.labels (`Họ tên*`) | Một phần |
| 3 | `phone` | Số điện thoại | ? | ? | ? | — | — | PII · web dùng nhãn `Điện thoại`, mobile đổi thành `Số điện thoại` (glossary §4); định dạng + chuẩn hoá + trùng SĐT chưa xác nhận (Q-30, Q-38) | text · keyboard phone | forms.md §1 · screens.json customer.tableHeaders (`Điện thoại`) | Một phần |
| 4 | `dob` | Ngày sinh | date | dd/MM/yyyy | ? | — | — | PII · chưa rõ có chặn ngày tương lai / tuổi tối thiểu không (Q-37) | date | forms.md §1 · forms.json customer.fields (placeholder `dd/MM/yyyy`) | Đủ |
| 5 | `gender` | Giới tính | enum(gioi_tinh) | 1 giá trị | ? | — | `Nam` · `Nữ` | — | select | forms.md §1 · enums.md (Giới tính) | Đủ |
| 6 | `branch_id` | Chi nhánh | FK branch.id | ? | ? | — | FK branch.id (2 giá trị khảo sát: `Phòng khám da liễu ABC` · `Nhà Thuốc ABC`) | Khoá của bảng chi nhánh chưa xác nhận; mobile chỉ chọn khi tạo hộ khách ở cơ sở khác (forms.md §1) — Q-41 | select | forms.md §1 · enums.md (Chi nhánh) | Một phần |
| 7 | `province` | Tỉnh/Thành phố | enum(tinh_thanh) | 1 giá trị | ? | — | `Thành phố Hà Nội` · `Tỉnh Cao Bằng` · `Tuyên Quang` · `Điện Biên` · `Lai Châu` · `Sơn La` · `Lào Cai` · `Thái Nguyên` · `Lạng Sơn` · `Quảng Ninh` · `Bắc Ninh` · `Phú Thọ` · `Hải Phòng` · `Hưng Yên` · `Ninh Bình` · `Thanh Hóa` · `Nghệ An` · `Hà Tĩnh` · `Quảng Trị` · `Huế` · `Đà Nẵng` · `Quảng Ngãi` · `Gia Lai` · `Khánh Hòa` · `Đắk Lắk` · `Lâm Đồng` · `Đồng Nai` · `TP Hồ Chí Minh` · `Tây Ninh` · `Đồng Tháp` · `Vĩnh Long` · `An Giang` · `Cần Thơ` · `Cà Mau` | Danh mục 2 cấp VN sau sáp nhập (34 giá trị) | searchable | forms.md §1 · enums.md (Tỉnh/Thành phố 34) | Đủ |
| 8 | `ward` | Xã/Phường | ? | ? | ? | — | ? — danh mục phụ thuộc `province`, chưa lấy được giá trị (Q-34) | Phụ thuộc `province`: chỉ bật sau khi chọn tỉnh | searchable | forms.md §1 (searchable select "phụ thuộc Tỉnh") | [?] Q-34 |
| 9 | `address` | Địa chỉ | ? | ? | ? | — | — | PII · độ dài + có nhiều dòng không chưa rõ (Q-30) | text · 2 dòng | forms.md §1 · screens.json customer.tableHeaders (`Địa chỉ`) | Một phần |
| 10 | `hang` | Hạng | ? | ? | ? | — | ? — cột tồn tại nhưng mọi dòng trống; số bậc + tên gọi chưa có (Q-32, Q-40) | Không sửa được trên mobile (brief §7) | read-only (chip) | screens.json customer.tableHeaders (`Hạng`) · enums.md (Chưa lấy được) · IA §9 #9 | [?] Q-32 |
| 11 | `nguon_kh` | Nguồn KH | ? | ? | ? | — | ? — cột tồn tại, dữ liệu trống; danh mục chưa có (Q-33) | Không sửa được trên mobile (brief §7) | read-only | screens.json customer.tableHeaders (`Nguồn KH`) · enums.md (Chưa lấy được) · glossary §1 | [?] Q-33 |
| 12 | `created_at` | Ngày tạo | timestamp | dd/MM/yyyy | NOT NULL | Thời điểm tạo | — | Sắp xếp mặc định theo trường này (web `Sắp xếp theo Ngày tạo`) | read-only | screens.json customer.tableHeaders (`Ngày tạo`) · screen-inventory.md §2 | Đủ |
| 13 | `created_by` | Người tạo | FK staff.id | ? | ? | — | FK staff.id | Khoá bảng nhân viên chưa xác nhận (Q-41); ẩn với vai trò không có quyền xem hồ sơ (IA §6) | read-only | screens.json customer.tableHeaders (`Người tạo`) | Một phần |
| 14 | `last_transaction_at` | Ngày giao dịch | ? | ? | ? | — | — | Chưa rõ "giao dịch" là lần khám / lần thu tiền / tương tác cuối; chưa rõ date hay timestamp (Q-35) | read-only | screens.json customer.tableHeaders (`Ngày giao dịch`) | Một phần |
| 15 | `care_staff_id` | Nhân viên chăm sóc | FK staff.id | ? | ? | — | FK staff.id | Chưa rõ quan hệ với `Tele phụ trách` / `Telesale` của web (Q-36); không sửa được trên mobile (brief §7) | read-only | screens.json customer.tableHeaders (`Nhân viên chăm sóc`) | Một phần |
| 16 | `stt` | STT | integer | Số thứ tự dòng | NOT NULL | Theo vị trí trong danh sách | — | Trường suy ra (derived), không lưu DB; reset khi lọc/trang mới | read-only | screens.json customer.tableHeaders (`STT`) | Đủ |
| 17 | `email` | Email | ? | ? | ? | — | — | PII · mobile-only: web không có field email; chuẩn xác thực + độ dài chưa chốt (Q-31). Patient App tự sửa được (brief §7) | text · keyboard email | Brief §7 · IA §5.2 P-52 · Mobile-only | Mobile-only |

## Quan hệ

| Từ thực thể | Kiểu | Đến thực thể | Khoá nối | Ghi chú |
|---|---|---|---|---|
| Khách hàng | n–1 | Chi nhánh | `branch_id` → `branch.id` | Chi nhánh của hồ sơ (bắt buộc chọn chi nhánh theo phiên trên web) |
| Khách hàng | 1–n | Lịch hẹn | `ma_kh` | Tab S-21b; danh sách lịch hẹn web dùng cột `Mã KH` |
| Khách hàng | 1–n | Ca khám | `ma_kh` | Tab S-21d; form ca khám chọn `Bệnh nhân` |
| Khách hàng | 1–n | Đơn thuốc | `ma_kh` | Tab S-21e; form đơn thuốc bắt buộc `Mã khách hàng` |
| Khách hàng | 1–n | Phiếu thu | `ma_kh` | Tab S-21f; form phiếu thu chưa mở được (forms.md §6) |
| Khách hàng | 1–n | Việc CSKH | `ma_kh` | Nhắc hẹn, sau điều trị, sinh nhật, no-show — tab S-21h |
| Khách hàng | 1–n | Khiếu nại | `ma_kh` | Form khiếu nại bắt buộc `Khách hàng` — tab S-21h |
| Khách hàng | n–n | Gói dịch vụ | `ma_kh` + mã gói | Tab S-21c, P-34; cấu trúc tiến trình chưa có (gap-vs-ba M-S3) |
| Khách hàng | 1–1 | Tài khoản Patient App | ? | Chưa tồn tại phía backend (api-notes.md §5) — Q-43 |

## Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-30 | Độ dài tối đa + định dạng của `ma_kh`, `full_name`, `phone`, `address` là gì (maxLength, ký tự cho phép, mask)? | `ma_kh` · `full_name` · `phone` · `address` | Backend/BA |
| Q-31 | Hệ thống trung tâm có field email cho khách hàng không; nếu có thì độ dài + chuẩn xác thực, có bắt buộc không? | `email` | Backend |
| Q-32 | `Hạng` khách hàng có bao nhiêu bậc, tên gọi từng bậc, ai gán, có hiển thị trên mobile không? | `hang` | BA |
| Q-33 | Danh mục `Nguồn KH` gồm những giá trị nào (walk-in / fanpage / giới thiệu / …)? | `nguon_kh` | BA |
| Q-34 | Danh mục `Xã/Phường` lấy từ API nào, có phụ thuộc mã tỉnh không, có cần tải offline không? | `ward` | Backend |
| Q-35 | `Ngày giao dịch` được định nghĩa thế nào (lần khám gần nhất / lần thu tiền gần nhất / tương tác cuối), kiểu date hay timestamp? | `last_transaction_at` | BA |
| Q-36 | `Nhân viên chăm sóc` có cùng một người với `Tele phụ trách` / `Telesale` trên web không, khoá nối tới bảng nào? | `care_staff_id` | BA/backend |
| Q-37 | Ràng buộc DB: trường nào `NOT NULL`; mobile có được bắt buộc thêm SĐT hoặc chặn ngày sinh tương lai/tuổi tối thiểu không? | `full_name` · `phone` · `dob` · `address` | Backend/BA |
| Q-38 | Có cho phép 2 hồ sơ trùng số điện thoại không; SĐT lưu dạng `0xxxxxxxxx` hay `+84…`? | `phone` | Backend |
| Q-39 | Khối `Thông tin chi tiết` trong form web mở ra trống — đó là danh mục trường tuỳ chỉnh theo chi nhánh hay trường bị ẩn; có đưa lên mobile không? | (toàn thực thể) | BA |
| Q-40 | "Phân loại KH" mà brief §7 cho khách xem có phải là `Hạng` không; "phân loại VIP" là trường nào? | `hang` | BA |
| Q-41 | Khoá: `Mã KH` unique toàn hệ thống hay theo chi nhánh; bảng `branch` / `staff` dùng khoá `id` (uuid) hay mã nghiệp vụ? | `ma_kh` · `branch_id` · `created_by` · `care_staff_id` | Backend |
| Q-42 | Hồ sơ khách có trạng thái (đang hoạt động / ngưng / đã xoá mềm) không; danh sách S-20 có lọc trạng thái không? | (toàn thực thể) | BA/backend |
| Q-43 | Khi khách đăng ký Patient App, liên kết tài khoản ↔ hồ sơ nằm ở trường nào, 1 khách có thể có nhiều tài khoản không? | (chưa có trường) | Backend/BA |
