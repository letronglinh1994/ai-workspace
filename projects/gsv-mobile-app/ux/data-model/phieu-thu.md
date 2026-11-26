# Phiếu thu

| Mục | Nội dung |
|---|---|
| Tên thực thể | Phiếu thu |
| Mã | payment_voucher |
| Module | M-S7 (Thanh toán / thu nhanh) · M-S3 (tab Thanh toán) · M-P8 (Thanh toán của tôi) |
| Màn dùng | S-21f · S-50 · S-51 · S-52 · P-40 · P-41 |
| Khoá chính | `ma_phieu` — mã nghiệp vụ `Mã phiếu` (IA §3); quy tắc sinh mã + kiểu chưa xác nhận (Q-44) |
| Quan hệ | n–1 Khách hàng · n–1 Chi nhánh · n–1 Loại phiếu thu · 1–n Dòng thu (chưa xác nhận) · n–1 Ca khám / Đơn thuốc / Gói dịch vụ (chưa có khoá nối) |
| Mức đủ | Một phần — 20% trường Đủ (3/15) · 7 trường Một phần · 5 trường `[?]`. Lý do: **form phiếu thu chưa mở được** (`/fin-receipt` chỉ hiện form sau khi chọn khách — forms.md §6), nên `Nội dung`, `Hình thức thu`, `Chi tiết hình thức thu`, `Loại` chưa có giá trị thật; chỉ có tên cột từ 2 báo cáo danh sách |

> **Cách đọc bảng:** `Kiểu = ?` nghĩa là **chưa có bằng chứng** về kiểu/độ dài — không suy diễn `varchar(n)`. Mỗi `?` đều có mã `Q-xx` ở cột `Kiểm tra` hoặc `Trạng thái`, chi tiết ở `index.md` §4. `Control UI` có `*` = bắt buộc **ở giao diện**. Tiền là dữ liệu tài chính — không suy ra công thức khi chưa chốt.

