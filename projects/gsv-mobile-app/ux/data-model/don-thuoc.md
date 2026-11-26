# Đơn thuốc

| Mục | Nội dung |
|---|---|
| Tên thực thể | Đơn thuốc |
| Mã | prescription |
| Module | M-S6 (Kê đơn) · M-S3 (tab Đơn thuốc) · M-P6 (Đơn thuốc của tôi) |
| Màn dùng | S-21e · S-32 · S-34 · P-30 · P-32 · P-33 |
| Khoá chính | `ma_don` — mã nghiệp vụ `Mã` (IA §3: "`Mã` + `Ngày`"); quy tắc sinh mã + kiểu chưa xác nhận (Q-44) |
| Quan hệ | n–1 Khách hàng · n–1 Bác sĩ (nhân viên) · n–1 Chi nhánh · 1–n Dòng thuốc (`prescription_item`) · 0–1 Ca khám (chưa có khoá nối) · 0–1 Kho (xuất thuốc) |
| Mức đủ | Một phần — 15% trường Đủ (3/21, tính cả 8 trường dòng thuốc) · 8 trường Một phần · 10 trường `[?]`. Lý do: form web mới mở được phần đầu đơn; **cấu trúc dòng thuốc** (liều, số lượng, đơn vị, cách dùng) và **danh mục thuốc/kho** chưa lấy được (gap-vs-ba M-S6, M-P6) → gần như toàn bộ bảng `prescription_item` là `[?] Q-56` |

> **Cách đọc bảng:** `Kiểu = ?` nghĩa là **chưa có bằng chứng** về kiểu/độ dài — không suy diễn `varchar(n)`. Mỗi `?` đều có mã `Q-xx` ở cột `Kiểm tra` hoặc `Trạng thái`, chi tiết ở `index.md` §4. `Control UI` có `*` = bắt buộc **ở giao diện**. Chẩn đoán / lời dặn là **dữ liệu y tế** → đánh dấu `PII`.

## Trường

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `ma_don` | Mã | ? | ? | NOT NULL | Hệ thống sinh | unique | Quy tắc sinh mã + phạm vi unique theo chi nhánh hay toàn hệ thống chưa rõ (Q-44); IA §3 xác định đơn thuốc nhận diện bằng `Mã` + `Ngày` | read-only | screens.json prescription.tableHeaders (`Mã`) · IA §3 | [?] Q-44 |
| 2 | `prescription_date` | Ngày | date | dd/MM/yyyy | ? | — | — | Danh sách `/prescription` lọc theo ngày (forms.md §4); không thấy chặn ngày tương lai | date* | screens.json prescription.tableHeaders (`Ngày`) · screen-inventory.md §5 | Đủ |
| 3 | `customer_id` | Khách hàng | FK customer.ma_kh | `KH` + 6 số (theo `ma_kh`) | ? | — | FK customer.ma_kh | Web bắt buộc `Mã khách hàng` (✔); kiểu khoá `ma_kh` chưa xác nhận (Q-30) | search* · autofill | forms.md §4 · screens.json prescription.tableHeaders (`Khách hàng`) | Một phần |
| 4 | `doctor_id` | Bác sĩ | FK staff.id | ? | ? | Người đăng nhập (form mặc định `Trần Văn Anh`) | FK staff.id (`Trần Văn Anh` · `Vũ Thanh Bình`) | Web bắt buộc (✔) nhưng nhãn form là `Tên bác sĩ` kiểu text/select — chưa rõ lưu tên hay id; khoá staff chưa xác nhận (Q-41) | select* · read-only khi là chính mình | forms.md §4 · screens.json prescription.tableHeaders (`Bác sĩ`) | Một phần |
| 5 | `branch_id` | Chi nhánh | FK branch.id | ? | ? | Chi nhánh phiên đang chọn | FK branch.id (2 giá trị khảo sát: `Phòng khám da liễu ABC` · `Nhà Thuốc ABC`) | Khoá bảng chi nhánh chưa xác nhận (Q-41); danh sách web lọc theo chi nhánh | read-only · chip | screens.json prescription.tableHeaders (`Chi nhánh`) | Một phần |
| 6 | `diagnosis` | Chẩn đoán | text | ? | ? | — | — | **PII · dữ liệu y tế.** Web gộp 1 cột `Chẩn đoán & Lời dặn` khi hiển thị danh sách; textarea có mẫu câu `@` → mobile dùng `Mẫu câu`; độ dài DB chưa rõ (Q-48) | textarea · `Mẫu câu` | forms.md §4 · screens.json prescription.tableHeaders (`Chẩn đoán & Lời dặn`) | Một phần |
| 7 | `doctor_advice` | Lời dặn bác sĩ | text | ? | ? | — | — | **PII · dữ liệu y tế.** Brief §7 (M-P6) cho khách xem `lời dặn`; textarea + mẫu câu `@`; độ dài DB chưa rõ (Q-48) | textarea · `Mẫu câu` · read-only ở P-33 | forms.md §4 · Brief §7 | Một phần |
| 8 | `note` | Ghi chú | text | ? | ? | — | — | Ghi chú **nội bộ** hay cho khách xem chưa chốt — brief §7 chỉ cho khách xem tên thuốc / liều / lời dặn (Q-59); độ dài DB chưa rõ (Q-48) | textarea · `Mẫu câu` | forms.md §4 · Brief §7 | Một phần |
| 9 | `total_amount` | Tổng tiền | decimal(12,0) | 0–…, đơn vị `đ` | ? | `0` | — | Trường suy ra (derived) = tổng `prescription_item.line_total`; đây có phải giá bán / có gắn phiếu thu không chưa rõ (Q-58) | read-only | forms.md §4 (khối `Tổng tiền`) | Một phần |
| 10 | `warehouse_id` | Kho | ? | ? | ? | — | ? — dropdown `Chọn kho` trống khi khảo sát; có thể là kho mặc định theo chi nhánh (Q-58) | Kê đơn có xuất kho hay chỉ ghi nhận — chưa rõ (Q-58) | select | forms.md §4 · enums.md (Chưa lấy được) | [?] Q-58 |
| 11 | `examination_id` | Ca khám | ? | ? | ? | — | ? — form web **không có** field ca khám, chỉ có `Mã khách hàng`; liên kết nằm ở đâu chưa rõ (Q-57) | Ẩn trên UI; dùng để nhóm đơn theo lần khám (P-32 "theo lần khám" — IA §5.2) | read-only (không hiện) | forms.md §4 · IA §3 · IA §5.2 P-32 | [?] Q-57 |
| 12 | `item_count` | Số thuốc | integer | ≥ 0 | NOT NULL | `0` | — | Trường suy ra (derived) = số dòng `prescription_item`; dùng cho dòng danh sách mobile để không phải mở chi tiết | read-only | IA §4.2 S-34 · IA §5.2 P-32 · derived | Đủ |
| 13 | `stt` | STT | integer | Số thứ tự dòng | NOT NULL | Theo vị trí trong danh sách | — | Trường suy ra (derived), không lưu DB | read-only | screens.json prescription.tableHeaders (`#`) | Đủ |

