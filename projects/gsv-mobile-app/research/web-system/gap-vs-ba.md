# Đối chiếu dữ liệu web ↔ tài liệu Mobile hiện có

> Đối tượng so sánh: `brief.md` §6–§8, `projects/clinic-mobile/02-business-analysis/staff-app-modules.md` (M-S1…M-S8), `patient-app-modules.md` (M-P1…M-P10).
> Nguồn dữ liệu web: `research/web-system/` (khảo sát 26/11/2026).
> Thang đánh giá: **Đủ** = có màn hình/field tương ứng, dùng được ngay · **Một phần** = có một nửa, phải suy luận hoặc bổ sung · **Thiếu** = không có gì trên web đã khảo sát.

## 0. Kết luận tổng

| App | Mức đủ dữ liệu (ước lượng) | Dùng được cho bước nào |
|---|---|---|
| **Staff App** | **~55–60%** | Đủ dựng IA + danh sách + form khách hàng/lịch hẹn/khiếu nại + thuật ngữ + phân quyền. **Chưa đủ** cho khám bệnh, bệnh án, thanh toán, gói dịch vụ |
| **Patient App** | **~10%** | Chỉ dùng được thuật ngữ + cấu trúc dữ liệu. Không có màn hình nào để tham chiếu |

Nói ngắn: **đủ để bắt đầu Staff App, không đủ để bắt đầu Patient App, và không đủ để làm M-S6/M-S8 (khám bệnh & bệnh án) ở mức chi tiết.**

## 1. Staff App

### M-S1 — Authentication & Security

| BA yêu cầu | Web có | Kết luận |
|---|---|---|
| Đăng nhập tài khoản trung tâm | `POST /account/login`, form username/password + reCAPTCHA | **Đủ** |
| Quên/đổi mật khẩu | `Đổi mật khẩu` trong menu tài khoản | **Một phần** — chưa rõ luồng quên mật khẩu (Q-01) |
| Đăng xuất | `Đăng xuất` | **Đủ** |
| Vai trò & chi nhánh sau đăng nhập | 6 vai trò + bắt buộc chọn chi nhánh (modal `Khởi tạo`) | **Đủ** — đây là dữ liệu rất có giá trị |
| Sinh trắc học, tự khoá phiên, log thiết bị, thu hồi phiên | Không có (đặc thù mobile) | **Không lấy từ web được** — thiết kế mới, không phải thiếu dữ liệu |

### M-S2 — Dashboard

| BA yêu cầu (6 thẻ) | Web có | Kết luận |
|---|---|---|
| Lịch hẹn hôm nay (đã đến / chưa đến / huỷ) | Khối `Lịch hẹn trong ngày` + `Trạng thái lịch hẹn ngày …` | **Một phần** — có khối nhưng 0 dòng, không biết cách chia trạng thái |
| Doanh thu tạm tính | Không có trên dashboard (chỉ ở `/report/fin`) | **Thiếu** (chưa khảo sát báo cáo) |
| Khách mới trong ngày/tuần | Không có | **Thiếu** |
| Khiếu nại chưa xử lý | Không có thẻ (chỉ có màn `/complain`) | **Thiếu** |
| Việc cần làm nhanh (lịch, nhắc CSKH, sinh nhật) | Có `Nhắc hẹn`; sinh nhật chỉ ở màn riêng | **Một phần** |
| Biểu đồ 1–2 cái | Không có | **Thiếu** |
| Cảnh báo tồn kho (chỉ dược sỹ) | Có đầy đủ: `Hết hàng 12`, `Sắp hết hàng 0`, danh sách mã · đơn vị · nhóm | **Đủ** |

→ Dashboard: **3/7 mục đủ**. Bố cục tham khảo được, số liệu thì không.

### M-S3 — Hồ sơ khách hàng (8 tab)

