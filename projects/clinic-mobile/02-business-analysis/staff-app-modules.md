# 02.1 Staff App — Module Analysis

> **Phạm vi:** chỉ Staff App. Patient App ở `patient-app-modules.md`. Hai app **không** dùng chung module, không dùng chung điều hướng.
> **Quy ước:** `[BA]` = có trong BA/brief · `[UX]` = nhận định thiết kế · `[?]` = thiếu dữ liệu → `Q-xx`.
> Quy tắc nghiệp vụ viết đầy đủ **một lần** ở `business-rules.md`; ở đây chỉ tham chiếu ID.

## 0. Bản đồ module & phụ thuộc

| Module | Tên | Vai trò chính | Phụ thuộc dữ liệu |
|---|---|---|---|
| `M-S1` | Authentication & Security | Tất cả | Tài khoản/vai trò/chi nhánh từ hệ thống trung tâm |
| `M-S2` | Dashboard | Tất cả (nội dung theo quyền) | `M-S3`, `M-S4`, `M-S5`, `M-S7`, push |
| `M-S3` | Patient Management | Bác sỹ, lễ tân, CSKH, KTV | Hồ sơ KH, lịch hẹn, dịch vụ, khám, đơn thuốc, thanh toán, CSKH |
| `M-S4` | Reception | Lễ tân | `M-S3` (tạo/tra khách), lịch trung tâm |
| `M-S5` | Customer Care | CSKH | `M-S3`, lịch hẹn, khiếu nại, push |
| `M-S6` | Clinical / Examination | Bác sỹ, KTV | `M-S3`, danh mục thuốc/dịch vụ, `M-S8` |
| `M-S7` | Payment | Lễ tân (xem), quản lý | Phiếu thu, công nợ từ trung tâm |
| `M-S8` | Electronic Medical Records | Bác sỹ | `M-S6`, mẫu bệnh án, ICD-10, trạng thái ký |

**Nguyên tắc chung cho cả 8 module** `[BA]`:
- Dùng chung API/CSDL trung tâm, đồng bộ hai chiều, **không** có nghiệp vụ riêng cho mobile (`BR-01`, `BR-03`).
- Phân quyền theo vai trò + chi nhánh, kế thừa trung tâm (`BR-02`).
- Offline chỉ xem dữ liệu đã tải; nhập liệu phải lưu nháp (`BR-04`, `BR-05`).
- Thuật ngữ UI **trùng bản Desktop** (`C-16`).

---

## M-S1 — Authentication & Security

**1. Module Overview**
Cửa vào duy nhất của Staff App: xác thực bằng tài khoản hệ thống trung tâm, sau đó cho phép mở nhanh bằng sinh trắc học. Module này cũng là nơi thể hiện các ràng buộc bảo mật của mobile: tự khoá phiên, mã hoá dữ liệu cục bộ, thu hồi phiên từ xa.

**2. Business Objective**
Chỉ người có quyền vào đúng tập dữ liệu của vai trò & chi nhánh; giảm ma sát đăng nhập lặp lại (nhân viên mở app hàng chục lần/ngày) mà không hạ mức bảo mật dữ liệu y tế.

**3. Target Users** — tất cả vai trò Staff. Dược sỹ chỉ cần đăng nhập để xem notification (nếu notification dẫn vào app).

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-S1.1 | Đăng nhập bằng tài khoản hệ thống trung tâm | Có | brief §6.1 |
| F-S1.2 | Đăng nhập sinh trắc học (Face ID/vân tay) cho lần sau | Có | brief §6.1, §6.2 |
| F-S1.3 | Quên/đổi mật khẩu | Có | brief §6.1 |
| F-S1.4 | Đăng xuất | Có | brief §6.1 |
| F-S1.5 | Tự khoá phiên sau X phút không hoạt động (cấu hình được) + mở khoá | Có | brief §6.2 |
| F-S1.6 | Ghi nhật ký đăng nhập theo thiết bị | Có (ghi log) | brief §6.2 |
| F-S1.7 | Thu hồi phiên từ xa khi mất thiết bị | Có — do QTHT, trên Desktop | brief §9 |

**5. Sub-features**
- F-S1.2: bật/tắt sinh trắc học trong Cài đặt; yêu cầu mật khẩu lại khi bật; fallback mật khẩu khi thiết bị không hỗ trợ hoặc xác thực thất bại.
- F-S1.5: khoá ngay khi app vào background quá ngưỡng; màn khoá hiển thị vai trò + chi nhánh + nút mở khoá.
- F-S1.3: luồng quên mật khẩu theo kênh nào (email/SMS/quản trị viên cấp lại) — `Q-01`.

