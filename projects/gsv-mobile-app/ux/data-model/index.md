# Từ điển dữ liệu — GSV Mobile App

> **Phạm vi:** 10 thực thể Must-have suy ra từ `ux/IA-Architecture.md` §3 và `research/web-system/`.
> **Trạng thái:** **đủ 10/10 thực thể — 173 trường**. Schema pilot (`khach-hang.md`) đã được user duyệt 2026-11-26; 9 thực thể còn lại làm theo đúng mẫu đó.
> **Nguồn:** `research/web-system/` (khảo sát web 26/11/2026) · `brief.md` · `IA-Architecture.md` · tài liệu BA (M-S1…M-S8, M-P1…M-P10).
> **Trạng thái dữ liệu:** mọi ô `?` / `[?]` là chỗ **chưa có bằng chứng**, không phải chỗ bỏ trống; mỗi ô đều có mã `Q-xx`.

## 1. Danh mục thực thể

| # | Thực thể | Mã | Module | Mức đủ | File | Trạng thái |
|---|---|---|---|---|---|---|
| 1 | Khách hàng | `customer` | M-S3 · M-S4 · M-P2 | Một phần (29% trường Đủ) | `khach-hang.md` | Đủ file |
| 2 | Lịch hẹn | `appointment` | M-S4 · M-P3 · M-P4 | Một phần (38% trường Đủ — 8/21) | `lich-hen.md` | Đủ file |
| 3 | Ca khám | `examination` | M-S6 · M-P5 | Một phần (24% trường Đủ — 4/17) | `ca-kham.md` | Đủ file |
| 4 | Đơn thuốc | `prescription` | M-S6 · M-P6 | Một phần (15% trường Đủ — 3/21) | `don-thuoc.md` | Đủ file |
| 5 | Phiếu thu | `payment_voucher` | M-S7 · M-P8 | Một phần (20% trường Đủ — 3/15) | `phieu-thu.md` | Đủ file |
| 6 | Việc CSKH | `care_task` | M-S5 · M-P10 | Một phần (14% trường Đủ — 3/21) | `viec-cskh.md` | Đủ file |
| 7 | Khiếu nại | `complaint` | M-S5 · M-P10 | Một phần (29% trường Đủ — 4/14) | `khieu-nai.md` | Đủ file |
| 8 | Gói dịch vụ | `service_package` | M-S3 · M-P7 | Một phần (7% trường Đủ — 1/14) | `goi-dich-vu.md` | Đủ file |
| 9 | Nhân viên / Chi nhánh / Vai trò | `staff` / `branch` / `role` | M-S1 · M-S2 · toàn hệ thống | Một phần (17% trường Đủ — 3/18) | `nhan-vien-chi-nhanh.md` | Đủ file |
| 10 | Thông báo | `notification` | M-P10 · push cả 2 app | Một phần (7% trường Đủ — 1/14) | `thong-bao.md` | Đủ file |