| Tab | Web có | Kết luận |
|---|---|---|
| Thông tin khách hàng | Form Thêm mới: Mã KH, Họ tên, Điện thoại, Ngày sinh, Giới tính, Chi nhánh, Tỉnh/Xã, Địa chỉ | **Đủ** (thiếu email — web không có field email) |
| Lịch hẹn của khách | 19 cột danh sách lịch hẹn | **Một phần** — có cột, chưa có view "lịch của 1 khách" |
| Tiền sử (dị ứng, bệnh nền) | **Không thấy** ở bất kỳ màn nào đã khảo sát | **Thiếu** — rủi ro cao, đây là thông tin bắt buộc trước khi kê đơn |
| Dịch vụ & điều trị (tiến trình gói) | Không có màn; API có `service-customer/service-combo*` | **Thiếu** |
| Khám bệnh (xem) | 15 cột danh sách khám | **Một phần** — có danh sách, chưa có chi tiết ca khám |
| Đơn thuốc (xem + kê) | Form đơn thuốc: chẩn đoán, lời dặn, ghi chú, danh sách thuốc | **Một phần** — thiếu danh mục thuốc + cấu trúc dòng thuốc (liều, số lượng) |
| Thanh toán (xem) | `/fin-pending` (Phải thu/Đã thu/Còn lại), trạng thái phiếu | **Đủ** ở mức cột |
| CSKH + Khiếu nại | 4 màn CSKH + khiếu nại | **Đủ** ở mức danh sách |

→ **6/8 tab có dữ liệu, 2 tab thiếu** (tiền sử, dịch vụ).

### M-S4 — Reception / Đặt lịch

| BA yêu cầu | Web có | Kết luận |
|---|---|---|
| Danh sách khách, tạo khách mới | `/customer` + form | **Đủ** |
| Lịch hẹn trong ngày | `/appointment` + filter `Hôm nay` | **Đủ** (cột) |
| Đặt lịch: chi nhánh → **chuyên khoa/dịch vụ** → bác sỹ → khung giờ | Form có chi nhánh, bác sĩ, KTV, tele, `Dịch vụ quan tâm`, ngày, giờ, thời lượng | **Một phần** — **web không có khái niệm "chuyên khoa"**, chỉ có dịch vụ quan tâm |
| Khung giờ dạng lưới + trạng thái trống/kín/trùng | Web là danh sách mốc giờ cố định (26 mốc), không có trạng thái slot | **Thiếu** |
| Trạng thái lịch (Chờ xác nhận / Đã xác nhận / Huỷ…) | Có cột `Trạng thái` nhưng 0 dòng | **Thiếu** — chưa biết bộ trạng thái thật (Q-04) |
| Gửi xác nhận qua Patient App/SMS | Không có trên web | **Thiếu** (phải làm mới) |

→ **Form đủ 80%, phần "slot + trạng thái" thiếu.** Đây là chỗ BA và web lệch nhau nhiều nhất về mô hình.

### M-S5 — CSKH

| BA yêu cầu | Web có | Kết luận |
|---|---|---|
| Worklist 5 loại việc | 5 màn riêng, mỗi màn đủ cột | **Đủ** (phải tự gộp thành 1 worklist) |
| Đánh dấu "đã chăm sóc" trên danh sách | Có cột `Xử lý` / `Trạng thái` (0 dòng) | **Thiếu giá trị** — biết có cột, chưa biết trạng thái |
| Gọi/nhắn Zalo/SMS | Không có (web là desktop) | Không lấy từ web — thiết kế mới |
| Ghi kết quả cuộc gọi | **Không có** trên cả 5 màn | **Thiếu** — trùng với Q-17 (danh mục kết quả chưa có trong BA) |
| Khiếu nại: loại + trạng thái | `Dịch vụ/Nhân viên/Thuốc/Khác`; `Chưa xử lý/Đang xử lý/Đã xử lý`; `Nội dung xử lý`, `Người xử lý` | **Đủ** |

→ **~75%** — module có dữ liệu web tốt nhất sau M-S3.

### M-S6 — Phòng khám (khám bệnh + kê đơn)