**6. User Actions**
Mở app → (lần đầu) nhập tài khoản/mật khẩu → (lần sau) sinh trắc học → vào Dashboard. Bị khoá phiên → mở khoá bằng sinh trắc học/mật khẩu. Đăng xuất chủ động từ Cài đặt/Tài khoản.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Tên đăng nhập/mật khẩu; dữ liệu sinh trắc học (xử lý trên thiết bị); cấu hình X phút |
| Output | Phiên đăng nhập + vai trò + chi nhánh; quyền theo vai trò; log đăng nhập |

**8. Business Rules**
`BR-07` (tự khoá X phút) · `BR-09` (tài khoản trung tâm, sinh trắc học chỉ là lớp mở khoá) · `BR-06` (mã hoá dữ liệu cục bộ) · `BR-08` (thu hồi phiên từ xa) · `BR-02` (phân quyền kế thừa).

**9. Dependencies**
Hệ thống tài khoản/vai trò trung tâm; API phiên; dịch vụ push (để thông báo khi phiên bị thu hồi); QTHT trên Desktop cho việc thu hồi.

**10. Permission Considerations**
Không có đăng ký tài khoản cho nhân viên trên mobile. Không có màn quản lý tài khoản/phân quyền (Out of Scope). Vai trò nào cũng qua cùng một màn đăng nhập, khác nhau ở dữ liệu sau khi vào.

**11. Mobile Constraints**
Bàn phím nhỏ, gõ sai mật khẩu dễ xảy ra; sinh trắc học phải có fallback; thiết bị có thể dùng chung/khoá màn hình yếu; khoá phiên phải không làm mất dữ liệu đang nhập dở (`BR-05` — nháp đã lưu).

**12. Open Questions** — `Q-01`, `Q-02`.

---

## M-S2 — Dashboard

**1. Module Overview**
Trang chủ theo vai trò: 4–6 thẻ số liệu + 1–2 biểu đồ đơn giản, pull-to-refresh, bấm thẻ sang danh sách chi tiết. Đồng thời là nơi tập trung **push notification** của Staff (nhắc CSKH, khiếu nại mới, lịch sắp tới, cảnh báo kho).

**2. Business Objective**
Trả lời "hôm nay thế nào / tôi cần làm gì" trong vài chục giây, không phải mở từng phân hệ như Desktop.

**3. Target Users** — quản lý (chính), bác sỹ, lễ tân, CSKH (việc cần làm), dược sỹ (chỉ cảnh báo).

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-S2.1 | Thẻ lịch hẹn hôm nay (đã đến / chưa đến / huỷ) | Có | brief §6.2 |
| F-S2.2 | Thẻ doanh thu tạm tính **theo phân quyền** | Có (có điều kiện) | brief §6.2 |
| F-S2.3 | Thẻ khách mới trong ngày/tuần | Có | brief §6.2 |
| F-S2.4 | Thẻ khiếu nại chưa xử lý | Có | brief §6.2 |
| F-S2.5 | Việc cần làm nhanh (lịch sắp tới, nhắc CSKH, sinh nhật) | Có | brief §6.2 |
| F-S2.6 | Pull-to-refresh + nhãn thời điểm cập nhật | Có | brief §6.2 |
| F-S2.7 | Push: nhắc CSKH, khiếu nại mới, lịch sắp tới, cảnh báo hết hàng/hết hạn (dược sỹ) | Có | brief §9 |
| F-S2.8 | Hoa hồng cá nhân | **Giai đoạn 2** | brief §6.1, §11 |

**5. Sub-features**
- Mỗi thẻ: giá trị chính + nhãn thời điểm + trạng thái tải (đang tải / lỗi / dữ liệu cũ).
- Bấm thẻ → danh sách đã lọc sẵn (drill-down), không phải màn chi tiết mới.
- Notification: mở đúng mục tương ứng (không mở Dashboard trung tính) `[UX]`.
- Cảnh báo kho (F-S2.7): chỉ hiển thị cho vai trò dược sỹ; mở ra chỉ để đọc, xử lý trên Desktop (`BR-22`).

**6. User Actions**
Xem thẻ → pull-to-refresh → chạm thẻ để xem danh sách → mở bản ghi; mở tab thông báo; đọc push.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Vai trò, chi nhánh, khoảng thời gian (hôm nay/tuần) |
| Output | 4–6 chỉ số tổng hợp + danh sách việc cần làm; trạng thái "tạm tính" |

**8. Business Rules**
`BR-21` (nội dung theo phân quyền; doanh thu là tạm tính) · `BR-02` · `BR-22` (kho chỉ push) · `BR-04` (offline hiển thị dữ liệu cũ, có nhãn).