> Thực thể #9 gộp 3 bảng vì luôn được dùng cùng nhau (chọn chi nhánh, người tạo, người xử lý, phân quyền menu). Khi làm sẽ tách bảng trường theo từng bảng, giữ một file.
>
> **Chưa có file (không tính vào 10/10):** `commission` (Hoa hồng cá nhân — màn mới `S-64`, QĐ #6). Chưa khảo sát phân hệ báo cáo hoa hồng ⇒ mới có **đề xuất 7 trường** ở `screens-fields.md`, chưa đủ bằng chứng để thành thực thể. **Blocker wireframe `S-64`**; `S-64` là Giai đoạn 2 (`brief.md:192`) nên không chặn đợt hiện tại.

## 2. Quy ước key của dự án

1. **`snake_case`**, tiếng Anh không dấu, không viết hoa, không tiền tố tên bảng (`full_name`, không `customer_full_name`).
2. **Không dùng tiền tố `m_` cho trường mobile-only.** Chọn cách thứ hai của skill: đánh dấu bằng cột `Trạng thái = Mobile-only` + ghi `Mobile-only` ở cột `Nguồn`. Lý do: mobile và Desktop dùng chung backend, tiền tố sẽ tạo cảm giác "hai bộ dữ liệu".
3. **Hậu tố quy ước:** `_id` cho khoá ngoại (`branch_id`, `care_staff_id`) · `_at` cho thời điểm (`created_at`, `last_transaction_at`) · `_label` / `_display` cho giá trị suy ra để hiển thị · `_count` / `_total` cho số tổng hợp.
4. **Key giữ theo tên nghiệp vụ web** khi web đã có khái niệm: `ma_kh`, `hang`, `nguon_kh`. Không đổi sang `customer_code` / `tier` để dev đối chiếu API `customer` nhanh.
5. **Nhãn UI** giữ nguyên văn của web (`Họ tên`, `Điện thoại`, `Hạng`…), trừ chỗ `glossary.md §4` yêu cầu đổi (`Số điện thoại` ở màn có chỗ rộng, `Điện thoại` trong bảng hẹp).
6. **Enum** đặt tên `enum(<nhóm_snake_case>)` theo nhóm nghiệp vụ, không theo bảng: `enum(gioi_tinh)`, `enum(tinh_thanh)`.
7. **Kiểu `?`** = chưa có bằng chứng về kiểu/độ dài. Không suy diễn `varchar(n)`, `text`, `char(n)`. Trường có kiểu `?` bắt buộc có `Q-xx` ở `Kiểm tra` hoặc `Trạng thái`.
8. **`Null = ?`** = web không công bố ràng buộc DB. Dấu `*` trên form web chỉ ghi vào `Control UI` (mức giao diện), không suy ra `NOT NULL`.
9. **PII** ghi ở cột `Kiểm tra`: họ tên, SĐT, email, địa chỉ, ngày sinh, dữ liệu bệnh án. Không dùng dữ liệu khách thật trong ảnh chụp / file mẫu.
10. **Mã câu hỏi:** `Q-01…Q-21` đã dùng trong `IA-Architecture.md`. Từ điển dữ liệu dùng **từ `Q-30`** để không trùng; khi cần tham chiếu câu hỏi của IA thì ghi rõ `IA Q-12`.

## 3. Coverage

| Chỉ số | Giá trị |
|---|---|
| Thực thể có file | **10 / 10** |
| Tổng trường | **173** |
| Trường `Đủ` | 35 (20%) |
| Trường `Một phần` | 69 (40%) |
| Trường `Mobile-only` | 21 (12%) |
| Trường `[?]` chờ trả lời | 48 (28%) — mỗi ô có `Q-xx` |
| Màn có mapping (`screens-fields.md`) | **56 mã màn** = 78% của 72 mã IA (16 mã còn lại ở mục `Chưa map`: `S-21g` `S-33` `P-35` `S-15` + 11 màn không gắn thực thể + `S-13`). Số `58`/`59` ở bản trước là đếm tay sai — đã đối lại bằng cách đếm dòng bảng |
| Câu hỏi mở | **Q-30 … Q-90 + Q-97 … Q-101** (66 câu) — `Q-91…Q-96` đã dùng ở `sitemap-by-role.md` (câu hỏi cấp màn), nên từ điển nhảy sang `Q-97` để không trùng mã |
| Audit `audit-data-dictionary.py` | **PASS** — 10 thực thể · 173 trường · 0 lỗi · 0 cảnh báo |

Phân bố theo thực thể (số trường · % `Đủ`):

| Thực thể | Trường | Đủ | Một phần | Mobile-only | `[?]` |
|---|---|---|---|---|---|
| Khách hàng | 17 | 5 | 8 | 1 | 3 |
| Lịch hẹn | 21 | 8 | 10 | 1 | 2 |
| Ca khám | 17 | 4 | 9 | 1 | 3 |
| Đơn thuốc | 22 | 3 | 9 | 0 | 10 |
| Phiếu thu | 15 | 3 | 7 | 0 | 5 |
| Việc CSKH | 21 | 3 | 11 | 4 | 3 |
| Khiếu nại | 14 | 4 | 6 | 3 | 1 |
| Gói dịch vụ | 14 | 1 | 2 | 0 | 11 |
| Nhân viên / Chi nhánh / Vai trò | 18 | 3 | 7 | 0 | 8 |
| Thông báo | 14 | 1 | 0 | 11 | 2 |

Kiểm tra schema:

```bash
python3 .opencode/skills/ux-design/ux-data-dictionary/scripts/audit-data-dictionary.py projects/gsv-mobile-app/ux/data-model
```

## 4. Câu hỏi mở (gom từ toàn bộ file thực thể)

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-30 | Độ dài tối đa + định dạng của `ma_kh`, `full_name`, `phone`, `address` (maxLength, ký tự cho phép, mask)? | `ma_kh` · `full_name` · `phone` · `address` | Backend/BA |
| Q-31 | Hệ thống trung tâm có field email khách hàng không; độ dài, chuẩn xác thực, có bắt buộc? | `email` | Backend |
| Q-32 | `Hạng` khách hàng: bao nhiêu bậc, tên gọi, ai gán, có hiển thị trên mobile? | `hang` | BA |
| Q-33 | Danh mục `Nguồn KH` gồm giá trị nào? | `nguon_kh` | BA |
| Q-34 | Danh mục `Xã/Phường` lấy từ API nào, phụ thuộc mã tỉnh, có cần offline? | `ward` | Backend |
| Q-35 | `Ngày giao dịch` định nghĩa là gì, kiểu date hay timestamp? | `last_transaction_at` | BA |
| Q-36 | `Nhân viên chăm sóc` có trùng `Tele phụ trách` / `Telesale` không, khoá nối bảng nào? | `care_staff_id` | BA/backend |
| Q-37 | Ràng buộc DB: trường nào `NOT NULL`; mobile có được bắt buộc thêm SĐT / chặn ngày sinh tương lai? | `full_name` · `phone` · `dob` · `address` | Backend/BA |
| Q-38 | Cho phép trùng số điện thoại không; SĐT lưu `0xxxxxxxxx` hay `+84…`? | `phone` | Backend |
| Q-39 | Khối `Thông tin chi tiết` của form web (mở ra trống) là gì, có lên mobile? | (toàn thực thể) | BA |
| Q-40 | "Phân loại KH" ở brief §7 có phải `Hạng` không; "phân loại VIP" là trường nào? | `hang` | BA |
| Q-41 | `Mã KH` unique toàn hệ thống hay theo chi nhánh; bảng `branch`/`staff` dùng khoá `id` hay mã nghiệp vụ? | `ma_kh` · `branch_id` · `created_by` · `care_staff_id` | Backend |
| Q-42 | Hồ sơ khách có trạng thái (hoạt động / ngưng / xoá mềm) không; S-20 có lọc trạng thái? | (toàn thực thể) | BA/backend |
| Q-43 | Liên kết tài khoản Patient App ↔ hồ sơ khách nằm ở trường nào; 1 khách có nhiều tài khoản? | (chưa có trường) | Backend/BA |
| Q-44 | Khoá của Lịch hẹn / Ca khám / Đơn thuốc / Phiếu thu dùng `uuid` hay mã nghiệp vụ; mã (`Mã khám bệnh`, `Mã`, `Mã phiếu`) sinh theo quy tắc nào, unique toàn hệ thống hay theo chi nhánh? | `id` · `ma_kham` · `ma_don` · `ma_phieu` | Backend/BA |
| Q-45 | Cột `Bác sĩ/Tư vấn` của web gộp 2 vai trò — điều kiện hiển thị thế nào; `Telesale` và `Tele phụ trách` có phải cùng một trường/người không? | `doctor_id` · `consultant_id` | BA |
| Q-46 | Danh mục `Nguồn lịch hẹn` gồm những giá trị nào (có trùng `Nguồn KH` không); lịch khách tự đặt qua Patient App sinh nguồn gì? | `source` | BA |
| Q-47 | Danh mục dịch vụ đầy đủ (ngoài `Chăm sóc da`, `Làm đẹp`), khoá bảng dịch vụ, và `Dịch vụ quan tâm` là chọn từ danh mục hay nhập tự do? | `service_interest` | BA/backend |
| Q-48 | Độ dài tối đa (DB) + quy tắc của các trường ghi chú: lịch hẹn, ghi chú trước khám, chẩn đoán, kết luận, lời dặn bác sĩ, ghi chú đơn thuốc, ghi chú phiếu thu? | `note` · `pre_exam_note` · `diagnosis` · `conclusion` · `doctor_advice` | Backend |
| Q-49 | "Đã đến / Không đến / Đã nhắc" là trạng thái của Lịch hẹn hay là Việc CSKH riêng; màn S-46 (khách hẹn không đến) lấy dữ liệu từ đâu? | `appointment.status` | BA |
| Q-50 | Danh mục `Mẫu khám` gồm gì, có khoá id, có bắt buộc khi tạo ca khám; cột `Loại khám` của danh sách khám có trùng `Mục khám`; `Ngày khám` có chặn ngày tương lai? | `exam_template_id` · `exam_type` · `exam_date` | BA |
| Q-51 | 5 nhóm nội dung khám (bệnh sử, khám lâm sàng, hướng xử trí, lời dặn), ICD-10, bệnh án (nháp/chờ ký/đã ký), chỉ định dịch vụ, ảnh cận lâm sàng nằm ở bảng/màn nào; ca khám ↔ bệnh án 1–1 hay 1–n; mobile có lưu nháp được không? | `record_status` · `draft_saved_at` · (trường chưa có) | BA/backend |
| Q-52 | Công thức tiền: `Số tiền` − `Chiết khấu` = `Tổng tiền sau CK`; `Đã TT` của ca khám lấy từ phiếu thu nào, 1 ca khám có nhiều phiếu thu; `Phải thu` − `Đã thu` = `Còn lại`? | `amount` · `total_after_discount` · `paid_amount` · `due_amount` · `remaining_amount` | BA/backend |
| Q-53 | Phiếu thu có bảng dòng thu riêng không (`Mã hàng` · `Tên hàng` · `ĐVT` · `SL` · `Đơn giá` · `Thành tiền` · `% CK` · `Tiền CK`); `Nội dung` là text hay danh sách khoản; phiếu gắn với khoản nào; `Còn lại` có cho âm; điều kiện chuyển trạng thái `Tạo mới → Hoàn thành / Nộp thiếu`? | `content` · `total_amount` · `remaining_amount` · `status` | Backend/BA |
| Q-54 | Danh mục `Hình thức thu` chuẩn (tiền mặt / chuyển khoản / QR / ví?); `Chi tiết hình thức thu` lưu gì; thu nhanh trên mobile được dùng hình thức nào? | `payment_method` · `payment_method_detail` | BA/backend |
| Q-55 | `Loại` phiếu thu (resource `fin/payment-voucher-type`) là gì, có giá trị nào, ảnh hưởng hiển thị gì? | `voucher_type` | BA/backend |
| Q-56 | Cấu trúc dòng thuốc: danh mục thuốc (`inv-item`) có trường gì; liều dùng lưu kiểu gì (4 ô sáng/trưa/chiều/tối hay số lần/ngày); số lượng nguyên hay thập phân; có lưu tên thuốc bản sao; đơn giá để tính thành tiền từ đâu? | `prescription_item` (8 trường) | Backend/BA |
| Q-57 | Đơn thuốc gắn với ca khám nào (form không có field ca khám); 1 ca khám có nhiều đơn thuốc; P-32 nhóm "theo lần khám" bằng khoá nào? | `examination_id` | BA/backend |
| Q-58 | `Chọn kho` của đơn thuốc là gì (kho mặc định theo chi nhánh? bắt buộc?); `Tổng tiền` đơn thuốc dùng cho báo cáo nào, có gắn phiếu thu / bán hàng không? | `warehouse_id` · `total_amount` | BA |
| Q-59 | Trường nào của ca khám / đơn thuốc được hiển thị cho khách (P-31, P-33): `Ghi chú trước khám`, `Kết luận`, `Ghi chú`, `Chẩn đoán` là nội bộ hay cho khách xem? | `pre_exam_note` · `conclusion` · `prescription.note` · `diagnosis` | BA |
| Q-60 | 4 loại việc CSKH (nhắc hẹn · chăm sóc sau điều trị · khách hẹn không đến · sinh nhật) là một bảng có cột loại hay 4 bảng riêng; khoá `uuid` hay mã nghiệp vụ; có API `care`/`customer-care` không (bundle chỉ có `report/care`)? | `care_task.id` · `care_task.task_type` | Backend/BA |
| Q-61 | Bộ giá trị cột `Trạng thái` và `Xử lý` của 4 màn CSKH (đều 0 dòng); hai cột khác nhau thế nào; `Nguồn chăm sóc` + `Người xử lý` (Sinh nhật) có dùng chung `Người nhắc` không? | `care_task.status` · `care_task.process_status` · `care_task.handler_id` | BA |
| Q-62 | `1 ngày` / `7 ngày` / `1 tháng` (Chăm sóc sau điều trị) là thuộc tính lưu hay bộ lọc; ngày chăm sóc lưu ở trường nào, `date` hay `timestamp`, dự kiến hay thực hiện? | `care_task.care_interval` · `care_task.care_date` | BA/backend |
| Q-63 | Cột `Loại` ở Nhắc hẹn / Khách hẹn không đến và dropdown `Điều trị`/`Chăm sóc` ở Chăm sóc sau điều trị có phải cùng một trường? | `care_task.care_type` | BA |
| Q-64 | `Ghi chú nhắc hẹn` khác `Ghi chú` thế nào; độ dài DB từng trường; có dùng mẫu câu nhanh không? | `care_task.note` · `care_task.remind_note` | Backend/BA |
| Q-65 | Danh mục `Nguồn nhắc lịch` gồm giá trị nào (điện thoại / Zalo / Facebook / SMS / tự động)? | `care_task.remind_source` | BA |
| Q-66 | Danh mục kết quả chăm sóc / kết quả cuộc gọi (IA Q-17) gồm giá trị nào; có bắt buộc khi đánh dấu "đã chăm sóc"? | `care_task.call_result` | BA |
| Q-67 | "Đánh dấu đã chăm sóc" ghi vào `Trạng thái`, `Xử lý` hay trường thời điểm riêng; có lưu ai đánh dấu + lúc nào? | `care_task.care_done_at` · `care_task.status` | BA/backend |
| Q-68 | Mobile có lưu kênh liên hệ đã dùng (gọi / Zalo / SMS) thành trường để báo cáo không? | `care_task.channel` | BA |
| Q-69 | Khoá khiếu nại `uuid` hay mã nghiệp vụ; khiếu nại có mã hiển thị cho khách (P-56) không; chi nhánh lưu trên khiếu nại hay suy từ khách? | `complaint.id` · `complaint.branch_id` | Backend/BA |
| Q-70 | Độ dài tối đa DB của `Nội dung khiếu nại` và `Nội dung xử lý`; có giới hạn ký tự/số dòng trên app? | `complaint.content` · `complaint.process_content` | Backend |
| Q-71 | Bộ lọc `Từ ngày` – `Đến ngày` của màn Khiếu nại lọc theo ngày gửi hay ngày xử lý; có trường ngày gửi riêng? | `complaint.created_at` · `complaint.process_date` | BA/backend |
| Q-72 | Khiếu nại có ảnh đính kèm không (web không có — forms.md §5); nếu có: số ảnh, dung lượng, bắt buộc, lưu ở đâu? | `complaint.attachments` | BA/backend |
| Q-73 | "Đánh giá dịch vụ" (brief §7) là cùng Khiếu nại hay thực thể riêng; thang điểm mấy bậc; có hiển thị cho nhân viên? | `complaint.rating` | BA |
| Q-74 | Ai được đổi trạng thái khiếu nại trên mobile; chuyển `Đã xử lý` có bắt buộc nhập nội dung + tự sinh ngày + gán người xử lý; có ghi log? | `complaint.status` · `complaint.process_date` · `complaint.handler_id` | BA/backend |
| Q-75 | Cấu trúc gói: `service-combo` / `service-combo-detail` / `service-info` lưu trường gì, khoá chính; bản ghi "khách mua gói" nằm ở đâu; mua lại cùng gói thì tạo mới hay cộng buổi; có phân biệt combo và dịch vụ lẻ? | `service_package.id` · `package_type` · `purchased_at` | Backend/BA |
| Q-76 | Danh mục dịch vụ đầy đủ + khoá bảng dịch vụ; tên gói hiển thị cho khách lấy từ trường nào? | `service_package.service_id` · `service_name` | BA/backend |
| Q-77 | Tổng buổi / đã dùng / còn lại / hạn dùng là trường lưu hay tính từ buổi điều trị; đơn vị buổi hay suất; `Còn lại` có cho âm; hạn theo ngày hay lần khám cuối; có cảnh báo sắp hết hạn? | `total_sessions` · `used_sessions` · `remaining_sessions` · `valid_from` · `valid_to` | BA/backend |
| Q-78 | Tiến trình điều trị gồm bước/trạng thái nào; từng buổi điều trị lưu trường gì; `Mục khám` "Khám làm tiếp liệu trình" có trừ buổi vào gói? | `service_package.progress_status` · (buổi điều trị) | BA |
| Q-79 | Gói dịch vụ có gắn phiếu thu / thanh toán không; giá gói lấy từ đâu; mobile có hiển thị giá và công nợ của gói? | `service_package.purchased_at` · (quan hệ Phiếu thu) | BA/backend |
| Q-80 | Ai được tạo / gán / sửa gói cho khách; mobile chỉ xem hay được gán gói tại quầy; có ghi log? | (toàn thực thể) | BA |
| Q-81 | Bảng `user` và `staff` là một hay hai; khoá `uuid` hay mã nghiệp vụ; `profile.user_id` của `/account/info` là khoá nào; nhân viên có mã hiển thị; `username` có phải email? | `staff.staff_id` · `staff.username` | Backend |
| Q-82 | Nhân viên có danh mục `Chức danh` (BS / BS CK1 / KTV / Telesale / Lễ tân); có trạng thái tài khoản (hoạt động / khoá / nghỉ việc); độ dài `Họ tên`? | `staff.title` · `staff.status` · `staff.full_name` | Backend/BA |
| Q-83 | Bảng `branch`: khoá, mã, địa chỉ, trạng thái; Nhân viên ↔ Chi nhánh là n–n hay 1 chi nhánh + mảng; `Chi nhánh mặc định` lưu ở đâu; danh mục chi nhánh đầy đủ? | `branch.*` · `staff_branch_id` · `default_branch_id` | Backend/BA |
| Q-84 | Vai trò có khoá nghiệp vụ; `Số quyền` tính từ đâu; có API trả danh sách **mã quyền** để mobile ẩn/hiện tab; 1 nhân viên có nhiều vai trò? | `role.role_id` · `permission_count` · `permission_matrix` · `staff_role_id` | Backend/BA |
| Q-85 | Mobile có cần màn danh sách nhân viên / chi nhánh / vai trò, hay chỉ dùng làm dữ liệu tham chiếu (chọn chi nhánh, hiện người tạo/người xử lý, ẩn/hiện tab)? | (toàn thực thể) | BA |
| Q-86 | Backend đã có bảng/endpoint thông báo chưa (bundle không có resource); lịch sử thông báo lưu ở đâu, khoá gì; bộ **mã loại thông báo** chính thức? | `notification.id` · `notification.type` | Backend/BA |
| Q-87 | Giới hạn ký tự `Tiêu đề` / `Nội dung` của push; có mẫu thông báo soạn sẵn; nội dung nào cấm đưa vào push (dữ liệu y tế)? | `notification.title` · `notification.body` | BA/backend |
| Q-88 | `Người nhận` là nhân viên hay khách (khoá đa hình hay 2 bảng); 1 thông báo nhiều người nhận lưu thế nào; `ref_type`/`ref_id` có tồn tại để mở đúng bản ghi? | `notification.recipient_id` · `ref_type` · `ref_id` | Backend |
| Q-89 | Có thông báo trong app song song push; có cần `Trạng thái gửi` + gửi lại khi khách không nhận push; đánh dấu đã đọc theo hành vi nào? | `notification.channel` · `delivery_status` · `sent_at` · `read_at` | BA/backend |
| Q-90 | Cài đặt nhận thông báo (P-54, S-62): danh mục loại được bật/tắt; loại giao dịch nào bắt buộc nhận; lưu ở đâu? | (Cài đặt nhận thông báo) | BA/backend |
| Q-97 | **Hoa hồng cá nhân (`S-64`)**: có bảng/endpoint hoa hồng trên hệ thống trung tâm không; kỳ hoa hồng (tháng / kỳ lương / tuỳ chọn); doanh số tính hoa hồng lấy từ đâu (phiếu thu · ca khám · gói); % hoa hồng lưu theo nhân viên / dịch vụ / bậc; trạng thái chi trả gồm giá trị nào; có xem được hoa hồng của nhân viên khác không? | `commission_period` · `revenue_base` · `commission_rate` · `commission_amount` · `payout_status` · `paid_at` | BA/backend |
| Q-98 | **Luồng kết thúc khám (`S-31`)**: "Cho về" là **hành động nghiệp vụ riêng** (endpoint/màn riêng, có ghi nhận thời điểm ra về) hay chỉ là kết quả của việc đặt `Trạng thái khám = Đã thực hiện`? Có bắt buộc nhập `Chẩn đoán`/`Kết luận` trước khi cho về? Có cảnh báo khi còn chỉ định dịch vụ chưa thực hiện / công nợ chưa thu? | `status` · `diagnosis` · `conclusion` | BA/backend |
| Q-99 | **Chỉ định dịch vụ trong ca khám**: bảng/màn nào của web (không có trên form ca khám đã khảo sát); mỗi dòng chỉ định gồm trường gì (dịch vụ, số buổi/số lượng, đơn giá, chiết khấu, trạng thái thực hiện, người chỉ định, thời điểm); có sinh **dòng phải thu**/phiếu thu hay chỉ ghi nhận để điều dưỡng thực hiện; chỉ định có sửa/huỷ được sau khi lưu? | `service_order.*` (chưa có) · quan hệ Ca khám 1–n Chỉ định dịch vụ | BA/backend |
| Q-100 | **Hẹn tái khám trong ca khám**: có trường `Ngày tái khám` / `Số ngày tái khám` lưu trên ca khám không, hay bắt buộc tạo **lịch hẹn mới** (liên kết ca khám ↔ lịch hẹn)? Có giá trị mặc định theo `Mục khám`/dịch vụ; ai xác nhận với khách (bác sĩ hay lễ tân); khách không đến thì xử lý ở đâu? | `rebook_date` · `rebook_days` (chưa có) · quan hệ Ca khám 0–1 Lịch hẹn | BA |
| Q-101 | **Khoá sửa sau khi kết thúc khám**: ca `Đã thực hiện` còn sửa `Chẩn đoán`/`Kết luận`/kê đơn/chỉ định dịch vụ được không; sửa có ghi log/phiên bản bệnh án; bác sĩ khác (hoặc cùng bác sĩ ngày hôm sau) mở lại được không; huỷ ca (`Hủy bỏ`) có cần lý do? | `record_status` · `diagnosis` · `conclusion` · (audit bệnh án) | BA/backend |

## 5. Việc tiếp theo

1. **Trả lời câu hỏi mở** — ưu tiên các câu chặn wireframe: `Q-30` (độ dài `ma_kh`/`full_name`/`phone`/`address`) · `Q-37` (NOT NULL) · `Q-38` (định dạng SĐT) · `Q-44` (mã lịch hẹn / mã ca khám / mã đơn / mã phiếu) · `Q-51` (nội dung khám + ICD-10) · `Q-56` (cấu trúc dòng thuốc) · `Q-75…Q-78` (gói dịch vụ) · `Q-86…Q-89` (thông báo).
2. **Wireframe** dùng cột `Trường (key)` làm checklist: mỗi ô ghi `Field/<key>`; field không có trong từ điển = blocker.
   - **`S-64` Hoa hồng cá nhân** là màn duy nhất hiện **chưa có thực thể** ⇒ chỉ dựng khung + `[?]` khi tới Giai đoạn 2, sau khi trả lời `Q-97`.
3. **Gói dịch vụ (7% Đủ) và Thông báo (7% Đủ)** chưa đủ mức field → chỉ dựng khung + empty state, không cam kết lưới field cho tới khi có câu trả lời.
4. **48 trường `[?]`** không chặn dựng khung màn, nhưng chặn `maxLength` / keyboard / validation — chốt trước khi sang UI chi tiết.
5. **Figma:** bảng dữ liệu dạng visual ở `Section/GSV · Data Dictionary` (file `MoRZoglm5QBEAMhABK607c`, page ` ↳ UX Architecture`) — mỗi thực thể một card, cùng style bảng với `Section/GSV · IA Tables`.