| BA yêu cầu | Web có | Kết luận |
|---|---|---|
| Danh sách chờ theo bác sĩ | `/examination` có cột `Bác sĩ`, filter ngày | **Một phần** — chưa có khái niệm "thứ tự chờ" |
| Form khám: bệnh sử, khám lâm sàng, chẩn đoán, hướng xử trí, lời dặn | Form tạo ca khám chỉ có: bệnh nhân, bác sĩ, mục khám, mẫu khám, trạng thái, ngày, ghi chú trước khám, số tiền | **Thiếu** — 5 nhóm nội dung khám không có trong form đã mở |
| ICD-10 | Không thấy | **Thiếu** |
| Voice-to-text, ảnh cận lâm sàng | Không có | Không lấy từ web — thiết kế mới |
| Chỉ định dịch vụ | Không có trên form ca khám (chỉ có số tiền/chiết khấu) | **Thiếu** |
| Kê đơn ngay trong phiên | Có form đơn thuốc riêng | **Một phần** |
| Lưu nháp / Chờ ký | Không thấy khái niệm nháp | **Thiếu** |

→ **~40%** — đây là **vùng thiếu nặng nhất**, trong khi đây lại là chức năng lõi của bác sĩ.

### M-S7 — Thanh toán

| BA yêu cầu | Web có | Kết luận |
|---|---|---|
| Danh sách thanh toán / trạng thái | `/fin-pending` 19 cột, trạng thái phiếu `Tạo mới/Hoàn thành/Nộp thiếu` | **Đủ** (chỉ xem) |
| Lịch sử thanh toán của khách | Có cột trong hồ sơ (chưa mở) | **Một phần** |
| Hình thức thu | Chỉ có tên cột `Hình thức thu`, `Chi tiết hình thức thu` | **Thiếu giá trị** |
| Form thu nhanh + biên nhận | Không mở được (phải chọn khách trước) | **Thiếu** |
| QR / cổng thanh toán | Không có | **Thiếu** (ngoài phạm vi web) |

→ **~40%**, và phần thiếu đúng là phần Giai đoạn 2 (thu nhanh).

### M-S8 — Bệnh án điện tử

| BA yêu cầu | Web có | Kết luận |
|---|---|---|
| Tra cứu bệnh án (mã/tên/SĐT/ngày/chẩn đoán) | Không có màn bệnh án riêng trong menu | **Thiếu** |
| Xem theo mẫu + trạng thái ký | Không có | **Thiếu** |
| Nhập/sửa khi chưa ký, ICD-10 | Không có | **Thiếu** |
| Tải PDF | Không có | **Thiếu** |
| (chỉ có) cột `Chẩn đoán`, `Kết luận`, `Mẫu khám` | Danh sách khám | **Rất mỏng** |

→ **~10%**. Trong menu web không có mục "Bệnh án"; nhiều khả năng bệnh án nằm trong chi tiết ca khám hoặc một module chưa bật cho tài khoản này. **Cần xác minh trước khi thiết kế M-S8.**

## 2. Patient App

**0/10 module có màn hình web.** Chi tiết phần tái dùng được:

| Module | Tái dùng được từ web | Thiếu |
|---|---|---|
| M-P1 Authentication | Không (web không có tài khoản khách) | Toàn bộ: OTP, liên kết hồ sơ, chính sách bảo mật |
| M-P2 Personal Profile | Field: Họ tên, Điện thoại, Ngày sinh, Giới tính, Địa chỉ, Mã KH | **Email** (web không có field), "phân loại KH" (danh mục trống) |
| M-P3 Booking | Field form lịch hẹn + 26 mốc giờ + thời lượng | Chuyên khoa, slot trống, trạng thái "Chờ xác nhận" |
| M-P4 My Appointments | Cột + `Loại` (Tư vấn/Điều trị) | Bộ trạng thái chính thức (Q-04), khung đổi/huỷ (Q-11) |
| M-P5 Medical History | Cột `Ngày khám`, `Bác sĩ`, `Chẩn đoán`, `Kết luận` | Cấu hình trường được chia sẻ (BR-27) |
| M-P6 Prescriptions | `Chẩn đoán`, `Lời dặn`, danh sách thuốc | Cấu trúc liều dùng/số lượng (form web chưa mở chi tiết dòng thuốc) |
| M-P7 My Services | Chỉ tên API `service-customer/service-combo` | Toàn bộ UI: tổng buổi, đã dùng, còn lại, hạn dùng |
| M-P8 My Payments | `Phải thu/Đã thu/Còn lại`, trạng thái phiếu | Hình thức thu (giá trị), chi tiết phiếu |
| M-P9 Medical Records | Không có | Toàn bộ (PDF, log tải) |
| M-P10 Notifications | Loại + trạng thái khiếu nại | Mẫu thông báo, đánh giá dịch vụ (web không có) |

