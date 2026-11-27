# Mapping màn ↔ trường

> Phạm vi đợt 1: **Khách hàng** (pilot) · **Lịch hẹn** · **Ca khám** · **Đơn thuốc** · **Phiếu thu** — các màn có đọc/ghi 5 thực thể này (Staff + Patient) theo `ux/IA-Architecture.md` §4.2 và §5.2.
> Phạm vi đợt 2 (bổ sung bên dưới): **Việc CSKH** · **Khiếu nại** · **Gói dịch vụ** · **Nhân viên / Chi nhánh / Vai trò** · **Thông báo**.
> Mã màn giữ nguyên theo IA. Key trường tra trong file thực thể tương ứng: `khach-hang.md` · `lich-hen.md` · `ca-kham.md` · `don-thuoc.md` · `phieu-thu.md` · `viec-cskh.md` · `khieu-nai.md` · `goi-dich-vu.md` · `nhan-vien-chi-nhanh.md` · `thong-bao.md`.
> Ghi chú: `R` = đọc · `W` = ghi · `RW` = đọc + ghi. Một màn có thể có nhiều dòng (mỗi dòng một nhóm trường/control).

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-20 Danh sách khách hàng | `full_name` · `phone` · `ma_kh` | R | list row · search | Dòng danh sách chỉ 2 dòng chữ: `full_name` + `phone`; `ma_kh` dùng cho tìm kiếm và hồ sơ (screen-inventory.md §2: Mã/Hạng/Chi nhánh để trong hồ sơ, không lên dòng danh sách). Search theo tên / SĐT / mã → ô `Tìm tên hoặc số điện thoại` (glossary §2) |
| S-20 Danh sách khách hàng (lọc & sắp xếp) | `created_at` · `branch_id` · `care_staff_id` · `hang` · `nguon_kh` | R | filter · sort | Sắp xếp mặc định `created_at` giảm dần (web: `Sắp xếp theo Ngày tạo`); lọc chi nhánh theo chi nhánh phiên; 5 trường này chỉ dùng cho bộ lọc, không hiện trên dòng |
| S-21 Hồ sơ khách hàng (header) | `full_name` · `ma_kh` · `hang` · `branch_id` · `phone` | R | header · chip · nút gọi | Header dùng chung cho mọi vai trò (IA §9 giả định); `hang` chưa có giá trị thật (Q-32) → chip ẩn khi rỗng |
| S-21a Tab Thông tin | `full_name` · `phone` · `dob` · `gender` · `branch_id` · `province` · `ward` · `address` · `hang` · `nguon_kh` · `care_staff_id` · `created_at` · `created_by` · `last_transaction_at` | R | read-only · nút `Sửa` | Tab xem thuần trên Staff. `created_by` / `last_transaction_at` ẩn với vai trò chỉ-xem nếu BA chốt (IA §6) |
| S-22 Tạo khách hàng | `full_name` · `phone` · `dob` · `gender` · `address` · `province` · `ward` · `branch_id` | W | text* · text · date · select · searchable | Mobile: `full_name*` bắt buộc, các trường khác không bắt buộc theo web; `branch_id` chỉ hiện khi tạo hộ khách ở cơ sở khác (forms.md §1); `ward` chỉ bật sau khi chọn `province` |
| S-22 Tạo khách hàng (mã) | `ma_kh` | R | read-only | Hệ thống sinh sau khi lưu; không cho nhập tay trên mobile (forms.md §1) |
| S-24 Đặt lịch hẹn | `full_name` · `phone` · `ma_kh` | R | search khách · autofill | Chọn khách tự điền 3 trường (forms.md §8 `Chọn khách hàng`); nhánh "tạo nhanh khách" trong wizard ghi `full_name` + `phone` (dùng lại S-22 dạng rút gọn) |
| S-30 Danh sách khám | `full_name` · `dob` · `gender` | R | list row | Hiển thị nhãn `Bệnh nhân` (glossary §1), không dùng `Khách hàng` trong ngữ cảnh khám |
| S-40 Worklist CSKH | `full_name` · `phone` | R | list row · nút gọi/nhắn | Gọi/nhắn trực tiếp từ dòng; quay lại đúng dòng sau khi gọi (IA §4.4) |
| S-45 Sinh nhật khách hàng | `full_name` · `dob` · `phone` | R | list row · lọc khoảng ngày | Lọc theo tháng/ngày của `dob`; năm sinh dùng để hiển thị tuổi (tuổi là trường suy ra, chưa đưa vào từ điển) |
| S-46 Khách hẹn không đến | `full_name` · `phone` · `dob` · `gender` | R | list row | Web có thêm cột `Tuổi` (suy ra từ `dob`) và `Nguồn chăm sóc` (ngoài phạm vi thực thể Khách hàng) |
| P-02 Đăng ký | `phone` | W | text* + OTP | SĐT là định danh đăng ký; nếu trùng hồ sơ → chuyển P-03 liên kết. Backend chưa có API tài khoản khách (api-notes.md §5, IA §9 #10) |
| P-03 Liên kết hồ sơ | `ma_kh` · `full_name` · `dob` | R | hiển thị để xác nhận | Chỉ hiện thông tin rút gọn để khách xác nhận đúng hồ sơ; cách xác thực thêm còn `[?]` (IA Q-12) |
| P-50 Tài khoản | `full_name` · `phone` · `hang` | R | header | Tên + SĐT ở header, `hang` hiển thị nếu có giá trị |
| P-51 Hồ sơ cá nhân | `full_name` · `dob` · `gender` · `ma_kh` · `hang` | R | read-only | brief §7: khách chỉ xem, không sửa trường nghiệp vụ (nguồn khách, người chăm sóc, phân loại) |
| P-52 Sửa email / địa chỉ | `email` · `address` | RW | text · keyboard email · text 2 dòng | `email` là mobile-only (web không có field) → phải chốt Q-31 trước khi dựng |
| P-53 Đổi số điện thoại | `phone` | W | text* + OTP số mới | Cần cảnh báo "SĐT là định danh đăng nhập" + OTP; trường `phone` ghi đè sau khi xác thực, không tạo trường mới |

## Lịch hẹn — `lich-hen.md`

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-10 Trang chủ (thẻ `Lịch hẹn hôm nay`) | `status` · `appointment_date` | R | counter · chip | Thẻ đếm đã đến / chưa đến / huỷ (brief §6.2) nhưng bộ trạng thái chưa chốt (IA Q-04) → chưa dựng được 3 nhóm đếm. Nguồn số: `S-23` lọc ngày = hôm nay |
| S-21b Tab Lịch hẹn | `appointment_date` · `start_time` · `appointment_type` · `status` · `doctor_id` · `service_interest` · `note` · `source` | R | timeline | Chỉ đọc trong hồ sơ khách; sắp giảm dần theo `appointment_date` |
| S-23 Lịch hẹn (theo ngày) | `status` · `start_time` · `time_display` · `customer_id` · `appointment_type` · `doctor_id` · `service_interest` · `branch_id` | R | list row / lưới giờ · filter | Lưới giờ cần tình trạng trống–kín theo bác sĩ → **chưa có trường** (IA Q-03); `time_display` dùng cho chế độ danh sách |
| S-24 Đặt lịch hẹn | `customer_id` · `branch_id` · `appointment_type` · `service_interest` · `doctor_id` · `assistant_id` · `consultant_id` · `appointment_date` · `start_time` · `duration_min` · `source` · `note` | W | search* · date* · grid slot · select · textarea | Wizard 3 bước; `duration_min` mặc định theo dịch vụ, không bắt người dùng chọn (forms.md §2); `source` chỉ chọn được khi có danh mục (Q-46) |
| S-25 Chi tiết lịch hẹn | `time_display` · `status` · `customer_id` · `doctor_id` · `assistant_id` · `consultant_id` · `branch_id` · `service_interest` · `source` · `note` · `created_at` · `created_by` · `updated_at` · `updated_by` | R (+ `status` W khi huỷ) | read-only · action Sửa / Huỷ | Web chưa có màn chi tiết → bố cục mới (IA §4.2); hành động huỷ dùng `status` |
| S-40 Worklist CSKH | `appointment_date` · `start_time` · `customer_id` · `status` | R | list row | Chỉ với loại việc "Nhắc hẹn"; 4 loại việc còn lại thuộc Việc CSKH (đợt 2) |
| S-46 Khách hẹn không đến | `customer_id` · `appointment_date` · `start_time` · `status` · `doctor_id` | R | list row | Nguồn "không đến" là trạng thái lịch hẹn hay Việc CSKH chưa rõ (Q-49) |
| P-10 Trang chủ | `appointment_date` · `start_time` · `status` · `branch_id` · `doctor_id` | R | card `Lịch sắp tới` | Chỉ lịch của chính khách; chạm → P-21 |
| P-20 Lịch hẹn của tôi | `status` · `appointment_date` · `start_time` · `appointment_type` · `branch_id` · `service_interest` · `doctor_id` | R | tab con Sắp tới / Đã qua / Đã huỷ · chip | 3 tab chia theo `status` + ngày; giá trị trạng thái chưa chốt (IA Q-04) |
| P-21 Chi tiết lịch hẹn | `time_display` · `status` · `branch_id` · `service_interest` · `doctor_id` · `appointment_type` · `duration_min` · `note` | R | read-only · action Đổi giờ / Huỷ | Nút hành động ẩn khi `status` không cho đổi/huỷ (IA Q-11) |
| P-22 Đặt lịch | `branch_id` · `service_interest` · `doctor_id` · `appointment_date` · `start_time` · `duration_min` · `note` | W | select → grid slot | Bác sĩ tuỳ chọn; `note` = ghi chú triệu chứng (brief §7); lịch tạo ra ở trạng thái "Chờ xác nhận" — chưa có giá trị trong danh mục (IA Q-04) |
| P-23 Đổi giờ | `appointment_date` · `start_time` · `status` | RW | grid slot · confirm | Chỉ đổi trong khung cho phép (IA Q-11); giữ nguyên `doctor_id` |
| P-24 Huỷ lịch | `cancel_reason` · `status` | W | textarea* · confirm 2 bước | `cancel_reason` là trường **mobile-only**; không hoàn tác (IA §5.3) |

## Ca khám — `ca-kham.md`

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-21d Tab Khám bệnh | `ma_kham` · `exam_date` · `exam_type` · `status` · `doctor_id` · `diagnosis` · `conclusion` · `paid_amount` | R | list row | Web 15 cột → mobile giữ 4 cột trên dòng, phần còn lại mở chi tiết |
| S-30 Danh sách khám | `stt` · `status` · `customer_id` · `exam_type` · `paid_amount` · `doctor_id` | R | list row · badge | Chỉ ca của bác sĩ đăng nhập; "thứ tự chờ" = `stt` derived, công thức chưa có (gap-vs-ba M-S6) |
| S-31 Ca khám | `ma_kham` · `customer_id` · `exam_type` · `exam_date` · `status` · `pre_exam_note` · `amount` · `total_after_discount` · `paid_amount` · `diagnosis` · `conclusion` · `record_status` · `draft_saved_at` | RW (riêng `record_status`, `draft_saved_at` chỉ đọc) | form · `Mẫu câu` · chip · nút `Kê đơn` | 5 nhóm nội dung khám + ICD-10 + chỉ định + ảnh **chưa có trường** (Q-51) → wireframe chỉ vẽ field có trong từ điển, phần thiếu để khối "chờ dữ liệu" |
| P-30 Sức khoẻ (tab Lịch sử khám) | `exam_date` · `doctor_id` · `exam_type` · `diagnosis` · `conclusion` | R | list row | Mức tóm tắt; ẩn ghi chú nội bộ theo phân quyền dữ liệu y tế (Q-59) |
| P-31 Chi tiết lần khám | `exam_date` · `doctor_id` · `exam_type` · `branch_id` · `diagnosis` · `conclusion` | R | read-only | Không hiển thị `pre_exam_note`, `record_status` và số tiền cho khách (brief §7: chỉ tóm tắt) |

## Đơn thuốc — `don-thuoc.md`

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-21e Tab Đơn thuốc | `ma_don` · `prescription_date` · `doctor_id` · `diagnosis` · `item_count` | R | list row · nút `Kê đơn` | Nút `Kê đơn` chỉ hiện với bác sĩ (IA §6); `item_count` để dòng danh sách không phải mở chi tiết |
| S-32 Kê đơn | `customer_id` · `doctor_id` · `prescription_date` · `diagnosis` · `doctor_advice` · `note` · `warehouse_id` + dòng thuốc `drug_id` · `quantity` · `dosage` · `usage` · `item_advice` | W | search* · textarea · `Mẫu câu` · add-row · number | Toggle `Tự động điền liều dùng mặc định` là **hành vi form**, không phải field; `examination_id` không có trên form (Q-57) |
| S-34 Đơn đã kê | `ma_don` · `prescription_date` · `customer_id` · `doctor_id` · `item_count` | R | list row | Lọc theo ngày + chi nhánh; chạm 1 đơn → mở `S-21` tab `S-21e` (link chéo, không đếm) |
| P-30 Sức khoẻ (tab Đơn thuốc) | `prescription_date` · `doctor_id` · `diagnosis` · `item_count` | R | list row | Chỉ đơn của chính khách |
| P-32 Danh sách đơn thuốc | `ma_don` · `prescription_date` · `diagnosis` · `doctor_id` · `item_count` | R | list row | Nhóm "theo lần khám" cần `examination_id` (chưa có — Q-57) |
| P-33 Chi tiết đơn thuốc | `prescription_date` · `doctor_id` · `doctor_advice` + dòng thuốc `drug_name` · `unit` · `quantity` · `dosage` · `item_advice` | R | read-only · list thuốc | Brief §7 chỉ cho khách xem tên thuốc / liều / lời dặn; `note` + `diagnosis` chỉ hiện nếu BA cho phép (Q-59) |

## Phiếu thu — `phieu-thu.md`

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-21f Tab Thanh toán | `ma_phieu` · `status` · `total_amount` · `paid_amount` · `due_amount` · `remaining_amount` · `created_at` | R | list row · chip | Chỉ xem để tư vấn công nợ (brief §6.1); lập/huỷ phiếu ở quầy hoặc Desktop |
| S-50 Cần thu | `customer_id` · `content` · `voucher_type` · `due_amount` · `paid_amount` · `remaining_amount` | R | list row · chip | Web `/fin-pending` là báo cáo theo dòng hàng; mobile hiển thị `Tên hàng`, `Phải thu`, `Đã thu`, `Còn lại` — cấu trúc dòng chưa chốt (Q-53) |
| S-51 Thu nhanh | `customer_id` · `paid_amount` · `remaining_amount` · `payment_method` · `payment_method_detail` · `note` | RW | search* · number* · select* · confirm | Chỉ tiền mặt / CK / QR (brief §6.2); danh mục `Hình thức thu` chưa có (Q-54) → **blocker wireframe** cho ô chọn hình thức |
| S-52 Biên nhận điện tử | `ma_phieu` · `created_at` · `total_amount` · `paid_amount` · `payment_method` | R | read-only · chia sẻ | Chưa có trường/hành vi trên web (IA Q-14); không vẽ nút in |
| P-40 Thanh toán | `ma_phieu` · `status` · `total_amount` · `paid_amount` · `due_amount` · `remaining_amount` · `created_at` | R | list row · card công nợ | Chỉ phiếu của chính khách (brief §7) |
| P-41 Chi tiết phiếu thu | `ma_phieu` · `created_at` · `payment_method` · `payment_method_detail` · `content` · `total_amount` · `paid_amount` · `due_amount` · `remaining_amount` · `note` | R | read-only | `payment_method` + `content` chưa có dữ liệu thật → hiển thị nhãn chờ chốt (Q-53, Q-54) |

## Việc CSKH — `viec-cskh.md`

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-40 Worklist CSKH (4 loại việc còn lại) | `task_type` · `status` · `customer_id` · `remind_date` · `care_date` · `handler_id` | R | list row · segmented loại việc · chip | Worklist gộp 4 loại (nhắc hẹn · sau điều trị · sinh nhật · no-show); `task_type` là khái niệm **mobile-only** (web là 4 màn riêng); loại thứ 5 "Xử lý khiếu nại" đọc từ Khiếu nại (Q-60) |
| S-40 Worklist CSKH (hành động trên dòng) | `channel` · `call_result` · `care_done_at` | W | action sheet · chip kết quả | Đánh dấu "đã chăm sóc" ngay trên danh sách (brief §6); danh mục kết quả chưa có (Q-66) → **blocker** cho ô chọn kết quả |
| S-41 Chi tiết việc chăm sóc | `task_type` · `status` · `process_status` · `customer_id` · `appointment_id` · `service_id` · `care_type` · `care_interval` · `care_date` · `note` · `remind_note` · `remind_source` · `remind_by` · `handler_id` · `care_done_at` | RW | read-only + action Gọi / Nhắn + ghi kết quả | Web không có màn chi tiết (chỉ panel phải của `/care`) → bố cục mới (IA §4.2) |
| S-44 Chăm sóc sau điều trị | `care_type` · `care_interval` · `care_date` · `service_id` · `status` | R | segmented `Chăm sóc` / `Điều trị` · filter khoảng ngày | `/care` **không có cột nào** (2 panel — screen-inventory §10) → mobile thành danh sách + màn chi tiết |
| S-45 Sinh nhật khách hàng | `status` · `process_status` · `handler_id` · `care_done_at` | RW | list row · chip · đánh dấu xong | `Nguồn chăm sóc` + `Xử lý` của web chưa có giá trị (Q-61); ngày lọc theo ngày/tháng của `customer.dob` |
| S-46 Khách hẹn không đến | `task_type` · `status` · `appointment_id` · `process_status` | R | list row | 18 cột giống Nhắc hẹn; `task_type` cố định = `Khách hẹn không đến` |
| S-21h Tab CSKH & khiếu nại (việc CSKH) | `task_type` · `remind_date` · `care_date` · `status` · `note` · `process_status` | R | timeline | Lịch sử chăm sóc của 1 khách; sắp giảm dần theo `remind_date` / `care_date` |
| S-10 Trang chủ (thẻ việc cần làm) | `task_type` · `status` · `care_date` | R | counter · list 3 dòng | Đếm theo `status` chưa chốt (Q-61) → thẻ hiển thị nhãn "chờ chốt trạng thái", không bịa 3 nhóm đếm |

## Khiếu nại — `khieu-nai.md`

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-42 Khiếu nại (danh sách) | `status` · `complaint_type` · `customer_id` · `content` · `process_date` · `handler_id` | R | list row · filter trạng thái + loại | 12 cột web → dòng mobile giữ trạng thái + loại + nội dung 2 dòng; bỏ `Thao tác` / `Hiển thị cột` (glossary §3) |
| S-43 Chi tiết khiếu nại | `complaint_type` · `content` · `status` · `process_content` · `process_date` · `handler_id` | RW (`status` · `process_content` W) | read-only + đổi trạng thái + ghi xử lý | Web chỉ có dialog `Thêm mới`, **không có màn chi tiết** → bố cục mới; ai được đổi trạng thái còn `[?]` (Q-74) |
| S-21h Tab CSKH & khiếu nại (khiếu nại) | `complaint_type` · `status` · `content` · `process_date` | R | timeline · chip | Lịch sử khiếu nại của 1 khách |
| S-10 Trang chủ (thẻ khiếu nại chưa xử lý) | `status` | R | counter | Đếm `status = Chưa xử lý`; web không có thẻ này (gap-vs-ba M-S2) |
| P-55 Khiếu nại / góp ý | `complaint_type` · `content` · `attachments` · `rating` | W | select* · textarea* · photo picker · chấm điểm | Khách tự gửi → **không** chọn `customer_id` (lấy theo phiên), `source = Khách tự gửi`; ảnh + đánh giá là mobile-only (Q-72, Q-73) |
| P-56 Khiếu nại của tôi | `complaint_type` · `status` · `content` · `process_content` · `process_date` | R | list row · chip trạng thái | Chỉ khiếu nại của chính khách; ẩn `handler_id`; dùng 3 giá trị trạng thái đã có |

## Gói dịch vụ — `goi-dich-vu.md`

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-21c Tab Dịch vụ & điều trị | `service_name` · `package_type` · `progress_status` · `total_sessions` · `used_sessions` · `remaining_sessions` · `valid_from` · `valid_to` | R | card gói · progress bar | Web **không có màn** (gap-vs-ba M-S3) → khung mới; **không dựng field chi tiết** tới khi chốt Q-75…Q-78 |
| P-34 Gói dịch vụ / tiến trình | `service_name` · `total_sessions` · `used_sessions` · `remaining_sessions` · `valid_to` · `progress_status` | R | card tiến trình | Brief §7 + IA §5.2 P-34; chỉ gói của chính khách |
| P-30 Sức khoẻ (tab Gói dịch vụ) | `service_name` · `remaining_sessions` · `valid_to` | R | list row | Tab con thứ 3 của P-30 (IA §5.2) |

## Nhân viên · Chi nhánh · Vai trò — `nhan-vien-chi-nhanh.md`

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-01 Đăng nhập | `username` | W | text* + mật khẩu | Chỉ dùng để xác thực (api-notes §2); không hiển thị lại sau đăng nhập |
| S-02 Chọn chi nhánh | `branch_name` · `default_branch_id` | RW | list chọn · preselect | Modal `Khởi tạo – Chọn chi nhánh` bắt buộc trước khi dùng; nhớ lựa chọn (api-notes §4, IA §4.2) |
| S-60 Tài khoản | `full_name` · `display_name` · `username` · `role_id` · `branch_id` | R | header · chip vai trò · chip chi nhánh | Màn **mới** của mobile (IA §4.2) — web chỉ có menu tài khoản |
| S-10 · S-42 · S-43 · S-44 · S-45 (cột người nhắc / người xử lý) | `display_name` · `role_id` | R | list row · chip | Ẩn với vai trò không có quyền CSKH (IA §6); `display_name` = `title` + `full_name` |
| S-20 · S-23 · S-42 · S-45 (mọi danh sách có lọc chi nhánh) | `branch_id` | R | selector header | Đa chi nhánh: chọn nhiều cơ sở một lúc (api-notes §4) |
| S-62 Cài đặt (thông báo) | `role_id` | R | ẩn/hiện toggle theo vai trò | Nhân viên chỉ thấy loại thông báo thuộc quyền (brief §9); `role_id` dùng để lọc, không hiển thị |

## Thông báo — `thong-bao.md`

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| P-60 Trung tâm thông báo | `type` · `title` · `body` · `sent_at` · `is_read` · `ref_type` · `ref_id` | RW (`read_at` W) | list row · chấm chưa đọc · chạm mở bản ghi | Chạm thông báo mở **đúng bản ghi** (IA §4.4); chưa có backend → dựng khung + empty state (Q-86) |
| P-10 Trang chủ (badge chuông + thẻ thông báo mới) | `unread_count` · `type` | R | badge · card | Web có `Chuông thông báo` + badge (modules.md §2) → mobile giữ badge ở header |
| P-54 Cài đặt thông báo | `audience` · `type` | RW | toggle theo loại | Danh mục loại khách được bật/tắt chưa có (Q-90) → **blocker** cho danh sách toggle |
| S-62 Cài đặt (thông báo) | `audience` · `type` | RW | toggle theo loại | Push Staff: việc CSKH · khiếu nại mới · lịch hẹn sắp tới · cảnh báo kho (brief §9) |

## Hoa hồng cá nhân — **chưa có thực thể** (blocker)

> `S-64` (mới — QĐ #6) hiển thị **hoa hồng của chính nhân viên đang đăng nhập**. Phân hệ báo cáo hoa hồng trên web **chưa khảo sát** (`brief.md:85` — báo cáo thống kê = *Một phần*, chỉ giữ "Dashboard tổng quan + hoa hồng cá nhân") ⇒ **chưa có thực thể `commission`** trong từ điển (10 thực thể hiện tại không phủ màn này).
> 7 trường dưới đây là **đề xuất tối thiểu để màn có hình dạng**, toàn bộ đánh dấu `[?]` + **Q-97** — không suy diễn công thức / đơn vị / miền trạng thái.
> **Blocker:** **không dựng wireframe `S-64`** cho tới khi có bảng trường thật; `S-64` cũng là **Giai đoạn 2** theo `brief.md:192` nên không chặn đợt wireframe hiện tại.

| Màn | Trường | Đọc/Ghi | Control | Ghi chú |
|---|---|---|---|---|
| S-64 Hoa hồng cá nhân (kỳ & phạm vi) | `commission_period` · `branch_id` | R | chip kỳ · selector chi nhánh | Kỳ hoa hồng (tháng · kỳ lương · tuỳ chọn) chưa chốt — Q-97; `branch_id` chỉ hiện khi nhân viên thuộc >1 chi nhánh (như `S-02`) |
| S-64 Hoa hồng cá nhân (số liệu) | `revenue_base` · `commission_rate` · `commission_amount` | R | card số tiền · list row | Doanh số tính hoa hồng · % hoa hồng · số tiền — công thức, đơn vị, cách làm tròn đều **chưa có bằng chứng** (Q-97). Không bịa `0` khi chưa có dữ liệu |
| S-64 Hoa hồng cá nhân (chi trả) | `payout_status` · `paid_at` | R | chip trạng thái · dòng ngày | Miền giá trị `payout_status` chưa có; `paid_at` rỗng = chưa chi trả (Q-97) |

## Chưa map (sau đợt 2)

- **Màn cần thực thể chưa có dữ liệu:** S-21g Tab Tiền sử (web chưa thấy — IA §9 #5) · S-33 Bệnh án · P-35 Bệnh án của tôi (Q-51, M-S8 ~10%) · S-15 Doanh thu tạm tính (báo cáo, chưa khảo sát `/report/fin`).
- **Màn không gắn thực thể dữ liệu nào** (chỉ là hành vi tài khoản/hệ thống): S-00 Splash · S-03 Quên mật khẩu (IA Q-01) · S-04 Khoá phiên · S-05 Cài đặt bảo mật · S-61 Đổi mật khẩu · S-63 Trợ giúp / phiên bản · P-00 · P-01 · P-04 · P-05 · P-57 Trợ giúp / hotline · màn "Không có quyền truy cập" (roles-permissions §4).
- **Không thuộc 10 thực thể:** S-13 Cảnh báo tồn kho (kho thuốc — ngoài phạm vi mobile, chỉ push).
- **Ngoài phạm vi mobile:** cột `Excel` / `Download` / `Tải xuống`, `Ẩn/hiện cột`, `Dạng bảng` / `Dạng danh sách`, phân trang `20/50/100/200/500`, `Thêm tab mới` + tab `Untitled`, công tắc `Đã thu tiền đầy đủ trong ngày`, nút `Hiển thị cột` / `Thao tác` của màn Khiếu nại, `Xuất excel` của màn Chăm sóc — không map sang màn nào (glossary §3).
