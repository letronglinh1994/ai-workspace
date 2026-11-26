# Lịch hẹn

| Mục | Nội dung |
|---|---|
| Tên thực thể | Lịch hẹn |
| Mã | appointment |
| Module | M-S4 (Đặt lịch / tiếp đón) · M-S2 (Trang chủ) · M-P3 (Đặt lịch) · M-P4 (Lịch của tôi) |
| Màn dùng | S-10 · S-21b · S-23 · S-24 · S-25 · S-40 · S-46 · P-10 · P-20 · P-21 · P-22 · P-23 · P-24 |
| Khoá chính | `id` — web **không có mã lịch hẹn**; IA §3 ghi "nhận diện bằng giờ + khách + bác sĩ". Kiểu khoá chưa xác nhận (Q-44) |
| Quan hệ | n–1 Khách hàng · n–1 Chi nhánh · n–1 Nhân viên (bác sĩ) · n–1 Nhân viên (KTV) · n–1 Nhân viên (Tele) · n–n Dịch vụ (dịch vụ quan tâm) · 0–1 Ca khám |
| Mức đủ | Một phần — 38% trường Đủ (8/21) · 10 trường Một phần · 2 trường `[?]` · 1 mobile-only. Lý do: danh sách web 0 dòng nên **bộ trạng thái** (thiếu enum) và **danh mục Nguồn lịch hẹn** chưa có giá trị thật; khoá bảng `branch`/`staff`/`service` chưa xác nhận; cột `Bác sĩ/Tư vấn` gộp 2 vai trò |

> **Cách đọc bảng:** `Kiểu = ?` nghĩa là **chưa có bằng chứng** về kiểu/độ dài — không suy diễn `varchar(n)`. Mỗi `?` đều có mã `Q-xx` ở cột `Kiểm tra` hoặc `Trạng thái`, chi tiết ở `index.md` §4. `Control UI` có `*` = bắt buộc **ở giao diện** (không đồng nghĩa `NOT NULL` ở DB). Mã `IA Q-xx` là câu hỏi đã có trong `IA-Architecture.md` §9 (không tạo lại).

