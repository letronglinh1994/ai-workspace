# 02.2 Patient App — Module Analysis

> **Phạm vi:** chỉ Patient App (App Khách hàng). Staff App ở `staff-app-modules.md`. Hai app **không** dùng chung module, không dùng chung điều hướng, không dùng chung ngôn ngữ UI.
> **Ba nguyên tắc bất biến của Patient App** `[BA]`:
> 1. Bệnh nhân **chỉ** truy cập dữ liệu của chính mình (`BR-12`).
> 2. Phân biệt rõ **dữ liệu được xem** và **dữ liệu được sửa** (`BR-26`).
> 3. **Không** hiển thị ghi chú nội bộ / nghiệp vụ nội bộ của nhân viên (`BR-27`).

## 0. Bản đồ module & phụ thuộc

| Module | Tên | Vai trò | Phụ thuộc |
|---|---|---|---|
| `M-P1` | Authentication | Khách/bệnh nhân | Tài khoản khách (mới), OTP, hồ sơ KH để liên kết |
| `M-P2` | Personal Profile | Khách/bệnh nhân | `M-P1` (danh tính), dữ liệu hồ sơ từ trung tâm |
| `M-P3` | Appointment Booking | Khách/bệnh nhân | Danh mục chi nhánh/chuyên khoa/dịch vụ/bác sỹ, slot trống |
| `M-P4` | My Appointments | Khách/bệnh nhân | `M-P3` (tạo), trạng thái duyệt của lễ tân |
| `M-P5` | My Medical History | Bệnh nhân | Bệnh án đã ký, cấu hình trường được chia sẻ |
| `M-P6` | My Prescriptions | Bệnh nhân | Đơn thuốc từ lần khám |
| `M-P7` | My Services | Bệnh nhân | Gói dịch vụ/liệu trình |
| `M-P8` | My Payments | Bệnh nhân | Phiếu thu, công nợ |
| `M-P9` | My Medical Records | Bệnh nhân | FR-34, log truy cập (FR-21, FR-52) |
| `M-P10` | Notifications & Support | Khách/bệnh nhân | Push, khiếu nại/đánh giá (đầu ra của CSKH nội bộ) |

**Điều Patient App KHÔNG có** (dù cùng dữ liệu): danh sách khách hàng, worklist CSKH, form khám, kê đơn, thu tiền, dashboard doanh thu, báo cáo, quản trị. Không có màn hình nào cho phép đọc dữ liệu của người khác.

---

## M-P1 — Authentication

**1. Module Overview**
Đăng ký tài khoản khách bằng **SĐT + OTP** (chức năng **mới**, bản Desktop chỉ có tài khoản nhân viên), đăng nhập/quên mật khẩu/đăng xuất, sinh trắc học cho lần sau. Điểm phức tạp: **liên kết tài khoản với hồ sơ khách đã có** khi SĐT trùng, kèm xác thực thêm để tránh liên kết nhầm.

**2. Business Objective**
Cho khách vào đúng hồ sơ của mình mà không cần nhân viên tạo tài khoản, đồng thời không để người khác chiếm được hồ sơ y tế chỉ bằng một số điện thoại.

**3. Target Users** — khách hàng mới (chưa có hồ sơ), bệnh nhân đã có hồ sơ tại phòng khám.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-P1.1 | Đăng ký tài khoản bằng SĐT + OTP | Có (mới) | brief §7 |
| F-P1.2 | Tự liên kết hồ sơ khi SĐT trùng + xác thực thêm | Có | brief §7 |
| F-P1.3 | Đăng nhập / quên mật khẩu / đăng xuất | Có | brief §7 |
| F-P1.4 | Đăng nhập sinh trắc học lần sau | Có | brief §7 |

**5. Sub-features**
- OTP: thời hạn, số lần gửi lại, số lần nhập sai — **chưa có trong BA** (`Q-12`).
- Xác thực thêm khi liên kết: BA nói "có xác thực thêm để tránh liên kết nhầm" nhưng **không nêu cơ chế** (`Q-12`) → không tự thiết kế.
- Trạng thái: chưa có tài khoản / có tài khoản chưa liên kết hồ sơ / đã liên kết.

