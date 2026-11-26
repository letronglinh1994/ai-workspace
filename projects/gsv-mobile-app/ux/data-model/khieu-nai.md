# Khiếu nại

| Mục | Nội dung |
|---|---|
| Tên thực thể | Khiếu nại |
| Mã | complaint |
| Module | M-S5 (CSKH — xử lý khiếu nại) · M-S2 (Trang chủ — khiếu nại chưa xử lý) · M-P10 (khách gửi & theo dõi) |
| Màn dùng | S-10 · S-21h · S-42 · S-43 · P-55 · P-56 |
| Khoá chính | `id` — web **không có cột mã** khiếu nại (IA §3: "Khiếu nại — không có mã"); kiểu khoá chưa xác nhận (Q-69) |
| Quan hệ | n–1 Khách hàng · n–1 Chi nhánh · n–1 Nhân viên (người xử lý) · 0–n Tệp đính kèm (mobile-only) |
| Mức đủ | Một phần — 29% trường Đủ (4/14) · 6 trường Một phần · 3 Mobile-only · 1 trường `[?]` (khoá). Lý do: danh sách web **0 dòng** nên chỉ xác thực được **bộ giá trị enum** (loại + trạng thái lấy từ filter thật), không có độ dài `Nội dung`/`Nội dung xử lý`, không có trường ngày gửi, không có ảnh đính kèm; Patient App gửi khiếu nại là nghiệp vụ **chưa có phía backend** |

> **Cách đọc bảng:** `Kiểu = ?` nghĩa là **chưa có bằng chứng** về kiểu/độ dài — không suy diễn `varchar(n)`. Mỗi `?` đều có mã `Q-xx` ở cột `Kiểm tra` hoặc `Trạng thái`, chi tiết ở `index.md` §4. `Control UI` có `*` = bắt buộc **ở giao diện** (không đồng nghĩa `NOT NULL` ở DB).
> **Dữ liệu nhạy cảm:** `content` / `process_content` / `attachments` có thể chứa **dữ liệu sức khoẻ** — bắt buộc che khi dựng wireframe/Figma, không dùng nội dung thật.

