# Việc CSKH

| Mục | Nội dung |
|---|---|
| Tên thực thể | Việc CSKH |
| Mã | care_task |
| Module | M-S5 (CSKH) · M-S2 (Trang chủ — thẻ việc cần làm) · M-P10 (đầu ra phía khách) |
| Màn dùng | S-10 · S-21h · S-40 · S-41 · S-44 · S-45 · S-46 · P-10 |
| Khoá chính | `id` — web **không có mã việc CSKH**; mỗi loại việc là một màn riêng (4 màn) nên chưa rõ chung 1 bảng hay 4 bảng (Q-60) |
| Quan hệ | n–1 Khách hàng · 0–1 Lịch hẹn · n–1 Dịch vụ · n–1 Chi nhánh · n–1 Nhân viên (người nhắc) · n–1 Nhân viên (người xử lý) · loại việc "Xử lý khiếu nại" dùng thực thể Khiếu nại |
| Mức đủ | Một phần — 14% trường Đủ (3/21) · 11 trường Một phần · 4 Mobile-only · 3 trường `[?]`. Lý do: 4 màn CSKH đều **0 dòng dữ liệu** → cột `Trạng thái`, `Xử lý`, `Nguồn nhắc lịch` chỉ có tên, không có giá trị; `/care` không có cột nào (bố cục 2 panel); mobile phải tự gộp thành 1 worklist nên `task_type` là khái niệm mới; danh mục kết quả chăm sóc chưa có (IA Q-17) |

> **Cách đọc bảng:** `Kiểu = ?` nghĩa là **chưa có bằng chứng** về kiểu/độ dài — không suy diễn `varchar(n)`. Mỗi `?` đều có mã `Q-xx` ở cột `Kiểm tra` hoặc `Trạng thái`, chi tiết ở `index.md` §4. `Control UI` có `*` = bắt buộc **ở giao diện** (không đồng nghĩa `NOT NULL` ở DB). Mã `IA Q-xx` là câu hỏi đã có trong `IA-Architecture.md` §9 (không tạo lại).
> **Đối tượng:** mọi trường ở đây thuộc **worklist CSKH nội bộ (Staff App)**; phía khách chỉ đọc đầu ra (push/trung tâm thông báo), không sinh việc.