**6. User Actions**
Nhập SĐT → nhận OTP → đặt mật khẩu → (nếu SĐT trùng hồ sơ) xác thực thêm → vào app; lần sau: sinh trắc học.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | SĐT, OTP, mật khẩu, dữ liệu sinh trắc học (xử lý trên thiết bị) |
| Output | Tài khoản khách + liên kết hồ sơ KH; phiên đăng nhập |

**8. Business Rules**
`BR-25` (đăng ký SĐT+OTP; trùng SĐT → tự liên kết, có xác thực thêm) · `BR-12` (chỉ dữ liệu của mình) · `BR-07` (tự khoá phiên) · `BR-06` (mã hoá cục bộ).

**9. Dependencies**
Dịch vụ OTP/SMS (`Q-16`); API hồ sơ khách hàng để kiểm tra trùng SĐT; hệ thống tài khoản (mở rộng cho khách).

**10. Permission Considerations**
Tài khoản khách **không** có bất kỳ quyền nội bộ nào. Nếu một SĐT ứng với nhiều hồ sơ (nhiều người dùng chung số, hoặc hồ sơ trùng), xử lý thế nào — `Q-12`, `Q-20`.

**11. Mobile Constraints**
OTP đến chậm/không đến là điểm rơi phổ biến; người dùng lớn tuổi gặp khó với mật khẩu phức tạp; cần đường thoát khi không liên kết được hồ sơ (gọi phòng khám) `[UX]`.

**12. Open Questions** — `Q-12`, `Q-20`, `Q-16`, `Q-01`.

---

## M-P2 — Personal Profile

**1. Module Overview**
Xem hồ sơ cá nhân và **tự sửa một số trường liên hệ**. Trường nghiệp vụ (nguồn khách, người chăm sóc, phân loại VIP) chỉ xem, không sửa.

**2. Business Objective**
Giữ dữ liệu liên hệ luôn đúng mà không cần nhân viên cập nhật hộ — nhưng không để khách thay đổi dữ liệu ảnh hưởng nghiệp vụ.

**3. Target Users** — tất cả khách đã đăng nhập.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-P2.1 | Xem họ tên, ngày sinh, giới tính, mã KH, phân loại KH | Có | brief §7 |
| F-P2.2 | Tự sửa SĐT (qua OTP) | Có | brief §7 |
| F-P2.3 | Tự sửa email, địa chỉ | Có | brief §7 |
| F-P2.4 | Xem (không sửa) trường nghiệp vụ: nguồn khách, người chăm sóc, phân loại VIP | Có | brief §7 |

**5. Sub-features**
- Hiển thị rõ trường nào sửa được / không sửa được, kèm lý do ngắn `[UX]`.
- Đổi SĐT: xác thực OTP trên **số mới**; ảnh hưởng đăng nhập và liên kết hồ sơ → phải cảnh báo trước khi đổi `[UX]`.
- Không có yêu cầu xoá tài khoản trong BA (`Q-13`? — xem `Q-20` về quyền dữ liệu cá nhân) `[UX]`.

**6. User Actions**
Xem hồ sơ → sửa email/địa chỉ → lưu; đổi SĐT → nhận OTP → xác nhận.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | SĐT mới + OTP, email, địa chỉ |
| Output | Cập nhật hồ sơ khách trên hệ thống trung tâm |

**8. Business Rules**
`BR-26` (được sửa SĐT/email/địa chỉ; **không** sửa trường nghiệp vụ) · `BR-12` · `BR-01` (ghi thẳng vào hồ sơ trung tâm, không có bản sao).

**9. Dependencies**
`M-P1` (OTP, danh tính), API hồ sơ khách, quy tắc cập nhật SĐT của hệ thống.

**10. Permission Considerations**
Chỉ sửa hồ sơ của chính mình. Không có quyền sửa hồ sơ người khác, kể cả người nhà (`Q-20`).

**11. Mobile Constraints**
Bàn phím nhập SĐT/email dễ sai; đổi SĐT là hành động rủi ro (mất liên kết hồ sơ) → cần xác nhận 2 bước `[UX]`.

**12. Open Questions** — `Q-12`, `Q-20`.

---