**9. Dependencies**
Dữ liệu lịch hẹn (`M-S4`), khiếu nại (`M-S5`), thanh toán (`M-S7`), khách hàng (`M-S3`), hạ tầng push.

**10. Permission Considerations**
Tập thẻ **khác nhau theo vai trò** nhưng BA chưa định nghĩa (`Q-21`). Thẻ doanh thu phải ẩn hoàn toàn (không phải disable) nếu không có quyền — tránh lộ sự tồn tại của số liệu `[UX]`.

**11. Mobile Constraints**
Không bảng nhiều cột; tối đa 1–2 biểu đồ; mỗi thẻ phải đọc được khi chỉ liếc 1 giây; dữ liệu "tạm tính" phải khác biệt thị giác với số đã chốt.

**12. Open Questions** — `Q-21`, `Q-05`, `Q-22`, `Q-23`.

---

## M-S3 — Patient Management (Hồ sơ khách hàng)

**1. Module Overview**
Trung tâm dữ liệu của mọi nghiệp vụ: một khách hàng với 8 nhóm thông tin (thông tin, lịch hẹn, dịch vụ & điều trị, khám bệnh, đơn thuốc, thanh toán, tiền sử, CSKH) gộp thành **tab bar cuộn ngang trong 1 màn hình** thay vì nhiều bảng như Desktop.

**2. Business Objective**
Mọi vai trò tìm đúng khách trong vài giây và thấy đủ ngữ cảnh (tiền sử, gói, công nợ, lịch sử) để ra quyết định tại chỗ, không phải mở 8 phân hệ.

**3. Target Users** — lễ tân, CSKH, bác sỹ, KTV; quản lý (tra cứu).

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-S3.1 | Tra cứu khách (SĐT / họ tên / mã KH) | Có | brief §6.1, §6.2 |
| F-S3.2 | Tab Thông tin khách hàng | Có | brief §6.1 |
| F-S3.3 | Tab Lịch hẹn của khách | Có | brief §6.1 |
| F-S3.4 | Tab Tiền sử (dị ứng, bệnh nền) | Có | brief §6.1 |
| F-S3.5 | Tab Dịch vụ & điều trị — **chỉ xem** tiến trình gói | **Một phần** | brief §6.1 |
| F-S3.6 | Tab Khám bệnh — **chỉ xem** | Có | brief §6.1 |
| F-S3.7 | Tab Đơn thuốc — xem + **kê** (bác sỹ) | Có | brief §6.1 |
| F-S3.8 | Tab Thanh toán — **chỉ xem** để tư vấn công nợ | **Một phần** | brief §6.1 |
| F-S3.9 | Tab CSKH + Khiếu nại | Có | brief §6.1 |
| F-S3.10 | Gọi/nhắn trực tiếp từ hồ sơ qua SĐT | Có | brief §6.2 |
| F-S3.11 | Xem offline dữ liệu đã tải gần nhất (chỉ xem) | Có | brief §6.2 |

**5. Sub-features**
- Tìm kiếm: 1 ô nhập, nhận diện SĐT là kênh chính; kết quả hiển thị tên + SĐT + mã KH + phân loại `[UX]`.
- Tab bar cuộn ngang: 8 tab + chỉ báo tab đang xem; không dùng 8 tab cố định (quá nhỏ) `[UX]`.
- Tiền sử: hiển thị nổi bật dị ứng trước khi kê đơn `[UX]`.
- Dịch vụ: tổng số buổi, đã dùng/còn lại, hạn sử dụng gói (`brief` §7 — cùng dữ liệu Patient App).
- Thanh toán: phiếu thu, hình thức, số tiền, công nợ hiện tại; **không** có nút lập/huỷ phiếu (`BR-19`, `BR-20`).
- CSKH: lịch sử chăm sóc + khiếu nại của khách.

**6. User Actions**
Tìm khách → mở hồ sơ → chuyển tab → xem thông tin; gọi/nhắn; với bác sỹ: sang `M-S6` (khám) hoặc `M-S8` (bệnh án); với lễ tân: sang `M-S4` (đặt lịch, tạo khách mới). **Tạo khách mới thuộc `M-S4`** (BA xếp vào "Quản lý tiếp đón"), không lặp lại ở đây.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Từ khoá tìm (SĐT/tên/mã); bộ lọc nhanh theo chi nhánh/trạng thái `[UX]` |
| Output | Hồ sơ hợp nhất 8 nhóm; dữ liệu cache để xem offline; log truy cập (gián tiếp qua hệ thống) |

