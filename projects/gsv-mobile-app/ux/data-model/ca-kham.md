# Ca khám

| Mục | Nội dung |
|---|---|
| Tên thực thể | Ca khám |
| Mã | examination |
| Module | M-S6 (Khám bệnh) · M-S2 (Trang chủ) · M-S8 (Bệnh án — một phần) · M-P5 (Lịch sử khám) |
| Màn dùng | S-21d · S-30 · S-31 · P-30 · P-31 (`S-14` Ca khám hôm nay **bỏ toàn hệ thống** 27/11/2026 — QĐ #5/F6) |
| Khoá chính | `ma_kham` — mã nghiệp vụ `Mã khám bệnh` (IA §3); quy tắc sinh mã + kiểu chưa xác nhận (Q-44) |
| Quan hệ | n–1 Khách hàng · n–1 Bác sĩ (nhân viên) · n–1 Chi nhánh · 1–n Đơn thuốc · 0–1 Lịch hẹn · 1–1 Bệnh án (chưa có bảng) · 1–n Chỉ định dịch vụ (chưa có bảng) · 1–n Ảnh cận lâm sàng (chưa có bảng) |
| Mức đủ | Một phần — 24% trường Đủ (4/17) · 9 trường Một phần · 3 trường `[?]` · 1 mobile-only. Lý do: web **chưa có màn chi tiết ca khám** nên 5 nhóm nội dung khám (bệnh sử, lâm sàng, chẩn đoán, hướng xử trí, lời dặn), ICD-10 và trạng thái ký bệnh án **không có bằng chứng** (gap-vs-ba M-S6 ≈ 40%); danh mục `Mẫu khám` trống |

> **Cách đọc bảng:** `Kiểu = ?` nghĩa là **chưa có bằng chứng** về kiểu/độ dài — không suy diễn `varchar(n)`. Mỗi `?` đều có mã `Q-xx` ở cột `Kiểm tra` hoặc `Trạng thái`, chi tiết ở `index.md` §4. `Control UI` có `*` = bắt buộc **ở giao diện** (không đồng nghĩa `NOT NULL` ở DB). Dữ liệu bệnh án / chẩn đoán / kết luận là **dữ liệu y tế** → đánh dấu `PII` ở cột `Kiểm tra`.

## Trường

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `ma_kham` | Mã khám bệnh | ? | ? | NOT NULL | Hệ thống sinh | unique | IA §3 xác định đây là định danh hiển thị của ca khám; quy tắc sinh + phạm vi unique theo chi nhánh hay toàn hệ thống chưa rõ (Q-44) | read-only | IA §3 · screens.json examination.tableHeaders (`Mã khám bệnh`) | [?] Q-44 |
| 2 | `status` | Trạng thái | enum(trang_thai_kham) | 1 giá trị | ? | `Chưa thực hiện` | `Chưa thực hiện` · `Đã thực hiện` · `Hủy bỏ` | Web đánh dấu bắt buộc (✔) khi tạo ca; mobile giữ **nguyên 3 giá trị**, không tự thêm "Chờ khám / Đã khám" (enums.md ghi chú 2–3) | chip · filter | forms.md §3 · enums.md (Trạng thái khám) | Đủ |
| 3 | `customer_id` | Bệnh nhân | FK customer.ma_kh | `KH` + 6 số (theo `ma_kh`) | ? | — | FK customer.ma_kh | Nhãn `Bệnh nhân` chỉ dùng trong ngữ cảnh khám (glossary §1); kiểu khoá `ma_kh` chưa xác nhận (Q-30); web không đánh dấu bắt buộc nhưng phải chọn khách mới lưu được | search* · autofill | forms.md §3 · screens.json examination.tableHeaders (`Bệnh nhân`, `Mã KH`) · glossary §1 | Một phần |
| 4 | `doctor_id` | Bác sĩ | FK staff.id | ? | ? | Người đăng nhập (form web mặc định = bác sĩ đang đăng nhập) | FK staff.id (`Trần Văn Anh` · `Vũ Thanh Bình`) | S-30 chỉ hiện ca của bác sĩ đăng nhập → lọc theo trường này (IA §4.2); khoá bảng staff chưa xác nhận (Q-41) | select* · read-only khi là chính mình | forms.md §3 · enums.md (Bác sĩ) | Một phần |
| 5 | `exam_type` | Mục khám | enum(muc_kham) | 1 giá trị | ? | — | `Khám da liễu` · `Khám thẩm mỹ` · `Tái khám (Không thu tiền)` · `Khám online` · `Khám làm tiếp liệu trình` · `Khám lại sau 7 ngày` | Web bắt buộc (✔). Cột `Loại khám` trên danh sách khám **nhiều khả năng trùng** trường này nhưng chưa xác thực được (Q-50) — không tạo trường thứ hai | select* · chip | forms.md §3 · enums.md (Mục khám) · glossary §1 | Đủ |
| 6 | `exam_template_id` | Mẫu khám | ? | ? | ? | — | ? — dropdown trống khi khảo sát; là danh mục mẫu bệnh án, chưa có giá trị nào (Q-50) | Bắt buộc trên web (✔) nhưng mobile chưa có danh mục → tạm ẩn, không chặn luồng khám | select* | forms.md §3 · enums.md (Chưa lấy được) · glossary §1 | [?] Q-50 |
| 7 | `exam_date` | Ngày khám | date | dd/MM/yyyy | ? | — | — | Web bắt buộc (✔); có chặn ngày tương lai / ngày quá xa không chưa rõ (Q-50) | date* | forms.md §3 · screens.json examination.tableHeaders (`Ngày khám`) | Đủ |
| 8 | `pre_exam_note` | Ghi chú trước khám | text | ? | ? | — | — | **PII · dữ liệu y tế.** Web textarea có mẫu câu `@` → mobile dùng nút `Mẫu câu`; cột danh sách gọi là `Ghi chú`; độ dài DB chưa rõ (Q-48); có hiện cho khách ở P-31 không chưa chốt (Q-59) | textarea · `Mẫu câu` | forms.md §3 · screens.json examination.tableHeaders (`Ghi chú`) | Một phần |
| 9 | `amount` | Số tiền | decimal(12,0) | 0–…, đơn vị `đ` | ? | `0` | — | Tiền VND theo quy ước dự án; quan hệ với `Chiết khấu` và `Đã TT` chưa rõ (Q-52); web cho nhập tay, không ràng buộc | number · number pad | forms.md §3 | Một phần |
| 10 | `total_after_discount` | Tổng tiền sau CK | decimal(12,0) | 0–…, đơn vị `đ` | ? | `0` | — | Trường suy ra (derived) = `amount` − chiết khấu. `Chiết khấu` **không đưa lên mobile** (forms.md §3) → mobile chỉ hiển thị, không sửa | read-only | forms.md §3 · screens.json examination.tableHeaders (`Tổng tiền`) | Một phần |
| 11 | `paid_amount` | Đã TT | decimal(12,0) | 0–…, đơn vị `đ` | ? | `0` | — | Suy ra từ (các) phiếu thu gắn với ca khám — khoá nối chưa rõ (Q-52, Q-53); mobile giữ cột này trên danh sách chờ khám (screen-inventory §4) | read-only | screens.json examination.tableHeaders (`Đã TT`) · screen-inventory.md §4 | Một phần |
| 12 | `diagnosis` | Chẩn đoán | text | ? | ? | — | — | **PII · dữ liệu y tế.** Web không có màn chi tiết ca khám → nội dung khám nằm ở đâu chưa rõ (Q-51); P-31 chỉ hiện mức tóm tắt (brief §7); ẩn với vai trò không có quyền (IA §6) | textarea · read-only ở P-31 | screens.json examination.tableHeaders (`Chẩn đoán`) · forms.md §4 · Brief §7 | Một phần |
| 13 | `conclusion` | Kết luận | text | ? | ? | — | — | **PII · dữ liệu y tế.** Chưa rõ khác `Chẩn đoán` thế nào và có phải "hướng xử trí" trong BA không (Q-51); chỉ đọc với bác sĩ/kế toán, ẩn với vai trò khác | textarea · read-only ở P-31 | screens.json examination.tableHeaders (`Kết luận`) | Một phần |
| 14 | `record_status` | Trạng thái bệnh án | ? | ? | ? | `Nháp` (brief §6.2 yêu cầu "lưu nháp khi chưa xong") | ? — IA §3 ghi "Bệnh án (nháp/chờ ký/đã ký)" nhưng web không có màn bệnh án; enum thật + nơi lưu chưa có bằng chứng (Q-51) | Không cho sửa sau khi ký (brief §6.2, FR-12); ký số cuối cùng làm trên Desktop | chip · read-only | IA §3 · IA §4.2 S-31 · Brief §6.2 M-S8 | [?] Q-51 |
| 15 | `draft_saved_at` | Lưu nháp lúc | timestamp | dd/MM/yyyy HH:mm | ? | — | — | Mobile-only: brief §6.2 yêu cầu lưu nháp; IA §7 cần nhãn "Đã lưu nháp – chưa đồng bộ". Backend có lưu nháp/phiên bản nháp không chưa chốt (Q-51) | read-only (nhãn) | Brief §6.2 · IA §7 · Mobile-only | Mobile-only |
| 16 | `branch_id` | Chi nhánh | FK branch.id | ? | ? | Chi nhánh phiên đang chọn | FK branch.id (2 giá trị khảo sát: `Phòng khám da liễu ABC` · `Nhà Thuốc ABC`) | Khoá bảng chi nhánh chưa xác nhận (Q-41); web hiển thị ở cột danh sách, không cho sửa sau khi tạo | read-only · chip | screens.json examination.tableHeaders (`Chi nhánh`) · enums.md (Chi nhánh) | Một phần |
| 17 | `stt` | STT | integer | Số thứ tự | NOT NULL | Theo thứ tự chờ | — | Trường suy ra (derived). Web dùng `#`; mobile S-30 cần "thứ tự chờ" nhưng web **không có khái niệm này** (gap-vs-ba M-S6) → công thức xếp chờ chưa có | read-only | screens.json examination.tableHeaders (`#`) · gap-vs-ba.md §1 M-S6 | Đủ |

**Ngoài phạm vi mobile** (web có, mobile cố ý bỏ theo `forms.md §3`) — không đưa vào từ điển vì không màn nào dùng:

- `Chiết khấu` (`discount_amount`, number, đơn vị `đ`): thuộc nghiệp vụ Desktop.
- `Ghi chú trên hoá đơn điện tử` (text): phục vụ xuất HĐĐT, ngoài phạm vi mobile (brief §8).

**Chưa có trường vì chưa có bằng chứng** (ghi để orchestrator route, **không** bịa field): 5 nhóm nội dung khám theo BA (bệnh sử · khám lâm sàng · chẩn đoán · hướng xử trí · lời dặn), ICD-10, chỉ định dịch vụ, ảnh cận lâm sàng, trạng thái ký số → Q-51. **Hành động sau khám** (`Cho về` · `Kê dịch vụ` · `Hẹn tái khám`) chưa có bằng chứng trên web (chỉ `Kê đơn` là màn `/prescription` có thật) → Q-98 … Q-101.

## Quan hệ

| Từ thực thể | Kiểu | Đến thực thể | Khoá nối | Ghi chú |
|---|---|---|---|---|
| Ca khám | n–1 | Khách hàng | `customer_id` → `customer.ma_kh` | Form ca khám bắt buộc chọn `Bệnh nhân`; tab S-21d đọc theo khách |
| Ca khám | n–1 | Nhân viên (bác sĩ) | `doctor_id` → `staff.id` | S-30 lọc ca của bác sĩ đăng nhập |
| Ca khám | n–1 | Chi nhánh | `branch_id` → `branch.id` | Mọi danh sách lọc theo chi nhánh phiên |
| Ca khám | 1–n | Đơn thuốc | ? | Form đơn thuốc **không có** field ca khám (chỉ `Mã khách hàng`) → khoá nối chưa xác nhận (Q-57) |
| Ca khám | 0–1 | Lịch hẹn | ? | Không có khoá nối ở cả hai phía (Q-57); hẹn tái khám có tạo lịch hẹn mới gắn ca khám hay không chưa rõ (Q-100) |
| Ca khám | 1–1 | Bệnh án | ? | IA §3 vẽ Bệnh án dưới Ca khám nhưng chưa có bảng/màn trên web (Q-51) |
| Ca khám | 1–n | Chỉ định dịch vụ | ? | Không có trên form ca khám đã khảo sát (gap-vs-ba M-S6) → Q-51 · Q-99 |
| Ca khám | 1–n | Ảnh cận lâm sàng | ? | Mobile-only theo brief §6.2 (chụp ảnh bằng camera) — lưu ở đâu chưa có (Q-51) |
| Ca khám | 1–n | Phiếu thu | ? | `Đã TT` cần nguồn từ phiếu thu — chưa rõ 1 ca ↔ nhiều phiếu hay 1 phiếu (Q-52, Q-53) |

## Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-44 | Khoá của lịch hẹn / ca khám / đơn thuốc / phiếu thu dùng `uuid` hay mã nghiệp vụ; mã sinh theo quy tắc nào, unique toàn hệ thống hay theo chi nhánh? | `ma_kham` | Backend/BA |
| Q-48 | Độ dài tối đa (DB) + quy tắc của các trường ghi chú / chẩn đoán / kết luận / lời dặn? | `pre_exam_note` · `diagnosis` · `conclusion` | Backend |
| Q-50 | Danh mục `Mẫu khám` gồm gì, có khoá id, có bắt buộc khi tạo ca khám; cột `Loại khám` của danh sách khám có trùng `Mục khám` không; `Ngày khám` có chặn ngày tương lai không? | `exam_template_id` · `exam_type` · `exam_date` | BA |
| Q-51 | 5 nhóm nội dung khám (bệnh sử, khám lâm sàng, hướng xử trí, lời dặn), ICD-10, bệnh án (nháp/chờ ký/đã ký), chỉ định dịch vụ, ảnh cận lâm sàng nằm ở bảng/màn nào của hệ thống; ca khám ↔ bệnh án là 1–1 hay 1–n; mobile có lưu nháp được không? | `record_status` · `draft_saved_at` · (trường chưa có) | BA/backend |
| Q-52 | Công thức tiền của ca khám: `Số tiền` − `Chiết khấu` = `Tổng tiền sau CK` đúng không; `Đã TT` lấy từ phiếu thu nào, 1 ca khám có thể có nhiều phiếu thu? | `amount` · `total_after_discount` · `paid_amount` | BA/backend |
| Q-53 | Phiếu thu có bảng dòng thu riêng không; phiếu thu gắn với khoản nào (ca khám / đơn thuốc / gói dịch vụ)? | `paid_amount` | Backend/BA |
| Q-59 | Trường nào của ca khám được hiển thị cho khách ở P-31: `Ghi chú trước khám`, `Kết luận`, `Chẩn đoán` — mức tóm tắt theo cấu hình nào? | `pre_exam_note` · `conclusion` · `diagnosis` | BA |
| Q-30 | Độ dài + định dạng `ma_kh` (đã hỏi ở pilot) — ảnh hưởng ô chọn bệnh nhân | `customer_id` | Backend/BA |
| Q-41 | Bảng `branch` / `staff` dùng khoá `id` (uuid) hay mã nghiệp vụ? | `branch_id` · `doctor_id` | Backend |
| Q-98 | "Cho về" là hành động nghiệp vụ riêng hay chỉ là đặt `Trạng thái khám = Đã thực hiện`; có bắt buộc nhập chẩn đoán/kết luận trước khi cho về; có cảnh báo còn chỉ định/công nợ chưa xong? | `status` · `diagnosis` · `conclusion` | BA/backend |
| Q-99 | Chỉ định dịch vụ trong ca khám nằm ở bảng/màn nào; mỗi dòng gồm trường gì; có sinh dòng phải thu không; có sửa/huỷ sau khi lưu? | (bảng chưa có) · quan hệ 1–n Chỉ định dịch vụ | BA/backend |
| Q-100 | Hẹn tái khám: lưu ngày/số ngày tái khám trên ca khám hay tạo lịch hẹn mới; có mặc định theo dịch vụ; ai xác nhận với khách? | (trường chưa có) · quan hệ 0–1 Lịch hẹn | BA |
| Q-101 | Ca `Đã thực hiện` có được sửa chẩn đoán/kết luận/kê đơn/chỉ định không; sửa có ghi log/phiên bản; huỷ ca có cần lý do? | `record_status` · `diagnosis` · `conclusion` | BA/backend |
| IA Q-03 | Có API khung giờ/slot để biết ca nào đang chờ không (S-30 xếp theo thứ tự chờ)? | `stt` | Backend |