## M-P3 — Appointment Booking

**1. Module Overview**
Luồng đặt lịch tự phục vụ: chọn chi nhánh → chuyên khoa/dịch vụ → bác sỹ (tuỳ chọn) → khung giờ trống, kèm ghi chú triệu chứng. Lịch tạo ra ở trạng thái **"Chờ xác nhận"** cho tới khi lễ tân duyệt.

**2. Business Objective**
Giảm cuộc gọi đặt lịch qua hotline; lịch vẫn nằm trong kiểm soát của lễ tân (không tự động chốt).

**3. Target Users** — khách/bệnh nhân đã đăng nhập.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-P3.1 | Chọn chi nhánh | Có | brief §7 |
| F-P3.2 | Chọn chuyên khoa/dịch vụ | Có | brief §7 |
| F-P3.3 | Chọn bác sỹ (tuỳ chọn) | Có | brief §7 |
| F-P3.4 | Chọn khung giờ trống | Có | brief §7 |
| F-P3.5 | Ghi chú triệu chứng | Có | brief §7 |
| F-P3.6 | Lịch ở trạng thái "Chờ xác nhận" tới khi lễ tân duyệt | Có | brief §7, `BR-14` |

**5. Sub-features**
- Không có khung giờ: hiển thị rõ "không còn khung giờ" + gợi ý ngày gần nhất còn trống `[UX]`.
- Sau khi gửi: màn xác nhận nêu rõ "đã gửi yêu cầu – đang chờ phòng khám xác nhận", kèm kênh liên hệ `[UX]`.
- Không có thanh toán khi đặt lịch (không có trong BA).
- Không có đặt cho người khác (chưa có trong BA — `Q-20`).

**6. User Actions**
Chọn chi nhánh → chọn dịch vụ → (tuỳ chọn) chọn bác sỹ → chọn ngày/giờ → nhập ghi chú → gửi yêu cầu → xem trạng thái chờ.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Chi nhánh, dịch vụ/chuyên khoa, bác sỹ (tuỳ chọn), khung giờ, ghi chú triệu chứng |
| Output | Lịch hẹn trạng thái "Chờ xác nhận" trên hệ thống trung tâm; thông báo cho lễ tân |

**8. Business Rules**
`BR-14` (Chờ xác nhận đến khi lễ tân duyệt) · `BR-13` (đồng bộ với hệ thống trung tâm) · `BR-12` · `BR-04` (không đặt khi offline).

**9. Dependencies**
API slot trống real-time (`Q-03`); danh mục chi nhánh/chuyên khoa/dịch vụ/bác sỹ; luồng duyệt của lễ tân (`Q-04`); push xác nhận (`M-P10`).

**10. Permission Considerations**
Chỉ tạo lịch cho chính mình. Không thấy lịch/slot của người khác (chỉ thấy slot trống/kín ở mức thời gian, không thấy danh tính) `[UX]`.

**11. Mobile Constraints**
Nhiều bước (4–5) dễ bỏ ngang → cần tiến trình rõ và giữ lựa chọn khi quay lại `[UX]`; lưới/ danh sách giờ phải chạm lớn; mạng yếu khi tải slot.

**12. Open Questions** — `Q-03`, `Q-04`, `Q-11`, `Q-19`, `Q-20`.

---

## M-P4 — My Appointments

**1. Module Overview**
Danh sách lịch hẹn **của chính khách**: sắp tới, đã qua, đã huỷ; xem chi tiết, đổi giờ, huỷ trong khung cho phép.

**2. Business Objective**
Khách tự quản lý lịch, giảm cuộc gọi "lịch của tôi thế nào/đổi giúp tôi".

**3. Target Users** — khách/bệnh nhân.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-P4.1 | Xem danh sách lịch hẹn của tôi (sắp tới/đã qua/đã huỷ) | Có | brief §7 |
| F-P4.2 | Xem chi tiết lịch (chi nhánh, dịch vụ, bác sỹ, giờ, trạng thái) | Có | brief §7 |
| F-P4.3 | Đổi giờ trong khung cho phép | Có | brief §7 |
| F-P4.4 | Huỷ lịch trong khung cho phép | Có | brief §7 |