**8. Business Rules**
`BR-19` (dịch vụ: chỉ xem; thêm/sửa/xoá ở Desktop) · `BR-20` (thanh toán: chỉ xem ở MVP) · `BR-04` (offline chỉ xem dữ liệu đã tải) · `BR-02` (tập dữ liệu theo chi nhánh).

**9. Dependencies**
`M-S4` (lịch), `M-S6` (khám/đơn thuốc), `M-S7` (thanh toán), `M-S5` (CSKH/khiếu nại), danh mục dịch vụ/gói từ trung tâm.

**10. Permission Considerations**
Tab hiển thị/không hiển thị theo quyền (ví dụ KTV có cần thấy tab Thanh toán? — `Q-05`). Không hiển thị nút mà người dùng không có quyền; nếu phải hiển thị thì disable kèm lý do `[UX]`.

**11. Mobile Constraints**
8 nhóm dữ liệu trên màn 5–6 inch dễ quá tải → ưu tiên thông tin quyết định (dị ứng, gói sắp hết, công nợ) ở lớp đầu. Bảng nhiều cột của Desktop không chuyển trực tiếp được. Dữ liệu offline phải gắn nhãn thời điểm tải.

**12. Open Questions** — `Q-09`, `Q-10`, `Q-05`, `Q-06`.

---

## M-S4 — Reception (Quản lý tiếp đón)

**1. Module Overview**
Nghiệp vụ tiếp đón trên mobile: danh sách khách, tạo khách mới, xem lịch hẹn trong ngày, **đặt lịch cho khách** bằng lưới khung giờ, đồng bộ real-time với Desktop, gửi xác nhận cho khách.

**2. Business Objective**
Đặt/đổi/huỷ lịch ngay tại nơi khách đang đứng hoặc đang gọi tới, **không tạo lịch trùng** với người đang thao tác trên Desktop.

**3. Target Users** — lễ tân (chính); CSKH khi khách gọi tới `[UX]`.

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-S4.1 | Danh sách khách hàng (tìm/lọc nhanh) | Có | brief §6.1 |
| F-S4.2 | Tạo mới khách hàng | Có | brief §6.1 |
| F-S4.3 | Xem lịch hẹn trong ngày | Có | brief §6.1 |
| F-S4.4 | Đặt lịch hẹn cho khách: chi nhánh → chuyên khoa/dịch vụ → bác sỹ → khung giờ (lưới) | Có | brief §6.1, §6.2 |
| F-S4.5 | Cảnh báo khung giờ kín / trùng bác sỹ | Có | brief §6.2 |
| F-S4.6 | Gửi xác nhận qua Patient App hoặc SMS | Có | brief §6.2 |
| F-S4.7 | Xem/sửa/huỷ lịch trong ngày | Có | brief §6.2 |
| F-S4.8 | Ghi chú triệu chứng khi đặt lịch | Có (theo Patient App §7, áp dụng cho lễ tân `[UX]`) | brief §7 |

**5. Sub-features**
- Lưới giờ: ô chạm lớn, 3 trạng thái (trống / kín / trùng bác sỹ); ngày không có slot hiển thị rõ "không còn khung giờ" `[UX]`.
- Sau khi đặt: hiển thị trạng thái lịch (**Chờ xác nhận** nếu khách tự đặt; lễ tân đặt hộ có trạng thái gì — `Q-04`).
- Sửa/huỷ: chỉ trong ngày (theo BA), có xác nhận trước khi huỷ `[UX]`.
- Không có màn thu tiền ở module này (thanh toán ở `M-S7`).

**6. User Actions**
Tìm/tạo khách → chọn ngày → chọn dịch vụ/bác sỹ → chọn khung giờ → xác nhận → gửi thông báo cho khách; sửa/huỷ lịch trong ngày.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Khách, chi nhánh, chuyên khoa/dịch vụ, bác sỹ (tuỳ chọn), khung giờ, ghi chú triệu chứng |
| Output | Lịch hẹn trên hệ thống trung tâm; thông báo/xác nhận cho khách; trạng thái lịch |

**8. Business Rules**
`BR-13` (đồng bộ real-time với hệ thống trung tâm, tránh trùng lịch) · `BR-14` (lịch khách tự đặt = "Chờ xác nhận" đến khi lễ tân duyệt) · `BR-04` (không đặt lịch khi offline) · `BR-02` (phạm vi chi nhánh).

**9. Dependencies**
API lịch/khung giờ trống real-time (`Q-03`); danh mục chi nhánh/chuyên khoa/dịch vụ/bác sỹ; kênh gửi xác nhận (`Q-16`); Patient App (trạng thái Chờ xác nhận hiển thị phía khách).