### Dòng thuốc — `prescription_item`

Bảng con 1–n của đơn thuốc. Web có khối `Danh sách thuốc` + nút `Thêm thuốc` nhưng **chưa mở được cấu trúc dòng**; ba nguồn mô tả mức tối thiểu mỗi dòng: `forms.md §4` (tên thuốc, số lượng, liều, cách dùng, lời dặn), `IA §5.2 P-33`, `gap-vs-ba M-P6`. Toàn bộ kiểu/độ dài **chưa có bằng chứng** → `[?] Q-56`.

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `prescription_id` | (thuộc đơn) | FK prescription.ma_don | ? | NOT NULL | — | FK prescription.ma_don | Mỗi dòng thuộc đúng 1 đơn; kiểu khoá đơn chưa xác nhận (Q-44) | read-only (không hiện) | forms.md §4 (`Danh sách thuốc`) · IA §3 | Một phần |
| 2 | `drug_id` | Thuốc | ? | ? | ? | — | ? — chọn từ kho bằng nút `Thêm thuốc`; danh mục thuốc (`inv-item`) chưa lấy được (Q-56) | Không cho kê thuốc ngoài danh mục? chưa rõ (Q-56) | searchable* | forms.md §4 · api-notes.md §3 (`inv-item`) | [?] Q-56 |
| 3 | `drug_name` | Tên thuốc | ? | ? | ? | — | ? | **PII · dữ liệu y tế.** Hiển thị trên đơn và ở P-33 (brief §7); có lưu bản sao tên hay chỉ join danh mục chưa rõ (Q-56) | read-only | forms.md §4 · Brief §7 · IA §5.2 P-33 | [?] Q-56 |
| 4 | `unit` | Đơn vị tính | ? | ? | ? | — | ? — web dùng nhãn `ĐVT` (viên / hộp / ống…) nhưng danh mục chưa lấy được (Q-56) | Đơn vị có phụ thuộc thuốc không (không cho chọn tự do) — chưa rõ | read-only (theo thuốc) | screens.json fin-pending.tableHeaders (`ĐVT`) · forms.md §4 | [?] Q-56 |
| 5 | `quantity` | Số lượng | ? | ? | ? | — | ? — kiểu số nguyên hay thập phân (bán theo hộp/vỉ/viên) chưa rõ (Q-56) | Brief/forms yêu cầu có số lượng mỗi dòng; ràng buộc > 0 + theo tồn kho chưa rõ (Q-56) | number* | forms.md §4 (mobile: tối thiểu tên thuốc, số lượng, liều) | [?] Q-56 |
| 6 | `dosage` | Liều dùng | ? | ? | ? | — | ? — web ghi "sáng/trưa/chiều/tối **hoặc** số lần/ngày"; cấu trúc lưu (4 ô số hay text) chưa rõ (Q-56) | **PII · dữ liệu y tế.** P-33 hiển thị liều cho khách (brief §7) | 4 ô số / textarea | forms.md §4 · Brief §7 · IA §5.2 P-33 | [?] Q-56 |
| 7 | `usage` | Cách dùng | ? | ? | ? | — | ? | forms.md §4 liệt kê "cách dùng" là trường tối thiểu mỗi dòng (Q-56) | textarea | forms.md §4 | [?] Q-56 |
| 8 | `item_advice` | Lời dặn | ? | ? | ? | — | ? | **PII · dữ liệu y tế.** Lời dặn riêng của từng thuốc, khác `doctor_advice` ở cấp đơn (Q-56) | textarea | forms.md §4 | [?] Q-56 |
| 9 | `line_total` | Thành tiền | decimal(12,0) | 0–…, đơn vị `đ` | ? | — | — | Trường suy ra (derived) = `quantity` × đơn giá; **đơn giá chưa lấy được** nên công thức chưa chốt (Q-56) | read-only | screens.json fin-pending.tableHeaders (`Đơn giá`, `Thành tiền`) · forms.md §4 | Một phần |