**5. Sub-features**
- Trạng thái lịch phải phân biệt được: **Chờ xác nhận · Đã xác nhận · Đã huỷ · Đã khám (đã đến)** — bộ trạng thái chính thức chưa có trong BA (`Q-04`).
- Đổi/huỷ: chỉ hiện khi còn trong khung cho phép (`Q-11`); ngoài khung → chỉ dẫn liên hệ phòng khám `[UX]`.
- Không có "đặt lại lịch" 1 chạm (Giai đoạn 2).

**6. User Actions**
Mở danh sách → chọn lịch → xem chi tiết → đổi giờ hoặc huỷ → xác nhận.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Lựa chọn lịch mới/ lý do huỷ (`Q-11`) |
| Output | Lịch cập nhật trên hệ thống; thông báo cho lễ tân |

**8. Business Rules**
`BR-12` (chỉ lịch của mình) · `BR-14` (lịch chờ duyệt) · `BR-13` (đồng bộ) · `BR-29` (đổi/huỷ trong khung cho phép — ngưỡng chưa xác định) · `BR-04`.

**9. Dependencies**
`M-P3`, trạng thái duyệt từ `M-S4`, push (`M-P10`), chính sách huỷ (`Q-11`).

**10. Permission Considerations**
Không xem/đổi/huỷ lịch của người khác; không xem lịch của người nhà (chưa có trong BA — `Q-20`).

**11. Mobile Constraints**
Khách thường mở đúng lúc sát giờ hẹn → trạng thái và giờ phải đọc được ngay màn đầu `[UX]`. Huỷ lịch là hành động không hoàn tác → cần xác nhận rõ.

**12. Open Questions** — `Q-11`, `Q-04`, `Q-20`.

---

## M-P5 — My Medical History

**1. Module Overview**
Lịch sử khám ở **mức tóm tắt**: ngày khám, bác sỹ, chẩn đoán/kết luận. Ghi chú nội bộ nhạy cảm bị ẩn theo cấu hình phân quyền dữ liệu y tế.

**2. Business Objective**
Khách tự tra cứu lần khám trước (ai khám, kết luận gì) mà không cần gọi; vẫn giữ kiểm soát nội dung y tế nhạy cảm.

**3. Target Users** — bệnh nhân đã có lịch sử khám.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-P5.1 | Danh sách lần khám (ngày, bác sỹ, chẩn đoán/kết luận tóm tắt) | **Một phần** | brief §7 |
| F-P5.2 | Ẩn ghi chú nội bộ nhạy cảm theo cấu hình | Có (bắt buộc) | brief §7, `BR-27` |

**5. Sub-features**
- Nội dung hiển thị ở mức "tóm tắt" — danh sách trường cụ thể **chưa có trong BA** (`Q-13`).
- Không có sửa/xoá; không có tải toàn bộ hồ sơ ở module này (xem `M-P9`).
- Ngôn ngữ hiển thị phải tránh thuật ngữ nội bộ (ví dụ mã trạng thái nội bộ) `C-13`.

**6. User Actions**
Mở lịch sử → chọn lần khám → xem tóm tắt → (nếu cần) mở đơn thuốc (`M-P6`) hoặc tóm tắt bệnh án (`M-P9`).

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Tài khoản đăng nhập (xác định phạm vi dữ liệu) |
| Output | Danh sách lần khám đã lọc theo cấu hình hiển thị |

**8. Business Rules**
`BR-27` (mức tóm tắt; ẩn ghi chú nội bộ theo cấu hình) · `BR-12` · `BR-01` (nguồn dữ liệu là bệnh án trung tâm, không có bản sao riêng).

**9. Dependencies**
Bệnh án đã ký (`M-S8`), cấu hình trường được chia sẻ (`Q-13`), `M-P6`, `M-P9`.

**10. Permission Considerations**
Chỉ dữ liệu của chính mình. Ai cấu hình trường bị ẩn — chưa rõ (`Q-13`). Bác sỹ/CSKH không được thấy màn này thay khách.

**11. Mobile Constraints**
Danh sách dài theo năm → cần nhóm theo thời gian và tìm kiếm `[UX]`. Thông tin y tế nhạy cảm → cân nhắc che nội dung khi app ở background (`C-20`, đề xuất).