## Trường

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `id` | Khoá khiếu nại | ? | ? | NOT NULL | Hệ thống sinh | unique | Web không có cột mã khiếu nại (IA §3); kiểu `uuid` / mã nghiệp vụ chưa xác nhận; P-56 cần mã để khách đối chiếu (Q-69) | read-only (không hiện) | IA §3 · screens.json complain.tableHeaders (không có cột mã) | [?] Q-69 |
| 2 | `status` | Trạng thái | enum(trang_thai_khieu_nai) | 1 giá trị | ? | `Chưa xử lý` | `Chưa xử lý` · `Đang xử lý` · `Đã xử lý` | 3 giá trị lấy từ filter thật; điều kiện chuyển trạng thái + ai được đổi chưa có (Q-74) | chip · filter · action | enums.md (Trạng thái khiếu nại) · filter-options.json complain (`Chọn trạng thái`) · IA §3 | Đủ |
| 3 | `complaint_type` | Loại khiếu nại | enum(loai_khieu_nai) | 1 giá trị | ? | — | `Dịch vụ` · `Nhân viên` · `Thuốc` · `Khác` | Form web đánh dấu bắt buộc ✔; 4 giá trị lấy từ dropdown + filter thật | select* · filter | forms.md §5 · enums.md (Loại khiếu nại) · filter-options.json complain (`Chọn loại khiếu nại`) | Đủ |
| 4 | `customer_id` | Khách hàng | FK customer.ma_kh | Theo `ma_kh` (`KH` + 6 số) | ? | — | FK customer.ma_kh | Form web bắt buộc ✔ (chọn qua `Chọn khách hàng`, tự điền Mã KH + Điện thoại); Patient App gửi thì lấy theo phiên đăng nhập, không cho chọn khách | search* · autofill | forms.md §5 · forms.md §8 (`Chọn khách hàng`) · screens.json complain.tableHeaders (`Khách hàng`, `Mã KH`) | Một phần |
| 5 | `content` | Nội dung khiếu nại | text | ? | ? | — | — | PII · dữ liệu y tế · form web bắt buộc ✔ nhưng độ dài DB + giới hạn ký tự chưa rõ (Q-70); không hiển thị toàn văn trên dòng danh sách mobile | textarea* · truncate 2 dòng | forms.md §5 · screens.json complain.tableHeaders (`Nội dung khiếu nại`) | Một phần |
| 6 | `process_content` | Nội dung xử lý | text | ? | ? | — | — | PII · chỉ vai trò có quyền CSKH thấy (IA §6); độ dài chưa rõ (Q-70); web **không có form** nhập trường này (chỉ có cột) → mobile cần màn S-43 | textarea · read-only | screens.json complain.tableHeaders (`Nội dung xử lý`) · IA §4.2 S-43 | Một phần |
| 7 | `process_date` | Ngày xử lý | date | dd/MM/yyyy | NULL | — | — | Rỗng khi `status` = `Chưa xử lý`; có tự sinh khi đổi sang `Đã xử lý` không chưa rõ (Q-74) | date · read-only | screens.json complain.tableHeaders (`Ngày xử lý`) | Đủ |
| 8 | `handler_id` | Người xử lý | FK staff.id | ? | NULL | — | FK staff.id (khảo sát: `BS CK1 Trần Văn Anh`) | Khoá bảng nhân viên chưa xác nhận (Q-41, Q-81); có cho tự nhận xử lý trên mobile không (Q-74) | searchable · read-only | screens.json complain.tableHeaders (`Người xử lý`) | Một phần |
| 9 | `branch_id` | Chi nhánh | FK branch.id | ? | ? | Chi nhánh phiên đang chọn | FK branch.id (2 giá trị khảo sát: `Phòng khám da liễu ABC` · `Nhà Thuốc ABC`) | Màn khiếu nại lọc theo chi nhánh phiên (api-notes §4) nhưng **không có cột chi nhánh** → chưa rõ chi nhánh lưu trên khiếu nại hay suy từ khách (Q-69, Q-83) | filter · read-only | api-notes.md §4 · screens.json complain.buttons (`Chọn chi nhánh`) | Một phần |
| 10 | `created_at` | Ngày gửi | ? | ? | ? | Thời điểm tạo | — | Màn web lọc `Từ ngày` – `Đến ngày` nhưng không có cột ngày; chưa rõ lọc theo ngày gửi hay ngày xử lý, kiểu `date`/`timestamp` (Q-71) | read-only | screens.json complain.placeholders (`Từ ngày`, `Đến ngày`) · screen-inventory.md §13 | Một phần |
| 11 | `source` | Kênh gửi | enum(nguon_khieu_nai) | 1 giá trị | ? | `Nhân viên nhập` | `Nhân viên nhập` · `Khách tự gửi (Patient App)` | Mobile-only: web chỉ có 1 kênh (nhân viên nhập); brief §7 yêu cầu khách tự gửi → cần phân biệt để CSKH biết phải phản hồi kênh nào | read-only · chip | Brief §7 (gửi khiếu nại thay gọi hotline) · forms.md §5 (mobile: khách tự gửi, không chọn khách) | Mobile-only |
| 12 | `attachments` | Ảnh đính kèm | array<image(url)> | ? | NULL | — | — | Mobile-only: web **không có** field ảnh (forms.md §5 ghi "[cần xác nhận]"); số ảnh tối đa + dung lượng + có bắt buộc nén chưa chốt (Q-72). PII: ảnh có thể chứa dữ liệu sức khoẻ | photo picker · gallery | forms.md §5 ([cần xác nhận]) · IA §5.2 P-55 (ảnh `[?]`) | Mobile-only |
| 13 | `rating` | Đánh giá dịch vụ | ? | ? | NULL | — | ? — thang điểm chưa có (1–5 sao? 3 mức?) (Q-73) | Mobile-only: brief §7 gộp "gửi khiếu nại / đánh giá dịch vụ"; web không có, gap-vs-ba M-P10 ghi "đánh giá dịch vụ (web không có)" | sao · chip | Brief §7 · IA §5.2 P-55 (Khiếu nại / góp ý) · gap-vs-ba.md M-P10 | Mobile-only |
| 14 | `stt` | STT | integer | Số thứ tự dòng | NOT NULL | Theo vị trí trong danh sách | — | Trường suy ra (derived), không lưu DB; reset khi lọc/trang mới | read-only | screens.json complain.tableHeaders (`#`) | Đủ |