## Trường

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `id` | Khoá lịch hẹn | ? | ? | NOT NULL | Hệ thống sinh | unique | Web không hiển thị khoá; bảng lịch hẹn không có cột mã (IA §3) → kiểu `uuid`/`bigint` chưa xác nhận (Q-44) | read-only (không hiện) | IA §3 · api-notes.md §3 (`crm/appointment`) | [?] Q-44 |
| 2 | `status` | Trạng thái | enum(trang_thai_lich_hen) | 1 giá trị | ? | ? — brief §7 nói lịch do khách đặt ở trạng thái "Chờ xác nhận" (IA Q-04), nhưng trạng thái này **chưa thấy trên web** | ? — cột `Trạng thái` có nhưng 0 dòng; **thiếu toàn bộ enum giá trị**; bộ trạng thái chính thức là câu IA Q-04 (IA §9 #1) | Thanh trạng thái web đếm theo trạng thái (`Tất cả 0`); S-23 lọc theo trạng thái; P-20 chia tab Sắp tới / Đã qua / Đã huỷ dựa vào trường này | chip · filter | screens.json appointment.tableHeaders (`Trạng thái`) · enums.md (Chưa lấy được) · IA §9 #1 · Brief §7 | Một phần |
| 3 | `appointment_date` | Ngày hẹn | date | dd/MM/yyyy | ? | — | — | Panel chọn ngày có nút nhảy nhanh `Hôm nay`; có chặn ngày quá khứ không chưa rõ (IA Q-03) | date* | forms.md §2 (`Ngày hẹn`, panel `CHỌN NGÀY HẸN`) | Đủ |
| 4 | `start_time` | Giờ hẹn | time | HH:mm (24h) | ? | — | `06:00` · `08:00` · `08:30` · `09:00` · `09:30` · `10:00` · `10:30` · `11:00` · `11:30` · `12:00` · `12:30` · `13:00` · `13:30` · `14:00` · `14:30` · `15:00` · `15:30` · `16:00` · `16:30` · `17:00` · `17:30` · `18:00` · `18:30` · `19:00` · `19:30` · `20:00` · `20:30` · `21:00` | 27 mốc là danh sách chọn nhanh; form web còn cho nhập giờ tự do (input `time`) → quy tắc chặn ngoài danh sách + khung giờ kín chưa có API (IA Q-03) | time · grid slot | forms.md §2 (`CHỌN GIỜ HẸN`) · enums.md (Giờ hẹn có thể chọn) | Đủ |
| 5 | `time_display` | Thời gian | text | `HH:mm · dd/MM/yyyy` | NOT NULL | Suy ra | — | Trường suy ra (derived) từ `start_time` + `appointment_date`; web gộp 1 cột `Thời gian` | read-only | screens.json appointment.tableHeaders (`Thời gian`) | Đủ |
| 6 | `duration_min` | Thời lượng | enum(thoi_luong_hen) | 1 giá trị | ? | Theo dịch vụ — mobile không bắt người dùng chọn (forms.md §2) | `15 phút` · `30 phút` · `60 phút` · `90 phút` · `120 phút` | Dropdown web có lẫn `Chăm sóc da` / `Làm đẹp` do **lỗi component dùng chung** — không phải giá trị hợp lệ, không copy sang mobile (enums.md cảnh báo) | select | forms.md §2 · enums.md (Thời lượng hẹn) | Đủ |
| 7 | `appointment_type` | Loại lịch hẹn | enum(loai_lich_hen) | 1 giá trị | ? | — | `Tư vấn` · `Điều trị` | Nhãn web là `Lịch hẹn` (radio `appointment_type`); mobile đổi nhãn thành `Loại lịch hẹn` để không trùng tên màn S-23/S-24 | radio | forms.md §2 · enums.md (Loại lịch hẹn) | Đủ |
| 8 | `customer_id` | Khách hàng | FK customer.ma_kh | `KH` + 6 số (theo `ma_kh`) | ? | — | FK customer.ma_kh — chọn qua `Chọn khách hàng`, tự điền Mã KH + Họ tên + Điện thoại | 1 lịch hẹn đúng 1 khách; kiểu khoá `ma_kh` chưa xác nhận (Q-30); web không đánh dấu bắt buộc nhưng form không lưu được nếu chưa chọn khách | search* · autofill | forms.md §2 · forms.md §8 · screens.json appointment.tableHeaders (`Mã KH`, `Khách hàng`) | Một phần |
| 9 | `branch_id` | Chi nhánh | FK branch.id | ? | ? | Chi nhánh phiên đang chọn | FK branch.id (2 giá trị khảo sát: `Phòng khám da liễu ABC` · `Nhà Thuốc ABC`) | Khoá bảng chi nhánh chưa xác nhận (Q-41); nhân viên thuộc nhiều cơ sở phải chọn chi nhánh trước (modal `Khởi tạo`) | select* | forms.md §2 · enums.md (Chi nhánh) · api-notes.md §4 | Một phần |
| 10 | `doctor_id` | Bác sĩ | FK staff.id | ? | ? | — | FK staff.id (2 giá trị khảo sát: `Trần Văn Anh` · `Vũ Thanh Bình`) | Cột web `Bác sĩ/Tư vấn` gộp 2 vai trò — chưa rõ khi nào hiển thị tư vấn viên thay bác sĩ (Q-45); khoá bảng staff chưa xác nhận (Q-41) | searchable | forms.md §2 · enums.md (Bác sĩ) | Một phần |
| 11 | `assistant_id` | KTV/Phụ tá | FK staff.id | ? | ? | — | FK staff.id (`Vũ Văn Hải`) | Không bắt buộc trên web; khoá bảng staff chưa xác nhận (Q-41) | searchable | forms.md §2 · enums.md (KTV/Phụ tá) | Một phần |
| 12 | `consultant_id` | Tele phụ trách | FK staff.id | ? | ? | — | FK staff.id (`Đỗ Thị Huệ`, dropdown `Chọn tư vấn viên`) | Web hiển thị cột `Telesale` — có cùng một người với `Tele phụ trách` không (Q-45, Q-36) | searchable | forms.md §2 · screens.json appointment.tableHeaders (`Telesale`) · glossary §1 | Một phần |
| 13 | `source` | Nguồn lịch hẹn | enum(nguon_lich_hen) | 1 giá trị | ? | — | ? — dropdown trống khi khảo sát, chưa có giá trị nào (Q-46) | Patient App đặt lịch phải sinh một giá trị nguồn tương ứng (brief §7); hiện chưa có giá trị để map | select | forms.md §2 · screens.json appointment.tableHeaders (`Nguồn`) · enums.md (Chưa lấy được) | [?] Q-46 |
| 14 | `service_interest` | Dịch vụ quan tâm | array<?> | nhiều giá trị | ? | — | ? — chỉ thấy 2 gợi ý `Chăm sóc da` · `Làm đẹp`; danh mục đầy đủ + khoá bảng dịch vụ chưa có (Q-47) | Multi-select trên web; mobile nên giới hạn 1–2 dịch vụ (chưa chốt); bỏ các giá trị rác do lỗi component | multi-select · chip | forms.md §2 · enums.md (Dịch vụ gợi ý · Dữ liệu lẫn) | Một phần |
| 15 | `note` | Ghi chú | text | ? | ? | — | — | Web textarea; mẫu câu `@` chỉ có ở ca khám/đơn thuốc, lịch hẹn không có; độ dài DB chưa rõ (Q-48); P-22 dùng trường này cho "ghi chú triệu chứng" của khách | textarea | forms.md §2 · screens.json appointment.tableHeaders (`Ghi chú`) | Một phần |
| 16 | `cancel_reason` | Lý do huỷ | text | ? | ? | — | — | Mobile-only: web không có trường này. P-24 yêu cầu nhập lý do + xác nhận; có bắt buộc không + có danh mục lý do không chưa chốt (IA Q-11) | textarea* | Brief §7 · IA §5.2 P-24 · Mobile-only | Mobile-only |
| 17 | `created_at` | Ngày tạo | timestamp | dd/MM/yyyy HH:mm | ? | Thời điểm tạo | — | Sắp xếp danh sách mặc định theo ngày hẹn (S-23), không theo ngày tạo — khác `/customer` | read-only | screens.json appointment.tableHeaders (`Ngày tạo`) | Đủ |
| 18 | `created_by` | Người tạo | FK staff.id | ? | ? | Người đăng nhập | FK staff.id | Khoá bảng staff chưa xác nhận (Q-41); ẩn với vai trò không có quyền xem hồ sơ (IA §6) | read-only | screens.json appointment.tableHeaders (`Người tạo`) | Một phần |
| 19 | `updated_at` | Ngày sửa | timestamp | dd/MM/yyyy HH:mm | ? | — | — | Dùng để phát hiện lệch dữ liệu khi 2 người sửa cùng lịch (cần chốt cách xử lý — IA Q-03) | read-only | screens.json appointment.tableHeaders (`Ngày sửa`) | Đủ |
| 20 | `updated_by` | Người sửa | FK staff.id | ? | ? | — | FK staff.id | Khoá bảng staff chưa xác nhận (Q-41) | read-only | screens.json appointment.tableHeaders (`Người sửa`) | Một phần |
| 21 | `stt` | STT | integer | Số thứ tự dòng | NOT NULL | Theo vị trí trong danh sách | — | Trường suy ra (derived), không lưu DB; reset khi lọc/trang mới | read-only | screens.json appointment.tableHeaders (`#`) | Đủ |

**Ngoài phạm vi thực thể:** cột `Địa chỉ` trên danh sách lịch hẹn là đọc từ Khách hàng (`customer.address`), không lưu bản sao trên lịch hẹn — không thấy bằng chứng lưu snapshot. Cột `Khách hàng` / `Điện thoại` / `Mã KH` cũng đọc từ Khách hàng.

## Quan hệ

| Từ thực thể | Kiểu | Đến thực thể | Khoá nối | Ghi chú |
|---|---|---|---|---|
| Lịch hẹn | n–1 | Khách hàng | `customer_id` → `customer.ma_kh` | Khách có thể đổi; form web cho chọn lại khách trước khi lưu |
| Lịch hẹn | n–1 | Chi nhánh | `branch_id` → `branch.id` | Đa chi nhánh: 1 danh sách có thể chọn nhiều cơ sở (api-notes §4) |
| Lịch hẹn | n–1 | Nhân viên (bác sĩ) | `doctor_id` → `staff.id` | Bác sĩ khám / tư vấn |
| Lịch hẹn | n–1 | Nhân viên (KTV) | `assistant_id` → `staff.id` | Không bắt buộc |
| Lịch hẹn | n–1 | Nhân viên (Tele) | `consultant_id` → `staff.id` | Web gọi là `Telesale` ở cột danh sách |
| Lịch hẹn | n–n | Dịch vụ | `service_interest[]` → `service.id` | Chưa có bảng dịch vụ + khoá (Q-47) |
| Lịch hẹn | 0–1 | Ca khám | ? | **Chưa có khoá nối**: form tạo ca khám không có field lịch hẹn, ca khám cũng không có cột lịch hẹn (Q-57) |
| Lịch hẹn | 1–n | Việc CSKH | ? | Nhắc hẹn / no-show là **Việc CSKH** hay trạng thái của lịch hẹn — chưa chốt (Q-49) |

## Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-44 | Khoá của lịch hẹn / ca khám / đơn thuốc / phiếu thu dùng `uuid` hay mã nghiệp vụ; mã sinh theo quy tắc nào, unique toàn hệ thống hay theo chi nhánh? | `id` | Backend/BA |
| Q-45 | Cột `Bác sĩ/Tư vấn` của web gộp 2 vai trò — điều kiện hiển thị thế nào; `Telesale` và `Tele phụ trách` có phải một trường/người không? | `doctor_id` · `consultant_id` | BA |
| Q-46 | Danh mục `Nguồn lịch hẹn` gồm giá trị nào (có trùng `Nguồn KH` không); lịch khách tự đặt qua Patient App sinh nguồn gì? | `source` | BA |
| Q-47 | Danh mục dịch vụ đầy đủ (ngoài `Chăm sóc da`, `Làm đẹp`), khoá bảng dịch vụ, và `Dịch vụ quan tâm` là chọn từ danh mục hay nhập tự do (1 lịch chọn được nhiều dịch vụ)? | `service_interest` | BA/backend |
| Q-48 | Độ dài tối đa (DB) + quy tắc của các trường ghi chú: `Ghi chú` lịch hẹn, `Ghi chú trước khám`, `Chẩn đoán`, `Kết luận`, `Lời dặn bác sĩ`, `Ghi chú` đơn thuốc, `Ghi chú` phiếu thu? | `note` · `pre_exam_note` · `diagnosis` · `conclusion` · `doctor_advice` | Backend |
| Q-49 | "Đã đến / Không đến / Đã nhắc" là trạng thái của lịch hẹn hay là Việc CSKH riêng; màn S-46 (khách hẹn không đến) lấy dữ liệu từ đâu? | `status` | BA |
| Q-30 | Độ dài + định dạng `ma_kh` (đã hỏi ở pilot) — ảnh hưởng ô chọn khách trên lịch hẹn | `customer_id` | Backend/BA |
| Q-36 | `Tele phụ trách` có trùng `Nhân viên chăm sóc` của hồ sơ khách không? | `consultant_id` | BA/backend |
| Q-41 | Bảng `branch` / `staff` dùng khoá `id` (uuid) hay mã nghiệp vụ? | `branch_id` · `doctor_id` · `assistant_id` · `consultant_id` · `created_by` · `updated_by` | Backend |
| IA Q-03 | Khung giờ trống/kín lấy từ đâu, có API slot; chặn trùng bác sĩ / trùng khách thế nào? | `start_time` · `appointment_date` · `updated_at` | Backend |
| IA Q-04 | Bộ trạng thái lịch hẹn chính thức (có "Chờ xác nhận" như brief §7 không)? | `status` | BA |
| IA Q-11 | Khung giờ cho phép đổi/huỷ; lý do huỷ có danh mục không, có bắt buộc không? | `cancel_reason` · `status` | BA |