**Thành phần form, không phải trường dữ liệu** (ghi để wireframe không biến thành field): toggle `Tự động điền liều dùng mặc định` (mặc định On), nút `Thêm thuốc`, nút `Cập nhật`, cột `Kê toa và bán hàng` (thao tác, không phải dữ liệu).

## Quan hệ

| Từ thực thể | Kiểu | Đến thực thể | Khoá nối | Ghi chú |
|---|---|---|---|---|
| Đơn thuốc | n–1 | Khách hàng | `customer_id` → `customer.ma_kh` | Form web bắt buộc `Mã khách hàng` |
| Đơn thuốc | n–1 | Nhân viên (bác sĩ) | `doctor_id` → `staff.id` | Bác sĩ kê đơn; mặc định người đăng nhập |
| Đơn thuốc | n–1 | Chi nhánh | `branch_id` → `branch.id` | Danh sách lọc theo chi nhánh |
| Đơn thuốc | 1–n | Dòng thuốc | `ma_don` → `prescription_item.prescription_id` | Mỗi dòng 1 thuốc + liều + số lượng |
| Đơn thuốc | 0–1 | Ca khám | ? | **Không có khoá nối** trên form web; P-32 hiển thị "theo lần khám" nhưng chưa biết lấy từ đâu (Q-57) |
| Đơn thuốc | 0–1 | Kho (nhập/xuất) | `warehouse_id` | Web có `Chọn kho`; nghiệp vụ kho ngoài phạm vi mobile (brief §8) |

## Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-44 | Khoá của lịch hẹn / ca khám / đơn thuốc / phiếu thu dùng `uuid` hay mã nghiệp vụ; mã sinh theo quy tắc nào, unique toàn hệ thống hay theo chi nhánh? | `ma_don` · `prescription_id` | Backend/BA |
| Q-48 | Độ dài tối đa (DB) + quy tắc của các trường ghi chú / chẩn đoán / lời dặn? | `diagnosis` · `doctor_advice` · `note` | Backend |
| Q-56 | Cấu trúc dòng thuốc: danh mục thuốc (`inv-item`) có những trường gì; liều dùng lưu kiểu gì (4 ô sáng/trưa/chiều/tối hay số lần/ngày); số lượng nguyên hay thập phân; có lưu tên thuốc bản sao trên đơn không; đơn giá để tính thành tiền lấy từ đâu? | `prescription_item`: `drug_id` · `drug_name` · `unit` · `quantity` · `dosage` · `usage` · `item_advice` · `line_total` | Backend/BA |
| Q-57 | Đơn thuốc gắn với ca khám nào (form không có field ca khám); 1 ca khám có nhiều đơn thuốc không; P-32 nhóm "theo lần khám" bằng khoá nào? | `examination_id` | BA/backend |
| Q-58 | `Chọn kho` của đơn thuốc là gì (kho mặc định theo chi nhánh? bắt buộc?); `Tổng tiền` đơn thuốc dùng cho báo cáo nào, có gắn phiếu thu / bán hàng không? | `warehouse_id` · `total_amount` | BA |
| Q-59 | Trường nào của đơn thuốc được hiển thị cho khách ở P-33 (brief §7 nêu tên thuốc · liều · lời dặn): `Ghi chú` và `Chẩn đoán` là nội bộ hay cho khách xem? | `note` · `diagnosis` | BA |
| Q-30 | Độ dài + định dạng `ma_kh` (đã hỏi ở pilot) — ảnh hưởng ô chọn khách | `customer_id` | Backend/BA |
| Q-41 | Bảng `branch` / `staff` dùng khoá `id` (uuid) hay mã nghiệp vụ? | `branch_id` · `doctor_id` | Backend |
