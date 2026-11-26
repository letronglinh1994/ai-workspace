# Danh mục màn hình web đã khảo sát

14 màn hình, chụp ngày 26/11/2026, chi nhánh *Phòng khám da liễu ABC*. Ảnh: `screenshots/staff-<id>.png` (thân bảng đã làm mờ).

Quy ước cột **Dữ liệu**: số dòng thực tế khi khảo sát — `0` nghĩa là danh sách trống, không xác thực được trạng thái/nội dung ô.

---

## 1. `/home` — Trang chủ / Dashboard
**Ảnh:** `staff-home.png`

| Khối | Nội dung |
|---|---|
| Lời chào | `Xin chào, BS CK1 Trần Văn Anh 👋` + `Phòng khám hôm nay chưa có lịch hẹn nào` + `11:23 — Thứ Năm, 26/11/2026` + thời tiết `20°C · Có mây` |
| Chọn ngày | dropdown `Ngày  26/11/2026` — đổi ngày áp cho toàn dashboard |
| Lịch hẹn trong ngày | phụ đề `Trạng thái lịch hẹn ngày 26/11/2026` + `Xem tất cả`; rỗng: `Không có lịch hẹn nào` |
| Nhắc hẹn | `Nhắc hẹn ngày 26/11/2026` + `Xem tất cả`; rỗng: `Không có nhắc hẹn nào` |
| Cảnh báo tồn kho | 2 badge `Hết hàng 12` `Sắp hết hàng 0` + link `Xem kho hàng`; 5 dòng: chấm đỏ, tên hàng, `mã · đơn vị · nhóm`, badge `Hết hàng` |
| Khám bệnh | `Loại khám ngày 26/11/2026` + `Xem tất cả`; rỗng: `Không có ca khám nào` |

**Dữ liệu:** 0 lịch hẹn, 12 mặt hàng hết hàng.
**Mobile (M-S2):** giữ 4 khối: lịch hẹn hôm nay, nhắc hẹn, ca khám, cảnh báo tồn kho (chỉ số lượng).

---

## 2. `/customer` — Danh sách khách hàng
**Ảnh:** `staff-customer.png`

- Tiêu đề `Khách hàng`; hành động: `Excel`, `Làm lại`, `Thêm mới`, `Tìm kiếm`, `Sắp xếp theo Ngày tạo`.
- Bộ lọc theo cột (icon kính lúp / phễu / lịch trên header) + ô `Tìm kiếm` + khoảng `dd/MM/yyyy – dd/MM/yyyy`.
- Phân trang: `Page size 20/50/100/200/500`, `1 - 20 of 24`.

**19 cột:** `STT`, `Mã`, `Họ tên`, `Điện thoại`, `Giới tính`, `Ngày sinh`, `Hạng`, `Địa chỉ`, `Nguồn KH`, `Ngày tạo`, `Người tạo`, `Ngày giao dịch`, `Nhân viên chăm sóc`, `Chi nhánh` (+ cột ẩn).

**Dữ liệu:** 24 khách hàng.
**Nhận xét:** danh sách đã có sẵn "Mã", "Hạng", "Nguồn KH", "Nhân viên chăm sóc" — mobile nên hiển thị Mã + Hạng + Chi nhánh trong hồ sơ, không hiển thị ở dòng danh sách.

---

## 3. `/appointment` — Lịch hẹn
**Ảnh:** `staff-appointment.png`

- `Danh sách lịch hẹn`; filter nhanh: `Phòng khám da liễu ABC, Nhà Thuốc ABC` (đa chi nhánh), `Hôm nay (ngày 26/11)`.
- Thanh trạng thái: checkbox `Tất cả 0` (đếm theo trạng thái; chỉ hiện `Tất cả` khi rỗng).
- Hành động: `Làm mới`, `Thêm mới`, `Download`, `Ẩn/ hiện cột`.

**19 cột:** `#`, `Trạng thái`, `Thời gian`, `Mã KH`, `Khách hàng`, `Điện thoại`, `Địa chỉ`, `Loại`, `Bác sĩ/Tư vấn`, `KTV`, `Telesale`, `Ngày tạo`, `Người tạo`, `Ngày sửa`, `Người sửa`, `Dịch vụ`, `Ghi chú`, `Chi nhánh`, `Nguồn`.