## Trường

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `id` | Khoá việc CSKH | ? | ? | NOT NULL | Hệ thống sinh | unique | Web không hiển thị khoá, không có cột mã; 4 màn CSKH là 4 danh sách rời, chưa rõ mô hình bảng (Q-60) | read-only (không hiện) | IA §3 (Việc CSKH là 1 nhánh của Khách hàng) · screens.json reminder/missed-appointment tableHeaders | [?] Q-60 |
| 2 | `task_type` | Loại việc | enum(care_task_type) | 1 giá trị | NOT NULL | `Nhắc hẹn` | `Nhắc hẹn` · `Chăm sóc sau điều trị` · `Khách hẹn không đến` · `Sinh nhật` | Mobile-only: web không có cột loại việc, mỗi loại là một màn; loại thứ 5 "Xử lý khiếu nại" (brief §6) dùng thực thể Khiếu nại — Q-60 | segmented · filter | Brief §6 (CSKH 5 loại việc) · modules.md §3 (5 danh sách rời → 1 worklist) · IA §4.2 S-40 | Mobile-only |
| 3 | `status` | Trạng thái | enum(trang_thai_viec_cskh) | 1 giá trị | ? | ? — brief §6 nói "đánh dấu đã chăm sóc" nhưng web 0 dòng, chưa có giá trị nào | ? — cột `Trạng thái` tồn tại nhưng **0 dòng**; bộ giá trị chính thức chưa có (Q-61) | S-40 chia nhóm hôm nay / quá hạn theo trường này; đếm trên thẻ Trang chủ `S-10` | chip · filter | screens.json reminder.tableHeaders (`Trạng thái`) · screens.json holiday.tableHeaders (`Trạng thái`) · enums.md (Chưa lấy được) · Brief §6 | Một phần |
| 4 | `customer_id` | Khách hàng | FK customer.ma_kh | Theo `ma_kh` (`KH` + 6 số) | ? | — | FK customer.ma_kh | Mọi dòng web đều có `Mã KH` + `Điện thoại` (đọc từ Khách hàng); kiểu khoá `ma_kh` chưa xác nhận (Q-30) | search · autofill | screens.json reminder.tableHeaders (`Khách hàng`, `Mã KH`) · glossary §1 | Một phần |
| 5 | `appointment_id` | Lịch hẹn | FK appointment.id | ? | NULL | — | FK appointment.id | Cột `Lịch hẹn` có ở Nhắc hẹn + Khách hẹn không đến, không có ở Sinh nhật → cho phép rỗng; khoá lịch hẹn chưa xác nhận (Q-44) | read-only | screens.json reminder.tableHeaders (`Lịch hẹn`) · screens.json missed-appointment.tableHeaders (`Lịch hẹn`) | Một phần |
| 6 | `care_type` | Loại chăm sóc | enum(care_type) | 1 giá trị | ? | — | `Chăm sóc` · `Điều trị` | Chỉ có ở màn Chăm sóc sau điều trị; `Loại` ở Nhắc hẹn có phải cùng trường này không — Q-63 | segmented · select | enums.md (Chăm sóc sau điều trị — loại) · screens.json care (dropdown `Điều trị`) | Đủ |
| 7 | `care_interval` | Khoảng chăm sóc | enum(care_interval) | 1 giá trị | ? | — | `1 ngày` · `7 ngày` · `1 tháng` | Chưa rõ là **thuộc tính lưu** của việc (mốc chăm sóc sau N ngày) hay chỉ là bộ lọc tính từ ngày điều trị (Q-62) | segmented · filter | enums.md (Chăm sóc sau điều trị — khoảng) · screens.json care (nút `1 ngày`) | Một phần |
| 8 | `care_date` | Ngày chăm sóc | ? | ? | ? | — | — | Màn `/care` lọc `Từ ngày` – `Đến ngày` nhưng không có cột ngày; chưa rõ là ngày dự kiến hay ngày thực hiện, kiểu `date` hay `timestamp` (Q-62) | date · read-only | screens.json care (placeholders `Từ ngày`, `Đến ngày`) · screen-inventory.md §10 | Một phần |
| 9 | `service_id` | Dịch vụ | FK service.id | ? | ? | — | FK service.id (gợi ý khảo sát: `Chăm sóc da` · `Làm đẹp`) | Danh mục dịch vụ + khoá bảng chưa có (Q-47); cột `Dịch vụ` chỉ có ở Nhắc hẹn / Khách hẹn không đến | searchable | screens.json reminder.tableHeaders (`Dịch vụ`) · enums.md (Dịch vụ gợi ý) | Một phần |
| 10 | `branch_id` | Chi nhánh | FK branch.id | ? | ? | Chi nhánh phiên đang chọn | FK branch.id (2 giá trị khảo sát: `Phòng khám da liễu ABC` · `Nhà Thuốc ABC`) | Mọi màn CSKH lọc theo chi nhánh (đa chi nhánh); khoá bảng chi nhánh chưa xác nhận (Q-41, Q-83) | selector · filter | screens.json reminder.tableHeaders (`Chi nhánh`) · api-notes.md §4 · enums.md (Chi nhánh) | Một phần |
| 11 | `note` | Ghi chú | text | ? | ? | — | — | Độ dài DB chưa rõ (Q-48); khác `remind_note` thế nào — Q-64 | textarea | screens.json reminder.tableHeaders (`Ghi chú`) | Một phần |
| 12 | `remind_note` | Ghi chú nhắc hẹn | text | ? | ? | — | — | Cột riêng của màn Nhắc hẹn; độ dài + có mẫu câu nhanh không (Q-64) | textarea · chip `Mẫu câu` | screens.json reminder.tableHeaders (`Ghi chú nhắc hẹn`) · forms.md §8 (mẫu câu `@`) | Một phần |
| 13 | `remind_source` | Nguồn nhắc lịch | enum(nguon_nhac_lich) | 1 giá trị | ? | — | ? — cột tồn tại, **0 dòng**, danh mục chưa có (Q-65) | Không được tự đặt giá trị (Zalo/SMS…) khi chưa chốt | select · read-only | screens.json reminder.tableHeaders (`Nguồn nhắc lịch`) · enums.md (Chưa lấy được) | [?] Q-65 |
| 14 | `remind_date` | Ngày nhắc | date | dd/MM/yyyy | ? | — | — | S-40 sắp xếp nhóm "quá hạn" theo trường này | date · read-only | screens.json reminder.tableHeaders (`Ngày nhắc`) · screen-inventory.md §9 | Đủ |
| 15 | `remind_by` | Người nhắc | FK staff.id | ? | ? | Người đăng nhập | FK staff.id (khảo sát: `BS CK1 Trần Văn Anh`) | Khoá bảng nhân viên chưa xác nhận (Q-41, Q-81); ẩn với vai trò không có quyền CSKH (IA §6) | read-only | screens.json reminder.tableHeaders (`Người nhắc`) | Một phần |
| 16 | `process_status` | Xử lý | enum(xu_ly_viec_cskh) | 1 giá trị | ? | — | ? — cột `Xử lý` có ở cả 4 màn nhưng **0 dòng**; enums.md ghi "không có dữ liệu" (Q-61) | Phân biệt với `status` (2 cột cùng tồn tại trên web) hay gộp làm một? — Q-61 | chip · action | screens.json reminder.tableHeaders (`Xử lý`) · screens.json holiday.tableHeaders (`Xử lý`) · enums.md (Chưa lấy được) | [?] Q-61 |
| 17 | `handler_id` | Người xử lý | FK staff.id | ? | ? | — | FK staff.id | Chỉ màn Sinh nhật có cột `Người xử lý`; 3 màn còn lại dùng `Người nhắc` — có phải cùng một trường (Q-61) | read-only | screens.json holiday.tableHeaders (`Người xử lý`) | Một phần |
| 18 | `channel` | Kênh liên hệ | enum(kenh_lien_he) | 1 giá trị | ? | — | `Gọi điện` · `Zalo` · `SMS` | Mobile-only: web là desktop, không có hành vi gọi/nhắn; brief §6 yêu cầu gọi/nhắn ngay trên danh sách — có lưu kênh đã dùng thành trường không (Q-68) | action sheet · chip | Brief §6 (gọi/nhắn Zalo/SMS) · IA §4.4 (quay lại đúng dòng sau khi gọi) | Mobile-only |
| 19 | `call_result` | Kết quả chăm sóc | ? | ? | ? | — | ? — danh mục kết quả cuộc gọi **chưa có** (IA Q-17) | Mobile-only: web không có ở cả 5 màn (gap-vs-ba M-S5); chưa chốt số giá trị + có bắt buộc khi đánh dấu xong (Q-66) | select · chip nhanh | Brief §6 (ghi nhận kết quả cuộc gọi ngay sau khi gọi) · IA §9 #7 (IA Q-17) · gap-vs-ba.md M-S5 | Mobile-only |
| 20 | `care_done_at` | Thời điểm chăm sóc xong | timestamp | dd/MM/yyyy HH:mm | ? | — | — | Mobile-only: "đánh dấu đã chăm sóc" (brief §6) — ghi vào cột này hay vào `status`/`process_status`, có lưu ai đánh dấu (Q-67) | read-only | Brief §6 · IA §7 (nháp/đồng bộ) | Mobile-only |
| 21 | `stt` | STT | integer | Số thứ tự dòng | NOT NULL | Theo vị trí trong danh sách | — | Trường suy ra (derived), không lưu DB; reset khi đổi filter/loại việc | read-only | screens.json reminder.tableHeaders (`#`) · screens.json holiday.tableHeaders (`#`) | Đủ |