## 3. Web có mà BA **chưa** có (dữ liệu bổ sung nên đưa vào tài liệu)

| Dữ liệu | Giá trị dùng cho |
|---|---|
| 26 mốc giờ hẹn cố định (06:00 → 21:00) | Thiết kế lưới giờ M-S4 / M-P3 — đây là "khung giờ chuẩn" thật của phòng khám |
| Thời lượng 15/30/60/90/120 phút | Bắt buộc khi đặt lịch; BA chưa nêu |
| 6 `Mục khám` (da liễu, thẩm mỹ, tái khám không thu tiền, online, làm tiếp liệu trình, khám lại sau 7 ngày) | Phân loại ca khám, badge trên danh sách |
| `Loại lịch hẹn`: Tư vấn / Điều trị | Phân biệt luồng lịch hẹn — BA chưa có |
| Trạng thái khiếu nại 3 bậc + 4 loại | M-S5 / M-P10 |
| Trạng thái phiếu thu 3 bậc | M-S7 / M-P8 |
| 6 vai trò + ma trận quyền `x/y` | Sinh menu theo quyền (M-S1/M-S2) |
| `KTV/Phụ tá`, `Tele phụ trách`, `Telesale`, `Nguồn lịch hẹn` | Các trường nghiệp vụ chưa có trong BA nhưng tồn tại thật |
| Công tắc `Đã thu tiền đầy đủ trong ngày` | Quy tắc ảnh hưởng số liệu thu phí — cần hỏi BA |

## 4. Việc cần làm để lấp khoảng trống

### A. Mở thêm trên web (nhanh, cần bạn cho phép)

| Cần mở | Lấy được gì | Rủi ro |
|---|---|---|
| **Chi tiết 1 khách hàng** | 8 tab thật: tiền sử, dịch vụ, thanh toán, CSKH; field email | Chạm dữ liệu bệnh nhân thật → cần dùng hồ sơ test hoặc che |
| **Chi tiết 1 ca khám** | Form khám đầy đủ (bệnh sử, lâm sàng, hướng xử trí), ICD-10, trạng thái ký | Tạo ca test là **ghi dữ liệu** → cần bạn đồng ý |
| **Danh mục thuốc / dịch vụ** | Tên thuốc, hoạt chất, đơn vị, liều mặc định; gói dịch vụ, số buổi | Ít rủi ro |
| **Mẫu khám / bệnh án** (nếu tài khoản khác có) | Bố cục mẫu bệnh án, trường bắt buộc | Cần tài khoản bác sĩ |

### B. Hỏi BA/backend (không lấy được từ web)

1. Bộ trạng thái lịch hẹn chính thức (`Q-04`) — có "Chờ xác nhận" như brief không?
2. Danh mục **kết quả chăm sóc** (`Q-17`).
3. **Hình thức thu** chuẩn (tiền mặt / CK / QR / ví) + tên chính xác.
4. Có khái niệm **chuyên khoa** không, hay chỉ có dịch vụ?
5. **Hạng khách hàng** có bao nhiêu bậc, tên gọi?
6. Quy tắc **tự khoá phiên X phút** và ngưỡng huỷ lịch (`Q-11`).
7. Bệnh án điện tử (M-S8) nằm ở đâu trong hệ thống — có module riêng hay nằm trong ca khám?
8. Patient App: kiến trúc tài khoản khách/OTP đã có kế hoạch chưa?

### C. Nguyên tắc khi làm tiếp

- Phần **đủ** → thiết kế thẳng, không cần hỏi.
- Phần **một phần** → thiết kế theo web + ghi `[cần xác nhận]` ở chỗ suy luận.
- Phần **thiếu** → **không tự bịa** màn hình/thuật ngữ; đánh dấu vào tài liệu và chờ dữ liệu.