## Trường

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `ma_phieu` | Mã phiếu | ? | ? | NOT NULL | Hệ thống sinh | unique | Quy tắc sinh mã + unique toàn hệ thống hay theo chi nhánh chưa rõ (Q-44); IA §3 xác định đây là định danh hiển thị của phiếu thu | read-only | screens.json fin-receipt-report.tableHeaders (`Mã phiếu`) · IA §3 | [?] Q-44 |
| 2 | `status` | Trạng thái | enum(trang_thai_phieu_thu) | 1 giá trị | ? | — | `Tạo mới` · `Hoàn thành` · `Nộp thiếu` | Lấy từ filter màn Tổng hợp phiếu thu; web **không có luồng chuyển trạng thái** trên màn đã khảo sát (0 dòng) → điều kiện chuyển trạng thái chưa có (Q-53) | chip · filter | enums.md (Trạng thái phiếu thu) · screen-inventory.md §8 | Đủ |
| 3 | `customer_id` | Khách hàng | FK customer.ma_kh | `KH` + 6 số (theo `ma_kh`) | ? | — | FK customer.ma_kh | Web: form phiếu thu chỉ hiện **sau khi chọn khách** (`Tìm kiếm họ tên, số điện thoại,...`) → khách là bắt buộc trên luồng tạo; kiểu khoá `ma_kh` chưa xác nhận (Q-30) | search* · autofill | forms.md §6 · screens.json fin-receipt-report.tableHeaders (`Khách hàng`) | Một phần |
| 4 | `branch_id` | Chi nhánh | FK branch.id | ? | ? | Chi nhánh phiên đang chọn | FK branch.id (2 giá trị khảo sát: `Phòng khám da liễu ABC` · `Nhà Thuốc ABC`) | Khoá bảng chi nhánh chưa xác nhận (Q-41); mobile thu nhanh luôn thu theo chi nhánh phiên | read-only · chip | screens.json fin-receipt-report.tableHeaders (`Chi nhánh`) | Một phần |
| 5 | `content` | Nội dung | ? | ? | ? | — | ? — là text mô tả hay danh sách khoản thu; form chưa mở được (Q-53) | Nếu là danh sách khoản thì phải tách bảng dòng thu → ảnh hưởng cả wireframe S-51 | textarea / list | screens.json fin-receipt-report.tableHeaders (`Nội dung`) | [?] Q-53 |
| 6 | `total_amount` | Tổng số tiền | decimal(12,0) | 0–…, đơn vị `đ` | ? | — | — | Trường suy ra (derived) = tổng các dòng thu (nếu có bảng dòng) — chưa chốt (Q-53) | read-only | screens.json fin-receipt-report.tableHeaders (`Tổng số tiền`) | Một phần |
| 7 | `due_amount` | Phải thu | decimal(12,0) | 0–…, đơn vị `đ` | ? | — | — | Nguồn của "phải thu" (ca khám / chỉ định / gói dịch vụ) chưa rõ (Q-52, Q-53); S-50 hiển thị theo khoản hàng | read-only | screens.json fin-pending.tableHeaders (`Phải thu`) · screen-inventory.md §6 | Một phần |
| 8 | `paid_amount` | Đã thu | decimal(12,0) | 0–…, đơn vị `đ` | ? | — | — | Thu nhanh trên mobile ghi vào đây khi xác nhận; quy tắc thu một phần → `Nộp thiếu` chưa chốt (Q-53); số tiền mặt/CK/QR khớp nhau chưa rõ | number* · number pad | screens.json fin-pending.tableHeaders (`Đã thu`) · Brief §6.2 | Một phần |
| 9 | `remaining_amount` | Còn lại | decimal(12,0) | 0–…, đơn vị `đ` | ? | — | — | Trường suy ra (derived) = `due_amount` − `paid_amount`; có làm tròn / cho âm (thu thừa) không chưa rõ (Q-53) | read-only · chip | screens.json fin-pending.tableHeaders (`Còn lại`) | Một phần |
| 10 | `payment_method` | Hình thức thu | enum(hinh_thuc_thu) | 1 giá trị | ? | — | ? — danh mục **trống**: web chỉ có tên cột; brief §6.2 gợi ý tiền mặt / chuyển khoản / QR nhưng chưa phải danh mục chuẩn của hệ thống (Q-54) | Không tự đặt 3 giá trị theo brief — chờ danh mục backend | select* | screens.json fin-receipt-report.tableHeaders (`Hình thức thu`) · enums.md (Chưa lấy được) · Brief §6.2 | [?] Q-54 |
| 11 | `payment_method_detail` | Chi tiết hình thức thu | ? | ? | ? | — | ? — là số tài khoản / mã giao dịch / ngân hàng, hay free text; chưa rõ (Q-54) | Có bắt buộc khi hình thức ≠ tiền mặt không chưa rõ (Q-54) | text | screens.json fin-receipt-report.tableHeaders (`Chi tiết hình thức thu`) | [?] Q-54 |
| 12 | `voucher_type` | Loại | ? | ? | ? | — | ? — cột `Loại` ở Chờ thu phí có 0 dòng; hệ thống có resource `fin/payment-voucher-type` nhưng giá trị chưa có (Q-55) | Ảnh hưởng badge/loại phiếu trên S-50, P-40 | select · chip | screens.json fin-pending.tableHeaders (`Loại`) · api-notes.md §3 | [?] Q-55 |
| 13 | `note` | Ghi chú | text | ? | ? | — | — | Độ dài DB chưa rõ (Q-48); có in/chia sẻ lên biên nhận điện tử không chưa chốt (IA Q-14) | textarea | screens.json fin-receipt-report.tableHeaders (`Ghi chú`) | Một phần |
| 14 | `created_at` | Ngày tạo | timestamp | dd/MM/yyyy HH:mm | ? | Thời điểm tạo | — | Màn Tổng hợp phiếu thu lọc + sắp xếp theo ngày tạo; đối soát cuối ngày dựa vào trường này (brief §6.2) | read-only | screens.json fin-receipt-report.tableHeaders (`Ngày tạo`) | Đủ |
| 15 | `stt` | STT | integer | Số thứ tự dòng | NOT NULL | Theo vị trí trong danh sách | — | Trường suy ra (derived), không lưu DB | read-only | screens.json fin-receipt-report.tableHeaders (`#`) | Đủ |

**Ngoài phạm vi thực thể / chưa xác nhận** — **không** tạo trường vì thuộc báo cáo tổng hợp, chưa biết có nằm trên phiếu thu hay không (Q-53):