**12. Open Questions** — `Q-13`.

---

## M-P6 — My Prescriptions

**1. Module Overview**
Xem đơn thuốc đã kê: tên thuốc, liều dùng, lời dặn. Chỉ đọc.

**2. Business Objective**
Khách không phải gọi hỏi "đơn của tôi gồm thuốc gì, uống thế nào"; giảm sai sót dùng thuốc.

**3. Target Users** — bệnh nhân có đơn thuốc.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-P6.1 | Danh sách đơn thuốc theo lần khám | Có | brief §7 |
| F-P6.2 | Chi tiết đơn: tên thuốc, liều dùng, lời dặn | Có | brief §7 |

**5. Sub-features**
- Nhóm theo lần khám/ngày kê `[UX]`.
- Không có chức năng mua lại/yêu cầu cấp lại (không có trong BA).
- Không hiển thị giá/ tồn kho (nghiệp vụ nội bộ).

**6. User Actions**
Mở danh sách đơn → chọn đơn → đọc chi tiết.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Tài khoản đăng nhập |
| Output | Đơn thuốc của chính khách (chỉ đọc) |

**8. Business Rules**
`BR-12` · `BR-01`. Không có rule nghiệp vụ riêng trong BA.

**9. Dependencies**
Đơn thuốc từ `M-S6` (kê đơn) và bệnh án (`M-S8`).

**10. Permission Considerations**
Chỉ đơn của mình. **Không** hiển thị thông tin bác sỹ kê đơn? *(BA không nói; hiển thị tên bác sỹ là hợp lý nhưng cần xác nhận — gộp vào `Q-13`)*.

**11. Mobile Constraints**
Chữ nhiều, người dùng lớn tuổi → cỡ chữ đọc được, không cắt dòng lời dặn `[UX]`; cần phương án khi đơn rất dài.

**12. Open Questions** — `Q-13`.

---

## M-P7 — My Services

**1. Module Overview**
Xem tiến trình liệu trình/gói dịch vụ đã mua: tổng số buổi, đã dùng/còn lại, hạn sử dụng gói. Chỉ đọc.

**2. Business Objective**
Khách tự biết còn bao nhiêu buổi và hạn dùng → giảm câu hỏi cho lễ tân/KTV, tăng tỉ lệ dùng hết gói.

**3. Target Users** — khách có gói dịch vụ/liệu trình.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-P7.1 | Danh sách gói/liệu trình của tôi | Có | brief §7 |
| F-P7.2 | Tiến trình: tổng số buổi, đã dùng/còn lại | Có | brief §7 |
| F-P7.3 | Hạn sử dụng gói | Có | brief §7 |

**5. Sub-features**
- Hiển thị trực quan tiến trình (đã dùng/còn lại) + cảnh báo sắp hết hạn `[UX]`.
- Không có mua thêm/gia hạn trong app (không có trong BA).
- Không hiển thị giá/ công nợ (ở `M-P8`).

**6. User Actions**
Mở danh sách gói → xem chi tiết tiến trình.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Tài khoản đăng nhập |
| Output | Tiến trình gói của chính khách (chỉ đọc) |

**8. Business Rules**
`BR-12` · `BR-19` (nguồn gói là nghiệp vụ Desktop; mobile chỉ xem).

**9. Dependencies**
Dữ liệu gói/dịch vụ của khách từ trung tâm (cùng nguồn với tab Dịch vụ & điều trị của Staff).

**10. Permission Considerations**
Chỉ gói của mình; không thấy gói của người khác.

**11. Mobile Constraints**
Số buổi phải đọc được ngay (không phải mở chi tiết) `[UX]`.

**12. Open Questions** — Không có câu hỏi chặn; phụ thuộc `Q-13` nếu cần hiển thị chi tiết buổi.

---

## M-P8 — My Payments

**1. Module Overview**
Xem lịch sử thanh toán và công nợ hiện tại: phiếu thu, hình thức, số tiền. **Chỉ xem** — không thanh toán trong MVP.

**2. Business Objective**
Trả lời "tôi đã đóng bao nhiêu, còn nợ bao nhiêu" mà không cần gọi; giảm tranh chấp ở quầy.