**10. Permission Considerations**
Lễ tân đặt hộ khách; ai được **duyệt** lịch chờ xác nhận (`Q-04`); lễ tân chi nhánh A có thấy lịch chi nhánh B không (`Q-19`).

**11. Mobile Constraints**
Chọn giờ trên lưới phải chạm chính xác — ô nhỏ là lỗi phổ biến; không có kéo-thả như Desktop; cần trạng thái tải rõ khi đồng bộ slot (mạng chậm → nguy cơ chọn phải slot vừa bị người khác đặt).

**12. Open Questions** — `Q-03`, `Q-04`, `Q-10`, `Q-11`, `Q-16`, `Q-19`.

---

## M-S5 — Customer Care (CSKH)

**1. Module Overview**
Worklist công việc trong ngày của CSKH: nhắc lịch hẹn, khách hẹn không đến, chăm sóc sau điều trị, sinh nhật khách hàng, xử lý khiếu nại. Trọng tâm là **action ngay trên dòng** (gọi/nhắn/đánh dấu) và **ghi kết quả ngay sau khi gọi**.

**2. Business Objective**
Xử lý trọn worklist trong ngày ở bất kỳ đâu; không bỏ sót khách, không mất kết quả chăm sóc.

**3. Target Users** — CSKH (chính), quản lý (theo dõi khiếu nại).

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-S5.1 | Worklist công việc trong ngày (5 loại việc) | Có | brief §6.1, §6.2 |
| F-S5.2 | Đánh dấu "đã chăm sóc" ngay trên danh sách | Có | brief §6.2 |
| F-S5.3 | Gọi/nhắn Zalo/SMS từ danh sách | Có | brief §6.2 |
| F-S5.4 | Ghi nhận kết quả cuộc gọi ngay sau khi gọi | Có | brief §6.2 |
| F-S5.5 | Khiếu nại: danh sách + chi tiết + cập nhật trạng thái | Có | brief §6.1 |
| F-S5.6 | Push khi có sinh nhật, khách không đến, khiếu nại mới | Có | brief §6.2 |

**5. Sub-features**
- Worklist nhóm theo loại việc + theo thời hạn (hôm nay/quá hạn) `[UX]`.
- Mỗi dòng: tên khách, SĐT, loại việc, giờ hẹn/buổi điều trị liên quan, nút gọi/nhắn, trạng thái.
- Ghi kết quả: chọn nhanh kết quả (đã liên hệ/không nghe máy/khách hẹn lại…) + ghi chú tự do — danh mục kết quả chưa có trong BA (`Q-17`).
- Khiếu nại: nội dung, kênh tiếp nhận, trạng thái, người xử lý; quyền đóng khiếu nại chưa rõ (`Q-18`).

**6. User Actions**
Mở worklist → chọn việc → gọi/nhắn → quay lại ghi kết quả → đánh dấu đã chăm sóc → sang việc tiếp theo; mở khiếu nại và cập nhật trạng thái.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Worklist từ hệ thống; kết quả chăm sóc (kết quả + ghi chú); trạng thái khiếu nại |
| Output | Trạng thái công việc CSKH; lịch sử chăm sóc gắn vào hồ sơ khách; thông báo cho khách (nếu có) |

**8. Business Rules**
`BR-02` (phân quyền theo vai trò & chi nhánh) · `BR-04` (offline chỉ xem — **không** đánh dấu hoàn thành khi offline) · `BR-13` (dữ liệu lịch phải tươi để biết khách đã đến/chưa đến).

> Quy tắc đặc thù CSKH (danh mục trạng thái công việc, điều kiện được đánh dấu "đã chăm sóc", xử lý khi không liên hệ được) **chưa có trong BA** → `Q-17`. Không tự đặt rule.

**9. Dependencies**
Nguồn sinh worklist (lịch hẹn, buổi điều trị, sinh nhật, khiếu nại); kênh gọi/nhắn (Zalo/SMS) (`Q-16`); push.

**10. Permission Considerations**
CSKH chỉ thấy worklist được giao hay toàn bộ? (`Q-05`) Quản lý xem được worklist của nhân viên khác? (`Q-05`)

**11. Mobile Constraints**
Chuyển app sang Zalo/điện thoại làm mất ngữ cảnh → khi quay lại phải giữ đúng dòng công việc `[UX]`. Ghi kết quả phải làm được bằng 1 tay, không mở form dài. Không đánh dấu hoàn thành khi offline (`BR-04`).

**12. Open Questions** — `Q-16`, `Q-17`, `Q-18`, `Q-05`.

---

## M-S6 — Clinical / Examination (Phòng khám)