- Cột dòng hàng của `/fin-pending`: `Mã hàng` · `Tên hàng` · `NV Tư vấn` · `NV Hỗ trợ` · `ĐVT` · `SL` · `Đơn giá` · `Thành tiền` · `% CK` · `Tiền CK` — đây là **báo cáo chi tiết chưa thu tiền** (mỗi dòng = 1 khoản hàng), chưa phải cấu trúc của 1 phiếu thu.
- Cột `Mã` / `Họ tên` / `Điện thoại` / `Địa chỉ` trong các danh sách là đọc từ Khách hàng, không lưu bản sao trên phiếu.
- `Người tạo` / `Người sửa`: **không thấy** trên 2 màn phiếu thu đã khảo sát → không có bằng chứng, không tạo trường.
- Biên nhận điện tử (S-52): chưa có trường/hành vi nào trên web — chờ IA Q-14.

## Quan hệ

| Từ thực thể | Kiểu | Đến thực thể | Khoá nối | Ghi chú |
|---|---|---|---|---|
| Phiếu thu | n–1 | Khách hàng | `customer_id` → `customer.ma_kh` | Bắt buộc trên luồng tạo (chọn khách trước) |
| Phiếu thu | n–1 | Chi nhánh | `branch_id` → `branch.id` | Mọi báo cáo thu phí lọc theo chi nhánh |
| Phiếu thu | n–1 | Loại phiếu thu | `voucher_type` → ? | Resource `fin/payment-voucher-type` có tồn tại nhưng chưa có giá trị (Q-55) |
| Phiếu thu | 1–n | Dòng thu | ? | Chưa xác nhận có bảng dòng (Q-53) |
| Phiếu thu | n–1 | Ca khám | ? | `Đã TT` của ca khám cần nguồn phiếu thu — chưa rõ khoá nối (Q-52) |
| Phiếu thu | n–1 | Gói dịch vụ | ? | Thu theo gói/liệu trình chưa thấy trên màn đã khảo sát (Q-53) |
| Phiếu thu | 1–1 | Biên nhận điện tử | ? | S-52 chưa có dữ liệu (IA Q-14) |

## Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-44 | Khoá của lịch hẹn / ca khám / đơn thuốc / phiếu thu dùng `uuid` hay mã nghiệp vụ; mã sinh theo quy tắc nào, unique toàn hệ thống hay theo chi nhánh? | `ma_phieu` | Backend/BA |
| Q-48 | Độ dài tối đa (DB) + quy tắc của trường `Ghi chú` phiếu thu? | `note` | Backend |
| Q-53 | Phiếu thu có bảng dòng thu riêng không (`Mã hàng` · `Tên hàng` · `ĐVT` · `SL` · `Đơn giá` · `Thành tiền` · `% CK` · `Tiền CK`); `Nội dung` là text hay danh sách khoản; phiếu gắn với khoản nào (ca khám / đơn thuốc / gói); `Còn lại` có cho âm không; điều kiện chuyển `Tạo mới → Hoàn thành / Nộp thiếu`? | `content` · `total_amount` · `remaining_amount` · `status` | Backend/BA |
| Q-54 | Danh mục `Hình thức thu` chuẩn của hệ thống gồm giá trị nào (tiền mặt / chuyển khoản / QR / ví?); `Chi tiết hình thức thu` lưu gì; thu nhanh trên mobile được dùng những hình thức nào? | `payment_method` · `payment_method_detail` | BA/backend |
| Q-55 | `Loại` phiếu thu (và `fin/payment-voucher-type`) là gì, có những giá trị nào, ảnh hưởng hiển thị gì trên S-50 / P-40? | `voucher_type` | BA/backend |
| Q-52 | Công thức tiền: `Phải thu` − `Đã thu` = `Còn lại` đúng không; `Đã TT` của ca khám lấy từ phiếu thu nào, 1 ca khám có nhiều phiếu thu? | `due_amount` · `paid_amount` · `remaining_amount` | BA/backend |
| Q-30 | Độ dài + định dạng `ma_kh` (đã hỏi ở pilot) — ảnh hưởng ô chọn khách | `customer_id` | Backend/BA |
| Q-41 | Bảng `branch` dùng khoá `id` (uuid) hay mã nghiệp vụ? | `branch_id` | Backend |
| IA Q-14 | Có làm thu nhanh ở MVP không; biên nhận điện tử (S-52) gồm những gì? | `note` · (S-52) | BA |