**3. Target Users** — khách có phát sinh thanh toán.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-P8.1 | Danh sách phiếu thu của tôi | Có | brief §7 |
| F-P8.2 | Chi tiết: hình thức, số tiền, ngày | Có | brief §7 |
| F-P8.3 | Công nợ hiện tại | Có | brief §7 |
| F-P8.4 | Thanh toán trực tuyến (ví/QR/cổng) | **Giai đoạn 2** | brief §7, §11 |

**5. Sub-features**
- Tổng hợp công nợ ở đầu danh sách `[UX]`.
- Không có hoá đơn điện tử/tải chứng từ (thuộc Đồng bộ HĐĐT — Out of Scope).
- Không có yêu cầu/hoàn tiền.

**6. User Actions**
Mở mục thanh toán → xem công nợ → xem chi tiết phiếu thu.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Tài khoản đăng nhập |
| Output | Danh sách phiếu thu + công nợ (chỉ đọc) |

**8. Business Rules**
`BR-12` · `BR-20` (lập/huỷ phiếu thu ở Desktop) · `BR-30` (thanh toán trực tuyến = Giai đoạn 2, không có trong BA).

**9. Dependencies**
Phiếu thu/công nợ từ trung tâm; cổng thanh toán (Giai đoạn 2, `Q-14`).

**10. Permission Considerations**
Chỉ dữ liệu tài chính của mình. Không hiển thị công nợ của người khác trong cùng hộ/ gia đình (`Q-20`).

**11. Mobile Constraints**
Số tiền phải định dạng rõ ràng, tránh nhầm "đã thanh toán" và "còn nợ" `[UX]`; không có tương tác ghi.

**12. Open Questions** — `Q-14`.

---

## M-P9 — My Medical Records

**1. Module Overview**
Xem/tải **tóm tắt** bệnh án điện tử khi có yêu cầu hợp lệ, kế thừa FR-34; **ghi log** mọi yêu cầu và lượt tải (FR-21, FR-52).

**2. Business Objective**
Cho khách quyền truy cập bản sao tóm tắt hồ sơ của mình một cách có kiểm soát và có vết kiểm toán.

**3. Target Users** — bệnh nhân đã có bệnh án.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-P9.1 | Gửi yêu cầu xem/tải tóm tắt bệnh án | Có | brief §7, FR-34 |
| F-P9.2 | Xem/tải bản tóm tắt (PDF) | Có | brief §7 |
| F-P9.3 | Ghi log yêu cầu & lượt tải | Có (bắt buộc) | brief §7, FR-21, FR-52 |
| F-P9.4 | Tải bệnh án điện tử bản đầy đủ | **Giai đoạn 2** | brief §11 |

**5. Sub-features**
- Điều kiện "yêu cầu hợp lệ" **chưa được định nghĩa trong BA** → không tự thiết kế bước phê duyệt (`Q-13`).
- Bản tải về: định dạng, thời hạn hiệu lực, có watermark không — `Q-13`.
- Không kết xuất XML, không in (Out of Scope).

**6. User Actions**
Mở mục bệnh án → gửi yêu cầu → nhận/xem bản tóm tắt → tải PDF.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Yêu cầu của khách (phạm vi, mục đích nếu có) |
| Output | Bản tóm tắt PDF + bản ghi log (ai, khi nào, tải gì) |

**8. Business Rules**
`BR-28` (chỉ cấp khi yêu cầu hợp lệ — FR-34; ghi log mọi yêu cầu & lượt tải — FR-21, FR-52) · `BR-11` (mọi lượt xem/tải hồ sơ bệnh án phải ghi log) · `BR-12` (chỉ hồ sơ của mình) · `BR-27` (không lộ ghi chú nội bộ).

**9. Dependencies**
Bệnh án (`M-S8`), dịch vụ tạo PDF (FR-33), hệ thống log.

**10. Permission Considerations**
Chỉ hồ sơ của mình. Không có yêu cầu cho người nhà (`Q-20`). Ai trong phòng khám xem được log này — chưa rõ (`Q-13`).