**Ngoài phạm vi thực thể:** cột `Khách hàng` · `Mã KH` · `Điện thoại` · `Giới tính` đọc từ Khách hàng (`customer.full_name`, `ma_kh`, `phone`, `gender`), không lưu bản sao. Cột `Thao tác` (menu sửa/xoá dòng) và `Hiển thị cột` là hành vi desktop — không có trường tương ứng (glossary §3).

## Quan hệ

| Từ thực thể | Kiểu | Đến thực thể | Khoá nối | Ghi chú |
|---|---|---|---|---|
| Khiếu nại | n–1 | Khách hàng | `customer_id` → `customer.ma_kh` | Tab S-21h hiển thị khiếu nại của 1 khách |
| Khiếu nại | n–1 | Chi nhánh | `branch_id` → `branch.id` | Chưa rõ lưu trên khiếu nại hay suy từ khách (Q-69) |
| Khiếu nại | n–1 | Nhân viên (người xử lý) | `handler_id` → `staff.id` | Trạng thái xử lý theo vai trò (IA §6) |
| Khiếu nại | 1–n | Tệp đính kèm | `attachments[]` | Mobile-only, chưa có backend (Q-72) |
| Khiếu nại | — | Việc CSKH | ? | "Xử lý khiếu nại" là loại việc thứ 5 trong worklist CSKH (brief §6) nhưng **không nằm** trong bảng Việc CSKH — Q-60 |
| Khiếu nại | 1–n | Thông báo | ? | Push "kết quả xử lý khiếu nại" cho khách (brief §9) |

## Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-69 | Khoá khiếu nại dùng `uuid` hay mã nghiệp vụ; khiếu nại có mã hiển thị cho khách (P-56) không; chi nhánh lưu trên khiếu nại hay suy từ khách? | `id` · `branch_id` | Backend/BA |
| Q-70 | Độ dài tối đa DB của `Nội dung khiếu nại` và `Nội dung xử lý`; có giới hạn ký tự / số dòng trên app không? | `content` · `process_content` | Backend |
| Q-71 | Bộ lọc `Từ ngày` – `Đến ngày` của màn Khiếu nại lọc theo **ngày gửi** hay **ngày xử lý**; có trường ngày gửi riêng ngoài `Ngày xử lý`; kiểu `date` hay `timestamp`? | `created_at` · `process_date` | BA/backend |
| Q-72 | Khiếu nại có ảnh đính kèm không (web không có — forms.md §5 ghi `[cần xác nhận]`); nếu có: số ảnh tối đa, dung lượng, có bắt buộc không, lưu ở đâu? | `attachments` | BA/backend |
| Q-73 | "Đánh giá dịch vụ" (brief §7) là **cùng** Khiếu nại hay thực thể riêng; thang điểm bao nhiêu bậc; có bắt buộc không; có hiển thị cho nhân viên không? | `rating` | BA |
| Q-74 | Ai được đổi `Trạng thái` khiếu nại trên mobile (Hotline / Marketing / Admin CN); chuyển sang `Đã xử lý` có bắt buộc nhập `Nội dung xử lý` + tự sinh `Ngày xử lý` + gán `Người xử lý` không; có ghi log người đổi trạng thái? | `status` · `process_date` · `handler_id` | BA/backend |