**1. Module Overview**
Chức năng lõi của bác sỹ: danh sách chờ khám theo bác sỹ đăng nhập (sắp theo thứ tự chờ), thực hiện khám với **form tối giản ưu tiên trường bắt buộc**, voice-to-text, chụp/đính kèm ảnh cận lâm sàng, chỉ định dịch vụ, kê đơn, **lưu nháp**; xem đơn thuốc đã kê trong ngày. KTV/điều dưỡng dùng cùng module để xem buổi điều trị.

**2. Business Objective**
Ghi nhận kết quả khám và kê đơn ngay tại phòng/giường bệnh, đủ để bệnh nhân rời phòng với đơn thuốc, không phải nhập lại ở Desktop.

**3. Target Users** — bác sỹ (chính), KTV/điều dưỡng (xem/ghi nhận — `Q-08`).

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-S6.1 | Danh sách chờ khám theo bác sỹ đăng nhập, thứ tự chờ | Có | brief §6.2 |
| F-S6.2 | Thực hiện khám: bệnh sử, khám lâm sàng, chẩn đoán, hướng xử trí, lời dặn | Có | brief §6.2 |
| F-S6.3 | Chọn chẩn đoán ICD-10 | Có | brief §6.2 |
| F-S6.4 | Voice-to-text cho ghi chú | Có | brief §6.2 |
| F-S6.5 | Chụp ảnh cận lâm sàng bằng camera + đính kèm hồ sơ | Có | brief §6.2 |
| F-S6.6 | Chỉ định dịch vụ / cận lâm sàng | Có | brief §6.2 |
| F-S6.7 | Kê đơn ngay trong phiên khám | Có | brief §6.2 |
| F-S6.8 | Lưu nháp khi chưa xong | Có | brief §6.2 |
| F-S6.9 | Đơn thuốc đã kê trong ngày | Có | brief §6.1 |
| F-S6.10 | Xem/ghi nhận buổi điều trị (KTV) | **Một phần** — chỉ xem, `Q-08` | brief §5 vs §6.1 |

**5. Sub-features**
- Form khám: section rõ ràng (bệnh sử → lâm sàng → chẩn đoán → hướng xử trí → lời dặn), chỉ đánh dấu trường bắt buộc, phần còn lại thu gọn `[UX]`.
- Lưu nháp: tự động theo nhịp (không chờ người dùng bấm) + chỉ báo "đã lưu nháp – chưa đồng bộ" / "đã đồng bộ" (`C-11`).
- Ảnh: chụp mới hoặc chọn từ thư viện; nhiều ảnh/phiên khám; không xoá được ảnh đã đồng bộ? (`Q-15`).
- Kê đơn: chọn thuốc từ **danh mục trung tâm**, tìm theo tên/hoạt chất, nhập liều/số lượng/lời dặn; không tạo danh mục riêng (`BR-24`).
- Chỉ định: chọn từ danh mục dịch vụ + số lượng; không cấu hình giá/khuyến mãi (`BR-19`).

**6. User Actions**
Mở danh sách chờ → chọn bệnh nhân → xem tiền sử/dị ứng → nhập khám → chọn ICD-10 → chỉ định dịch vụ → kê đơn → lưu nháp/chuyển "Chờ ký" → sang bệnh nhân kế tiếp.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Nội dung khám (5 nhóm trường), ICD-10, ảnh, dịch vụ chỉ định, đơn thuốc, ghi chú |
| Output | Bản ghi khám (nháp/chờ ký), đơn thuốc, chỉ định dịch vụ; dữ liệu đồng bộ sang Desktop |

**8. Business Rules**
`BR-15` (đã ký → không sửa) · `BR-16` (nhập trên mobile → có thể ở "Chờ ký"; ký số ở Desktop) · `BR-17` (cảnh báo thiếu trường trước khi chuyển chờ ký) · `BR-23` (chỉ danh sách chờ theo bác sỹ đăng nhập) · `BR-24` (danh mục thuốc trung tâm) · `BR-05` (nháp offline) · `BR-04`.

**9. Dependencies**
`M-S3` (hồ sơ, tiền sử), `M-S8` (mẫu bệnh án, trạng thái ký), danh mục thuốc/dịch vụ/ICD-10 trung tâm, camera, dịch vụ speech-to-text (`Q-15`).

**10. Permission Considerations**
Bác sỹ chỉ thấy danh sách chờ của mình (`BR-23`); có được xem lịch hẹn của bác sỹ khác không (`Q-05`). KTV có được nhập vào bệnh án không (`Q-08`).

**11. Mobile Constraints**
Form dài trên màn nhỏ → bắt buộc section + nháp; gõ nhiều → voice-to-text nhưng phải có fallback; ảnh làm tăng dung lượng đồng bộ khi mạng yếu; **không thể ký số** → điểm kết thúc là "Chờ ký" (`C-14`).