**Dữ liệu:** 0 dòng.
**Mobile (M-S4):** lấy 4 cột cốt lõi: giờ hẹn, khách, loại, bác sĩ; phần còn lại đưa vào chi tiết.

---

## 4. `/examination` — Danh sách khám bệnh
**Ảnh:** `staff-examination.png`

- `Khám bệnh`; filter `Hôm nay (ngày 26/11)`, chi nhánh; `Làm mới`, `Thêm mới`, `Download`, `Ẩn/ hiện cột`.

**15 cột:** `#`, `Mã khám bệnh`, `Trạng thái`, `Bệnh nhân`, `Mã KH`, `Bác sĩ`, `Ghi chú`, `Loại khám`, `Tổng tiền`, `Đã TT`, `Ngày khám`, `Mẫu khám`, `Chi nhánh`, `Chẩn đoán`, `Kết luận`.

**Dữ liệu:** 0 dòng.
**Mobile (M-S6):** danh sách chờ theo bác sĩ; giữ `Trạng thái`, `Bệnh nhân`, `Loại khám`, `Đã TT`.

---

## 5. `/prescription` — Đơn thuốc
**Ảnh:** `staff-prescription.png`

- Chuyển chế độ xem `Dạng bảng` / `Dạng danh sách`; filter ngày + chi nhánh; `Thêm mới`.

**9 cột:** `#`, `Thao tác`, `Chi nhánh`, `Mã`, `Ngày`, `Khách hàng`, `Bác sĩ`, `Chẩn đoán & Lời dặn`, `Kê toa và bán hàng`.

**Dữ liệu:** 0 dòng.

---

## 6. `/fin-pending` — Chờ thu phí
**Ảnh:** `staff-fin-pending.png`

- `Báo cáo chi tiết chưa thu tiền`; `Làm mới`, `Tải xuống`.

**19 cột:** `#`, `Loại`, `Chi nhánh`, `Mã`, `Họ tên`, `Điện thoại`, `Mã hàng`, `Tên hàng`, `NV Tư vấn`, `NV Hỗ trợ`, `ĐVT`, `SL`, `Đơn giá`, `Thành tiền`, `% CK`, `Tiền CK`, `Phải thu`, `Đã thu`, `Còn lại`.

**Dữ liệu:** 0 dòng.
**Mobile (M-S7):** đây là nguồn đúng cho màn "Cần thu"; mobile hiển thị `Tên hàng`, `Phải thu`, `Đã thu`, `Còn lại`.

---

## 7. `/fin-receipt` — Viết phiếu thu
**Ảnh:** `staff-fin-receipt.png`, form trắng `staff-fin-receipt-form.png`

