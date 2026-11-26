# Cấu trúc form "Thêm mới" trên web

Dữ liệu lấy bằng cách mở dialog `Thêm mới` của từng màn (ngày 26/11/2026). Ảnh: `screenshots/form-*.png`.
Quy ước: `*` = bắt buộc (đúng như dấu trên nhãn web).

---

## 1. Khách hàng — `/customer`

**Dialog:** `Thêm mới` · 3 nhóm: *Thông tin chính* – *Thông tin bổ sung* – *Thông tin khác (Thông tin chi tiết)* · nút `Lưu thông tin`.

| Nhóm | Nhãn | Bắt buộc | Control | Ghi chú |
|---|---|---|---|---|
| Chính | `Mã khách hàng` | ✔ | text | placeholder `Mã khách hàng`; có quy tắc sinh mã ở Desktop |
| Chính | `Họ tên` | ✔ | text | placeholder `Họ tên` |
| Chính | `Điện thoại` | — | text | placeholder `Điện thoại` (không có `*`) |
| Chính | `Ngày sinh` | — | date | placeholder `dd/MM/yyyy` |
| Chính | `Giới tính` | — | dropdown | `Nam` / `Nữ` |
| Chính | `Chi nhánh` | — | dropdown | `Chi nhánh: Phòng khám da liễu ABC`, `Chi nhánh: Nhà Thuốc ABC` |
| Bổ sung | `Tỉnh/Thành phố` | — | searchable select | 34 tỉnh/thành (xem `enums.md`) |
| Bổ sung | `Xã/Phường` | — | searchable select | phụ thuộc Tỉnh |
| Bổ sung | `Địa chỉ` | — | text | placeholder `Địa chỉ` |
| Khác | `Thông tin chi tiết` | — | khu vực mở rộng | không có field con khi mở (danh mục trống) |

**Mobile (M-S3 / M-P2):** giữ `Họ tên*`, `Điện thoại`, `Ngày sinh`, `Giới tính`, `Địa chỉ`; `Mã KH` để hệ thống sinh, hiển thị read-only; `Chi nhánh` chỉ chọn khi tạo hộ khách ở cơ sở khác.

---

## 2. Lịch hẹn — `/appointment`

**Dialog:** `Lịch hẹn` gồm **panel chọn ngày/giờ** bên trên và form bên dưới; nút `Đóng`, `Thêm mới`.

Panel chọn nhanh:
- `CHỌN NGÀY HẸN`: lịch tháng (Năm/Tháng, T2…CN), chọn 1 ngày; có nút `Hôm nay 26/11/2026`.
- `CHỌN GIỜ HẸN`: các mốc **06:00, 08:00, 08:30, 09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, 12:30, 13:00, 13:30, 14:00, 14:30, 15:00, 15:30, 16:00, 16:30, 17:00, 17:30, 18:00, 18:30, 19:00, 19:30, 20:00, 20:30, 21:00**.
- `CHỌN THỜI LƯỢNG`: `15 phút`, `30 phút`, `60 phút`, `90 phút`, `120 phút` (có cả `Chăm sóc da`, `Làm đẹp` lẫn trong danh sách — xem `enums.md`).

| Nhãn | Bắt buộc | Control | Ghi chú |
|---|---|---|---|
| `Lịch hẹn` (loại) | — | radio `appointment_type` | 2 lựa chọn: **Tư vấn** / **Điều trị** |
| `Chọn khách hàng` | — | search | tìm theo tên/SĐT |
| `Ngày hẹn` | — | date | `dd/MM/yyyy` |
| `Giờ hẹn` | — | time | input time |
| `Thời lượng` | — | dropdown | như trên |
| `Mã khách hàng` | — | text | tự điền sau khi chọn khách |
| `Họ tên` | — | text | tự điền |
| `Điện thoại` | — | text | tự điền |
| `Chi nhánh` | — | dropdown | `Chi nhánh: …` |
| `Bác sĩ` | — | searchable | `Trần Văn Anh`, `Vũ Thanh Bình` |
| `KTV/Phụ tá` | — | searchable | `Vũ Văn Hải` |
| `Tele phụ trách` | — | searchable | `Đỗ Thị Huệ` (dropdown `Chọn tư vấn viên`) |
| `Nguồn lịch hẹn` | — | dropdown | danh mục trống khi khảo sát |
| `Dịch vụ quan tâm` | — | multi-select | gợi ý `Chăm sóc da`, `Làm đẹp`; placeholder `Chọn dịch vụ` |
| `Ghi chú` | — | textarea | |

**Mobile (M-S4):** 3 bước — chọn khách (hoặc tạo nhanh) → chọn chi nhánh/bác sĩ/dịch vụ → chọn ngày + khung giờ dạng grid. `Thời lượng` mặc định theo dịch vụ, không bắt người dùng chọn.

---

## 3. Khám bệnh (tạo ca khám) — `/examination`

**Dialog:** `Thêm mới`; nút `Đóng`, `Thêm mới`, `Thêm mới và đi tới khám bệnh`.