**12. Open Questions** — `Q-06`, `Q-07`, `Q-08`, `Q-15`, `Q-03`.

---

## M-S7 — Payment (Thanh toán)

**1. Module Overview**
Phần thanh toán trên mobile ở mức tối thiểu: **xem danh sách/trạng thái thanh toán**; và ở Giai đoạn 2 là **thu tiền nhanh** (tiền mặt/chuyển khoản/QR) tại điểm không có quầy, kèm biên nhận điện tử, đồng bộ tức thời về hệ thống trung tâm.

**2. Business Objective**
Không để nhân viên phải về quầy chỉ để trả lời "khách này đã thanh toán chưa"; khi triển khai thu nhanh: thu được tiền tại chỗ mà vẫn khớp sổ cuối ngày.

**3. Target Users** — lễ tân (xem + thu nhanh Giai đoạn 2), CSKH (xem), quản lý (xem).

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-S7.1 | Danh sách thanh toán — chỉ xem trạng thái | **Một phần** | brief §6.1 |
| F-S7.2 | Lịch sử thanh toán của khách (trong hồ sơ) | **Một phần** | brief §6.1 |
| F-S7.3 | Thu tiền nhanh (tiền mặt/CK/QR) | **Một phần** — Giai đoạn 2 | brief §6.1, §11 |
| F-S7.4 | Biên nhận điện tử (không in giấy trên mobile) | Giai đoạn 2 | brief §6.2 |
| F-S7.5 | Đồng bộ tức thời về trung tâm để đối soát cuối ngày | Giai đoạn 2 | brief §6.2, `BR-18` |

**5. Sub-features (khi làm Giai đoạn 2)**
- Chọn khoản thu từ các khoản còn nợ; chọn hình thức; xác nhận; xuất biên nhận điện tử (gửi thế nào — `Q-14`).
- **Không** hỗ trợ chiết khấu phức tạp, công nợ nhiều khoản (`BR-18`).
- Không hoạt động offline (nghiệp vụ ghi) (`BR-04`).

**6. User Actions (MVP)**
Mở danh sách thanh toán → xem trạng thái/chi tiết → (nếu cần thu) chuyển sang Desktop/quầy.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input (MVP) | Bộ lọc theo khách/ngày/trạng thái |
| Output (MVP) | Trạng thái thanh toán — **chỉ đọc** |
| Input/Output (G2) | Số tiền, hình thức, khách, khoản thu → phiếu thu + biên nhận điện tử + bản ghi đồng bộ |

**8. Business Rules**
`BR-20` (lập/huỷ phiếu thu ở Desktop) · `BR-18` (thu nhanh: đồng bộ tức thời, biên nhận điện tử, không chiết khấu phức tạp) · `BR-10` (tài chính do Desktop kiểm soát) · `BR-04`.

**9. Dependencies**
Phiếu thu/công nợ từ trung tâm; cổng thanh toán/QR (Giai đoạn 2, `Q-14`); kế toán (đối soát).

**10. Permission Considerations**
Ai được xem doanh thu/số tiền (`Q-05`); ai được thu tiền (Giai đoạn 2). Nếu vai trò không có quyền, module này chỉ còn danh sách trạng thái tối giản hoặc ẩn `[UX]`.

**11. Mobile Constraints**
Không in hoá đơn; không đối soát nhiều khoản; rủi ro nhập sai số tiền trên bàn phím số → cần bước xác nhận rõ ràng `[UX]`; mất mạng giữa giao dịch là rủi ro cao nhất (`Q-14`).

**12. Open Questions** — `Q-14`, `Q-05`.

---

## M-S8 — Electronic Medical Records (Bệnh án điện tử)

**1. Module Overview**
Tra cứu và xem bệnh án điện tử (FR-30, FR-31), nhập/sửa khi **chưa ký** (FR-01→06) gồm ICD-10, cảnh báo thiếu trường bắt buộc trước khi chuyển **"Chờ ký"**, tải PDF đã ký (FR-33). **Không** cho sửa sau khi ký (FR-12). Ký số cuối cùng thực hiện trên Desktop có USB Token/HSM.

**2. Business Objective**
Bác sỹ tra cứu bệnh án mọi lúc và hoàn thiện bản nháp ngay tại phòng khám, nhưng **không** phá vỡ kiểm soát pháp lý của bệnh án điện tử.

**3. Target Users** — bác sỹ (chính); quản lý (tra cứu `[UX]`).

**4. Main Features**