- Mở dạng **tab** (`Thêm tab mới`, tab `Untitled` + nút xoá) → mô hình đa nhiệm desktop.
- Nội dung tab: ô `Tìm kiếm họ tên, số điện thoại,...` để tìm khách → form phiếu thu chỉ xuất hiện sau khi chọn khách.
- **Chưa lấy được** field phiếu thu và `Hình thức thu` (xem README, giới hạn #2).

---

## 8. `/fin-receipt-report` — Tổng hợp phiếu thu
**Ảnh:** `staff-fin-receipt-report.png`

- Filter: `Hôm nay (ngày 26/11)`, trạng thái `Tạo mới, Hoàn thành, Nộp thiếu`, `Tổng hợp`, `Download`, `Ẩn/ hiện cột`.

**17 cột:** `#`, `Chi nhánh`, `Mã phiếu`, `Khách hàng`, `Điện thoại`, `Địa chỉ`, `Nội dung`, `Trạng thái`, `Tổng số tiền`, `Hình thức thu`, `Ngày tạo`, `Chi tiết hình thức thu`, `Ghi chú`, `Mã`, `Họ tên`, `Phải thu`, `Đã thu`.

**Dữ liệu:** 0 dòng. → Trạng thái phiếu thu lấy được từ filter: **Tạo mới · Hoàn thành · Nộp thiếu**.

---

## 9. `/customer-care/reminder` — Nhắc hẹn
**Ảnh:** `staff-reminder.png`

**18 cột:** `#`, `Trạng thái`, `Khách hàng`, `Mã KH`, `Điện thoại`, `GT`, `Ngày sinh`, `Lịch hẹn`, `Loại`, `Dịch vụ`, `Ghi chú`, `Ghi chú nhắc hẹn`, `Chi nhánh`, `Nguồn nhắc lịch`, `Ngày nhắc`, `Người nhắc`, `Xử lý`, `Nhắc hẹn`.

**Dữ liệu:** 0 dòng. → Đúng mẫu worklist cho M-S5.

---

## 10. `/care` — Chăm sóc sau điều trị
**Ảnh:** `staff-care.png`

- Layout **2 cột**: danh sách khách bên trái, panel phải `Chọn khách hàng để xem thông tin`.
- Thanh lọc: `Tìm kiếm khách hàng` · `Xuất excel` · dropdown `Điều trị`/`Chăm sóc` · khoảng ngày `25/11/2026` – `25/11/2026` · khoảng `1 ngày` · chi nhánh (multi-select có `Chọn tất cả` + ô `Search`).
- Trạng thái rỗng: `Không có khách hàng nào` (panel trái), `Chọn khách hàng để xem thông tin` (panel phải).

**Mobile (M-S5):** bỏ layout 2 cột; thành danh sách + màn chi tiết.

---

## 11. `/customer-care/missed-appointment` — Khách hẹn không đến
**Ảnh:** `staff-missed-appointment.png`

- Filter `Từ ngày 25/11`, chi nhánh; **18 cột giống Nhắc hẹn**.

---

## 12. `/holiday` — Sinh nhật khách hàng
**Ảnh:** `staff-holiday.png`

- Tiêu đề `Sinh nhật khách hàng`; filter `Từ ngày 26/11 – 30/11`, `Tổng hợp`, `Download`, `Ẩn/ hiện cột`.

**11 cột:** `#`, `Trạng thái`, `Khách hàng`, `Mã KH`, `Điện thoại`, `Giới tính`, `Ngày sinh`, `Tuổi`, `Nguồn chăm sóc`, `Người xử lý`, `Xử lý`.

**Dữ liệu:** 0 dòng.

---

## 13. `/complain` — Khiếu nại
**Ảnh:** `staff-complain.png`

- Filter: `Chọn trạng thái`, `Chọn loại khiếu nại`; `Làm mới`, `Thêm mới`, `Hiển thị cột`; lọc `Từ ngày` – `Đến ngày`.

**12 cột:** `#`, `Thao tác`, `Trạng thái`, `Khách hàng`, `Mã KH`, `Điện thoại`, `Giới tính`, `Loại`, `Nội dung khiếu nại`, `Nội dung xử lý`, `Ngày xử lý`, `Người xử lý`.

**Dữ liệu:** 0 dòng.

---

## 14. `/role` — Vai trò & ma trận phân quyền
**Ảnh:** `staff-role.png`

- 5 thẻ vai trò: `Kế toán 22`, `Bác sĩ 152`, `Dược sỹ 11`, `Admin chi nhánh 13`, `Hotline 45`, `Marketing 17` (số trong ngoặc = số quyền).
- Bảng `Ma trận phân quyền` với 2 chế độ `Xem` / `Điều chỉnh`, cột = vai trò, dòng = nhóm chức năng, ô = `x/y` (số quyền được cấp / tổng).

Chi tiết: `roles-permissions.md`.

---

## Màn hình **không** khảo sát (ngoài phạm vi mobile)

`/inv-item`, `/inv-item-price`, `/inv-receipt`, `/inv-transfer-out`, `/inv-transfer-out-sale`, `/inv-out-of-stock`, `/inv-stock-close`, `/inv-provision`, `/fin-receipt-code-rule`, `/fin-receipt-template`, `/fin-receipt-report-item`, `/e-invoice`, `/report/*`, `/commission-report`, `/user`, `/branch`, `/vendor`, `/don-thuoc-quoc-gia`.

Chỉ mở `/e-invoice`, `/fin-receipt-template`, `/fin-receipt-code-rule` để kiểm tra nhanh và xác nhận **không cần** cho mobile.