| Nhãn | Bắt buộc | Control | Giá trị / ghi chú |
|---|---|---|---|
| `Bệnh nhân` | — | search | `Chọn khách hàng` |
| `Bác sĩ` | — | select | mặc định = người đăng nhập (`Bác sĩ`) |
| `Mục khám` | ✔ | dropdown | `Khám da liễu`, `Khám thẩm mỹ`, `Tái khám (Không thu tiền)`, `Khám online`, `Khám làm tiếp liệu trình`, `Khám lại sau 7 ngày` |
| `Mẫu khám` | ✔ | dropdown | **trống** khi khảo sát (danh mục mẫu khám) |
| `Trạng thái khám` | ✔ | dropdown | `Chưa thực hiện` (mặc định), `Đã thực hiện`, `Hủy bỏ` |
| `Ngày khám` | ✔ | date | `dd/MM/yyyy` |
| `Ghi chú trước khám` | — | textarea | placeholder `Gõ phím @ để mở cửa sổ mẫu câu` |
| `Ghi chú trên hóa đơn điện tử` | — | text | placeholder `VD: Chương trình khuyến mại tháng 11`; phụ đề: *"Ghi chú sẽ được cộng thêm vào tên hàng hóa khi xuất hóa đơn điện tử"* |
| `Số tiền` | — | number | mặc định `0` |
| `Chiết khấu` | — | number | đơn vị `đ` |
| `Tổng tiền sau CK` | — | readonly | mặc định `0` |

**Mobile (M-S6):** giữ `Bệnh nhân`, `Mục khám*`, `Trạng thái khám*`, `Ngày khám*`, ghi chú; bỏ `Ghi chú HĐĐT`, `Chiết khấu` (thuộc Desktop). `Thêm mới và đi tới khám bệnh` → mobile: nút `Bắt đầu khám` sau khi lưu.

---

## 4. Đơn thuốc — `/prescription`

**Dialog:** `Thêm mới`; khối `Danh sách thuốc` + `Tổng tiền` + khối `Thông tin chung`.

| Nhãn | Bắt buộc | Control | Ghi chú |
|---|---|---|---|
| `Tự động điền liều dùng mặc định` | — | toggle `On` | bật mặc định |
| `Chọn kho` | — | dropdown | **trống** khi khảo sát |
| `Thêm thuốc` | — | button | mở chọn thuốc từ kho |
| `Tổng tiền` | — | readonly | `0` |
| `Mã khách hàng` | ✔ | search | `Chọn khách hàng` |
| `Tên bác sĩ` | ✔ | text/select | mặc định `Trần Văn Anh` |
| `Chẩn đoán` | — | textarea | placeholder `Gõ phím @ để mở cửa sổ mẫu câu` |
| `Lời dặn bác sĩ` | — | textarea | placeholder như trên |
| `Ghi chú` | — | textarea | placeholder như trên |

Nút: `Cập nhật`.

**Mobile (M-S6 / M-P6):** mỗi dòng thuốc tối thiểu: tên thuốc, số lượng, liều dùng (sáng/trưa/chiều/tối hoặc số lần/ngày), cách dùng, lời dặn. Ghi chú dùng mẫu câu nhanh (`@`) → trên mobile là chip "mẫu câu".

---

## 5. Khiếu nại — `/complain`

**Dialog:** `Thêm mới khiếu nại`; nút `Đóng`, `Lưu`.

| Nhãn | Bắt buộc | Control | Giá trị |
|---|---|---|---|
| `Khách hàng` | ✔ | search | `Chọn khách hàng` |
| `Loại khiếu nại` | ✔ | dropdown | `Dịch vụ`, `Nhân viên`, `Thuốc`, `Khác` |
| `Nội dung khiếu nại` | ✔ | textarea | |

**Mobile (M-S5 / M-P10):** khách tự gửi (Patient App) không cần chọn khách; thêm ảnh đính kèm **[cần xác nhận]** vì web không có.

---

## 6. Phiếu thu — `/fin-receipt` (chưa lấy đủ)

Đã xác thực được luồng, **chưa** lấy được field:

1. Mở `Viết phiếu thu` → tạo tab mới (`Untitled`).
2. Trong tab có ô tìm `Tìm kiếm họ tên, số điện thoại,...` → chọn khách hàng.
3. Form phiếu thu hiện ra sau bước 2 (chưa mở được vì cần thao tác trên dữ liệu thật).

Dữ liệu liên quan đã có: trạng thái phiếu (`Tạo mới` / `Hoàn thành` / `Nộp thiếu`), cột `Hình thức thu`, `Chi tiết hình thức thu`, `Phải thu`, `Đã thu`, `Còn lại` (xem `screen-inventory.md` màn 8).

**Mobile (M-S7):** cần chốt với BA/khách: hình thức thu trên mobile gồm những gì (brief §6.2 ghi *tiền mặt / chuyển khoản / QR*) → **[cần xác nhận]** danh mục chuẩn của hệ thống.

---

## 7. Ghi nhận về validation

Web **không hiển thị lỗi inline theo từng field** trong dialog; lỗi bắt buộc hiện dưới dạng thông báo chung hoặc viền đỏ sau khi submit. Không có thông điệp lỗi cụ thể để trích dẫn → mobile tự đặt câu lỗi ngắn, thống nhất (`Vui lòng nhập họ tên`).

Các ràng buộc nghiệp vụ **chưa quan sát được**: định dạng SĐT, tuổi tối thiểu, trùng số điện thoại, giới hạn khung giờ theo bác sĩ, chồng lịch. → **[cần xác nhận]** với BA/dev backend.

## 8. Thành phần dùng lại nhiều lần

| Thành phần | Hành vi |
|---|---|
| `Chọn khách hàng` | Mở hộp tìm kiếm theo tên/SĐT, chọn xong tự điền Mã KH + Họ tên + Điện thoại |
| `Chọn chi nhánh` | Luôn có prefix `Chi nhánh:` |
| `Gõ phím @ để mở cửa sổ mẫu câu` | Textarea có mẫu câu soạn sẵn cho chẩn đoán/lời dặn |
| Date picker | `dd/MM/yyyy`, có nút `Hôm nay` |
| Confirm modal `Khởi tạo – Chọn chi nhánh` | Chặn toàn hệ thống khi chưa chọn chi nhánh |