| ID | Feature | Scope | Nguồn |
|---|---|---|---|
| F-S8.1 | Tra cứu bệnh án (mã BN / họ tên / SĐT / ngày khám / chẩn đoán) — FR-30 | Có | brief §6.2 |
| F-S8.2 | Xem chi tiết theo bố cục mẫu kèm **trạng thái ký** — FR-31 | Có | brief §6.2 |
| F-S8.3 | Nhập/sửa khi **chưa ký** (FR-01→06), gồm chọn ICD-10 | **Một phần** | brief §6.2 |
| F-S8.4 | Cảnh báo thiếu trường bắt buộc trước khi chuyển "Chờ ký" | Có | brief §6.2 |
| F-S8.5 | Tải PDF đã ký (FR-33) — chỉ xem, **không** kết xuất XML | **Một phần** | brief §6.2 |
| F-S8.6 | Không cho sửa sau khi ký (FR-12) | Có | brief §6.2 |
| F-S8.7 | Ký số USB Token/HSM (FR-10) | **Không** — Desktop | brief §6.2, §8 |
| F-S8.8 | Ký số từ xa qua OTP | Giai đoạn 2 (nếu hạ tầng CKS hỗ trợ) | brief §6.1, §11 |

**5. Sub-features**
- Tìm kiếm thu gọn: 1 ô tìm + vài filter nhanh (ngày, chẩn đoán) `[UX]`.
- Trạng thái bệnh án hiển thị nổi bật: **Nháp · Chờ ký · Đã ký** (`C-09`); mọi hành động sửa bị chặn khi Đã ký, kèm giải thích.
- Màn chi tiết theo bố cục mẫu (không tự sắp xếp lại thứ tự trường) `[UX]`.
- Tải PDF: tiến trình tải, mở bằng trình đọc, có thể lưu/chia sẻ? — chưa có trong BA (`Q-13` liên quan bảo mật).
- Không có audit log/lịch sử phiên bản (Out of Scope).

**6. User Actions**
Tìm bệnh án → xem chi tiết + trạng thái → (nếu chưa ký) sửa/nhập → kiểm tra trường bắt buộc → chuyển "Chờ ký"; (nếu đã ký) chỉ xem/tải PDF.

**7. Input / Output**

| | Nội dung |
|---|---|
| Input | Điều kiện tra cứu (mã BN/tên/SĐT/ngày/chẩn đoán); nội dung nhập theo mẫu; ICD-10 |
| Output | Bản ghi bệnh án có trạng thái; PDF đã ký; cảnh báo thiếu trường |

**8. Business Rules**
`BR-15` (đã ký → không sửa, FR-12) · `BR-16` (mobile → "Chờ ký"; ký ở Desktop, FR-10) · `BR-17` (validate trường bắt buộc) · `BR-04`, `BR-05` (offline/nháp) · `BR-02` (phạm vi chi nhánh).

**9. Dependencies**
`M-S6` (nội dung khám), mẫu bệnh án + ICD-10 (cấu hình Desktop), trạng thái ký từ hệ thống CKS, dịch vụ tải PDF (FR-33).

**10. Permission Considerations**
Bác sỹ xem được bệnh án của bác sỹ khác trong cùng chi nhánh? (`Q-05`) Quản lý có quyền xem? Ai được tải PDF? (`Q-13`)

**11. Mobile Constraints**
Bố cục mẫu bệnh án nhiều trường không vừa màn nhỏ → phải cuộn theo section, không cắt trường; PDF có thể lớn; **không có nút Ký** trên mobile — chỉ "Gửi chờ ký" (`C-14`); không được để người dùng hiểu nhầm là đã ký.

**12. Open Questions** — `Q-07`, `Q-06`, `Q-13`, `Q-05`.

---

## Phụ lục — Kiểm tra chéo module

| Câu hỏi kiểm tra | Kết quả |
|---|---|
| Có module nào của Patient App lẫn vào Staff App? | Không |
| Có chức năng "Không" nào của BA bị đưa lên mobile? | Không — ký số, audit log, quản trị mẫu, kho, kế toán, báo cáo chi tiết đều ngoài phạm vi |
| Có nghiệp vụ nào tự thêm ngoài BA? | Không. Các điểm suy ra được đánh `[UX]` và có câu hỏi tương ứng |
| Mỗi module có đủ 12 mục? | Có (Overview, Objective, Users, Main features, Sub-features, Actions, I/O, Rules, Dependencies, Permission, Mobile constraints, Open questions) |
| Ranh giới `M-S6` ↔ `M-S8` đã rõ? | **Chưa** — BA mô tả trùng ở phần nhập liệu; đã ghi `Q-07`, không tự quyết |