**Ngoài phạm vi thực thể:** cột `Khách hàng` · `Mã KH` · `Điện thoại` · `GT` · `Ngày sinh` · `Tuổi` (Sinh nhật) đọc từ Khách hàng (`customer.full_name`, `phone`, `gender`, `dob`), không lưu bản sao. `Nguồn chăm sóc` của màn Sinh nhật chưa có giá trị (enums.md) → gộp vào Q-61, không tạo trường riêng khi chưa xác nhận.

## Quan hệ

| Từ thực thể | Kiểu | Đến thực thể | Khoá nối | Ghi chú |
|---|---|---|---|---|
| Việc CSKH | n–1 | Khách hàng | `customer_id` → `customer.ma_kh` | Mọi loại việc đều gắn 1 khách |
| Việc CSKH | 0–1 | Lịch hẹn | `appointment_id` → `appointment.id` | Chỉ có với Nhắc hẹn + Khách hẹn không đến; Sinh nhật không có |
| Việc CSKH | n–1 | Dịch vụ | `service_id` → `service.id` | Chưa có bảng dịch vụ + khoá (Q-47) |
| Việc CSKH | n–1 | Chi nhánh | `branch_id` → `branch.id` | Lọc đa chi nhánh |
| Việc CSKH | n–1 | Nhân viên (người nhắc) | `remind_by` → `staff.id` | Cột `Người nhắc` |
| Việc CSKH | n–1 | Nhân viên (người xử lý) | `handler_id` → `staff.id` | Cột `Người xử lý` — quan hệ với `remind_by` chưa chốt (Q-61) |
| Việc CSKH | — | Khiếu nại | ? | Loại việc thứ 5 không nằm ở đây: worklist S-40 trộn thêm bản ghi Khiếu nại; **chưa có khoá nối** (Q-60) |
| Việc CSKH | 1–n | Thông báo | ? | Push nhắc việc CSKH (brief §9) — thông báo là thực thể riêng, chưa có khoá nối |

## Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-60 | 4 loại việc CSKH (nhắc hẹn · chăm sóc sau điều trị · khách hẹn không đến · sinh nhật) là **một bảng** có cột loại hay 4 bảng riêng; khoá dùng `uuid` hay mã nghiệp vụ; có API `care`/`customer-care` không (bundle chỉ có `report/care`)? | `id` · `task_type` | Backend/BA |
| Q-61 | Bộ giá trị của cột `Trạng thái` và `Xử lý` (cả 2 đều 0 dòng) là gì; hai cột này khác nhau thế nào; `Nguồn chăm sóc` + `Người xử lý` của màn Sinh nhật có dùng chung với `Người nhắc` không? | `status` · `process_status` · `handler_id` | BA |
| Q-62 | `1 ngày` / `7 ngày` / `1 tháng` trên màn Chăm sóc sau điều trị là **thuộc tính lưu** của việc hay chỉ là bộ lọc tính từ ngày điều trị; ngày chăm sóc lưu ở trường nào, kiểu `date` hay `timestamp`, là ngày dự kiến hay thực hiện? | `care_interval` · `care_date` | BA/backend |
| Q-63 | Cột `Loại` ở Nhắc hẹn / Khách hẹn không đến (`Tư vấn`/`Điều trị` của lịch hẹn) và dropdown `Điều trị`/`Chăm sóc` ở Chăm sóc sau điều trị có phải cùng một trường không? | `care_type` | BA |
| Q-64 | `Ghi chú nhắc hẹn` khác `Ghi chú` thế nào, độ dài DB của từng trường, có dùng mẫu câu nhanh (`Mẫu câu`) không? | `note` · `remind_note` | Backend/BA |
| Q-65 | Danh mục `Nguồn nhắc lịch` gồm những giá trị nào (điện thoại / Zalo / Facebook / SMS / tự động)? | `remind_source` | BA |
| Q-66 | Danh mục kết quả chăm sóc / kết quả cuộc gọi (IA Q-17) gồm giá trị nào, có bắt buộc khi đánh dấu "đã chăm sóc" không? | `call_result` | BA |
| Q-67 | "Đánh dấu đã chăm sóc" trên mobile ghi vào `Trạng thái` hay `Xử lý` hay trường thời điểm riêng; có cần lưu ai đánh dấu + lúc nào không? | `care_done_at` · `status` | BA/backend |
| Q-68 | Mobile có lưu **kênh liên hệ đã dùng** (gọi / Zalo / SMS) thành trường để báo cáo không, hay chỉ là hành vi mở app ngoài? | `channel` | BA |
