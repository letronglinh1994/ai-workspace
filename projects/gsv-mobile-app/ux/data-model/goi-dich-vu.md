# Gói dịch vụ

| Mục | Nội dung |
|---|---|
| Tên thực thể | Gói dịch vụ (gói + tiến trình điều trị) |
| Mã | service_package |
| Module | M-S3 (tab Dịch vụ & điều trị) · M-P7 (My Services) · M-P5 (tab Gói dịch vụ trong Sức khoẻ) |
| Màn dùng | S-21c · P-30 · P-34 |
| Khoá chính | `id` — chưa có bằng chứng; bundle chỉ cho thấy **tên resource** `service-customer/service-combo`, `service-combo-detail`, `service-info`, `service-type`, `service-info/material` (Q-75) |
| Quan hệ | n–n Khách hàng (qua bản ghi mua/gán gói) · n–1 Dịch vụ · n–1 Chi nhánh · 1–n Buổi điều trị (chưa có cấu trúc — Q-78) · 0–n Phiếu thu (chưa chốt — Q-79) |
| Mức đủ | Một phần — 7% trường Đủ (1/14) · 2 trường Một phần · 11 trường `[?]`. Lý do: **web không có màn nào** cho gói dịch vụ (gap-vs-ba M-S3 "Dịch vụ & điều trị — Thiếu"; IA §9 #6 "chưa có cấu trúc tiến trình"); chỉ có tên API resource, **không suy ra field** được. Toàn bộ cấu trúc (tổng buổi / đã dùng / còn lại / hạn) lấy từ nghiệp vụ brief §7, chưa đối chiếu được với dữ liệu thật |

> **Cách đọc bảng:** `Kiểu = ?` nghĩa là **chưa có bằng chứng** về kiểu/độ dài — không suy diễn `varchar(n)`. Mỗi `?` đều có mã `Q-xx` ở cột `Kiểm tra` hoặc `Trạng thái`, chi tiết ở `index.md` §4.
> **Cảnh báo phạm vi:** đây là thực thể **mỏng bằng chứng nhất** trong 10 thực thể. Không dựng wireframe S-21c / P-34 ở mức field cho tới khi trả lời Q-75…Q-78 — chỉ dựng khung + trạng thái "chờ dữ liệu".

## Trường

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `id` | Khoá gói của khách | ? | ? | NOT NULL | Hệ thống sinh | unique | Chưa rõ là khoá của `service-combo` (danh mục gói) hay của bản ghi "khách mua gói"; 1 khách mua 2 lần cùng gói thì tách bản ghi thế nào (Q-75) | read-only (không hiện) | api-notes.md §3 (chỉ có tên resource `service-customer/service-combo*`) · gap-vs-ba.md M-S3 | [?] Q-75 |
| 2 | `customer_id` | Khách hàng | FK customer.ma_kh | Theo `ma_kh` (`KH` + 6 số) | ? | — | FK customer.ma_kh | Gói gắn với khách (tab S-21c của hồ sơ khách; P-34 chỉ gói của chính khách); kiểu khoá `ma_kh` chưa xác nhận (Q-30) | read-only | IA §3 (Khách hàng → Gói dịch vụ) · IA §4.2 S-21c · Brief §7 | Một phần |
| 3 | `service_id` | Dịch vụ | FK service.id | ? | ? | — | FK service.id (gợi ý khảo sát: `Chăm sóc da` · `Làm đẹp`) | Danh mục dịch vụ đầy đủ + khoá bảng `service`/`service-info` chưa có (Q-47, Q-76) | read-only | api-notes.md §3 (`service-customer/service-info`, `service-type`) · enums.md (Dịch vụ gợi ý) | [?] Q-76 |
| 4 | `service_name` | Tên gói / dịch vụ | ? | ? | ? | — | — | Không có nhãn hay giá trị mẫu nào trên web để đối chiếu độ dài/định dạng (Q-76) | title · read-only | Brief §7 (xem tiến trình liệu trình / gói dịch vụ) · IA §5.2 P-34 | [?] Q-76 |
| 5 | `package_type` | Loại gói | ? | ? | ? | — | ? — resource có `service-combo` (gói combo) và `service-info` (dịch vụ lẻ) nhưng **không có giá trị hiển thị** (Q-75) | Không tự đặt enum `Combo`/`Lẻ` khi chưa thấy nhãn thật | chip · read-only | api-notes.md §3 (2 resource song song) · gap-vs-ba.md §4.A (gói dịch vụ, số buổi) | [?] Q-75 |
| 6 | `total_sessions` | Tổng số buổi | ? | ? | ? | — | — | Brief §7 chỉ nói "tổng số buổi"; chưa rõ là trường lưu trên gói hay tính từ `service-combo-detail`; đơn vị buổi / suất / lần (Q-77) | read-only · progress | Brief §7 · IA §5.2 P-34 · gap-vs-ba.md M-P7 | [?] Q-77 |
| 7 | `used_sessions` | Đã dùng | ? | ? | ? | 0 | — | Đếm từ buổi điều trị hay trừ dần khi thực hiện dịch vụ; có tính buổi đã huỷ không (Q-77) | read-only · progress | Brief §7 · IA §5.2 P-34 | [?] Q-77 |
| 8 | `remaining_sessions` | Còn lại | ? | ? | ? | — | — | Trường suy ra (`total_sessions` − `used_sessions`) hay lưu riêng; có cho âm khi vượt buổi không (Q-77) | read-only · progress | Brief §7 · IA §5.2 P-34 | [?] Q-77 |
| 9 | `valid_from` | Ngày bắt đầu | ? | ? | ? | — | — | Brief §7 chỉ nêu "hạn sử dụng"; chưa rõ có ngày bắt đầu + thời hạn tính theo ngày/tháng hay theo lần khám cuối (Q-77) | read-only | Brief §7 (hạn sử dụng gói) · IA §9 #6 | [?] Q-77 |
| 10 | `valid_to` | Hạn sử dụng | ? | ? | ? | — | — | Kiểu `date` hay `timestamp`; hết hạn thì khách còn thấy gói không, có cảnh báo trước bao nhiêu ngày (Q-77) | read-only · badge | Brief §7 · IA §5.2 P-34 | [?] Q-77 |
| 11 | `progress_status` | Trạng thái tiến trình | ? | ? | ? | — | ? — chưa có danh mục (đang điều trị / tạm dừng / hoàn thành / hết hạn) (Q-78) | Không tự đặt giá trị; IA chỉ ghi "gói + tiến trình" chưa có cấu trúc | chip · segmented | IA §3 (Gói dịch vụ — tiến trình) · IA §9 #6 · gap-vs-ba.md M-S3 | [?] Q-78 |
| 12 | `purchased_at` | Ngày mua / gán gói | ? | ? | ? | — | — | Chưa rõ có bản ghi "mua gói" riêng (gắn phiếu thu) hay gói được gán tay từ Desktop (Q-75, Q-79) | read-only | api-notes.md §3 (`service-customer/*`) · IA §9 #6 | [?] Q-75 |
| 13 | `branch_id` | Chi nhánh | FK branch.id | ? | ? | Chi nhánh phiên đang chọn | FK branch.id (2 giá trị khảo sát: `Phòng khám da liễu ABC` · `Nhà Thuốc ABC`) | Chưa rõ gói gắn chi nhánh bán hay chi nhánh thực hiện dịch vụ; khoá bảng chi nhánh chưa xác nhận (Q-41, Q-83) | read-only · filter | api-notes.md §4 (bắt buộc chọn chi nhánh) · IA §5.2 P-34 | Một phần |
| 14 | `stt` | STT | integer | Số thứ tự dòng | NOT NULL | Theo vị trí trong danh sách | — | Trường suy ra (derived), không lưu DB | read-only | IA §4.2 S-21c (danh sách gói) · IA §5.2 P-34 | Đủ |

**Ngoài phạm vi thực thể:** **từng buổi điều trị** (ngày thực hiện, bác sĩ/KTV, dịch vụ trong buổi, trạng thái buổi) chưa có cấu trúc nào — gap-vs-ba M-S3 ghi "Thiếu", IA §9 #6 ghi "chưa có cấu trúc tiến trình" → không tạo bảng `treatment_session` khi chưa có Q-78 trả lời. Giá gói / công nợ của gói thuộc Phiếu thu (`phieu-thu.md`), không nhân bản ở đây.

## Quan hệ

| Từ thực thể | Kiểu | Đến thực thể | Khoá nối | Ghi chú |
|---|---|---|---|---|
| Gói dịch vụ | n–n | Khách hàng | `customer_id` → `customer.ma_kh` | 1 khách nhiều gói; 1 gói (danh mục) nhiều khách — cần bảng nối, chưa xác nhận (Q-75) |
| Gói dịch vụ | n–1 | Dịch vụ | `service_id` → `service.id` | Danh mục dịch vụ chưa có khoá (Q-76) |
| Gói dịch vụ | n–1 | Chi nhánh | `branch_id` → `branch.id` | Chi nhánh bán hay chi nhánh thực hiện — chưa chốt |
| Gói dịch vụ | 1–n | Buổi điều trị | ? | **Chưa có thực thể/cấu trúc** (Q-78) |
| Gói dịch vụ | 0–n | Phiếu thu | ? | Chưa rõ gói gắn phiếu thu / bán hàng không (Q-79) |
| Gói dịch vụ | n–1 | Ca khám | ? | "Khám làm tiếp liệu trình" là `Mục khám` của ca khám (enums.md) — có trừ buổi vào gói không, chưa rõ (Q-78) |

## Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-75 | Cấu trúc gói: `service-combo` / `service-combo-detail` / `service-info` lưu trường gì, khoá chính là gì; bản ghi "khách mua gói" nằm ở bảng/resource nào; 1 khách mua lại cùng gói thì tạo bản ghi mới hay cộng buổi; có phân biệt gói combo và dịch vụ lẻ? | `id` · `package_type` · `purchased_at` | Backend/BA |
| Q-76 | Danh mục dịch vụ đầy đủ (ngoài `Chăm sóc da`, `Làm đẹp`), khoá bảng dịch vụ, tên gói hiển thị cho khách lấy từ trường nào? | `service_id` · `service_name` | BA/backend |
| Q-77 | Tổng buổi / đã dùng / còn lại / hạn dùng: là trường lưu hay tính từ danh sách buổi điều trị; đơn vị là buổi / suất / lần; `Còn lại` có cho âm; hạn tính theo ngày hay theo lần khám cuối; có cảnh báo sắp hết hạn? | `total_sessions` · `used_sessions` · `remaining_sessions` · `valid_from` · `valid_to` | BA/backend |
| Q-78 | Tiến trình điều trị gồm những bước/trạng thái nào (đang điều trị / tạm dừng / hoàn thành / hết hạn); từng buổi điều trị lưu trường gì; ca khám "Khám làm tiếp liệu trình" có trừ buổi vào gói không? | `progress_status` · (buổi điều trị) | BA |
| Q-79 | Gói dịch vụ có gắn phiếu thu / thanh toán không (M-P8); giá gói lấy từ đâu; mobile có hiển thị giá và công nợ của gói không? | `purchased_at` · (quan hệ Phiếu thu) | BA/backend |
| Q-80 | Ai được tạo / gán / sửa gói cho khách (Desktop?); mobile chỉ xem hay được gán gói tại quầy; có ghi log không? | (toàn thực thể) | BA |

> Q-80 là câu hỏi quyền hạn, ghi ở đây vì quyết định S-21c có nút hành động hay chỉ đọc.