**11. Mobile Constraints**
Tải file lớn trên mạng yếu; chia sẻ file ra ngoài app là rủi ro bảo mật → cần quyết định có cho chia sẻ `[UX]`.

**12. Open Questions** — `Q-13`, `Q-20`.

---

## M-P10 — Notifications & Support

**1. Module Overview**
Đầu ra phía khách của nghiệp vụ CSKH nội bộ: push nhắc lịch, xác nhận đặt lịch, sinh nhật, nhắc tái khám, kết quả xử lý khiếu nại; kèm gửi khiếu nại/đánh giá dịch vụ **thay cho gọi hotline**.

**2. Business Objective**
Chủ động nhắc để giảm no-show và giữ quan hệ khách; thu phản hồi có cấu trúc thay vì cuộc gọi rời rạc.

**3. Target Users** — tất cả khách đã đăng nhập.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-P10.1 | Nhận push: nhắc lịch hẹn, xác nhận đặt lịch | Có | brief §7, §9 |
| F-P10.2 | Nhận push: sinh nhật, nhắc tái khám, khuyến mãi | Có | brief §7 |
| F-P10.3 | Nhận kết quả xử lý khiếu nại | Có | brief §9 |
| F-P10.4 | Gửi khiếu nại / đánh giá dịch vụ | Có | brief §7 |
| F-P10.5 | Chat / gọi hotline trong app | **Giai đoạn 2** | brief §7 |

**5. Sub-features**
- Trung tâm thông báo trong app (danh sách) + deep link tới đúng màn (lịch hẹn, đơn thuốc, khiếu nại) `[UX]`.
- Khiếu nại: chọn loại, nội dung, ảnh đính kèm? (`Q-18`), theo dõi trạng thái.
- Đánh giá dịch vụ: thang điểm/nội dung — **chưa có trong BA** (`Q-18`).
- Cài đặt nhận thông báo (loại nào bật/tắt) `[UX]`.

**6. User Actions**
Nhận push → mở đúng nội dung; mở trung tâm thông báo; tạo khiếu nại → theo dõi trạng thái → nhận kết quả.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Nội dung khiếu nại/đánh giá; tuỳ chọn nhận thông báo |
| Output | Phiếu khiếu nại vào worklist CSKH (`M-S5`); push tới thiết bị |

**8. Business Rules**
`BR-12` (chỉ thông báo/khiếu nại của mình) · `BR-30` (chat/hotline = Giai đoạn 2) · `BR-02` (thông báo gắn với chi nhánh khách đang theo dõi — cách thể hiện với khách là quyết định UX).

**9. Dependencies**
Hạ tầng push (APNs/FCM), worklist CSKH (`M-S5`), trạng thái lịch (`M-P4`), kênh SMS/Zalo (`Q-16`).

**10. Permission Considerations**
Chỉ thông báo/khiếu nại của mình. Không thấy khiếu nại của khách khác, không thấy trạng thái nội bộ của phòng khám ngoài nội dung được phép công bố (`C-13`).

**11. Mobile Constraints**
Push không được chứa nội dung y tế nhạy cảm trên lock screen `[UX]`; người dùng tắt thông báo là rủi ro no-show → cần nhắc trong app.

**12. Open Questions** — `Q-16`, `Q-18`, `Q-13`.

---

## Phụ lục — Kiểm tra chéo Patient App

| Câu hỏi kiểm tra | Kết quả |
|---|---|
| Có nghiệp vụ nội bộ nào lọt vào Patient App? | Không — không có danh sách khách, worklist, form khám, kê đơn, thu tiền, báo cáo |
| Có màn nào cho phép xem dữ liệu người khác? | Không |
| Đã phân biệt xem vs sửa? | Có — chỉ `M-P2` có sửa (SĐT/email/địa chỉ); `M-P5`, `M-P6`, `M-P7`, `M-P8`, `M-P9` chỉ đọc |
| Có hiển thị ghi chú nội bộ? | Không — `BR-27`, `C-13` |
| Có chức năng nào tự thêm ngoài BA? | Không. Chat/hotline, thanh toán online, đặt tái khám 1 chạm đều ghi rõ "Giai đoạn 2 / đề xuất của BA" |
| Có đủ 12 mục mỗi module? | Có |
