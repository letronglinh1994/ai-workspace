# 02.3 Business Rules

> **Nguồn duy nhất** của quy tắc nghiệp vụ trong bộ tài liệu này. Module khác chỉ tham chiếu `BR-xx`.
> Cột **Nguồn** ghi mục trong bản tóm tắt BA (`brief §x`) kèm nội dung quyết định tương ứng. Quy tắc nào **suy luận** từ ràng buộc BA (không phát biểu nguyên văn) đều được đánh dấu rõ.
> Cột **Ảnh hưởng UX** nêu hệ quả bắt buộc khi thiết kế — đây là phần `[UX]`, không phải yêu cầu nghiệp vụ mới.

---

## 1. Nhóm A — Quy tắc nền tảng (áp cho cả hai ứng dụng)

| ID | Nội dung | Ứng dụng | Module | Nguồn | Ảnh hưởng tới UX |
|---|---|---|---|---|---|
| **BR-01** | Hai ứng dụng mobile dùng chung API/CSDL trung tâm với bản Desktop; dữ liệu đồng bộ hai chiều; **không** có luồng nghiệp vụ riêng cho mobile | Cả hai | Tất cả | brief §2, §9 "Tích hợp"; §10 Ràng buộc | Không có màn hình nào tạo dữ liệu "cục bộ" rồi mới đẩy lên; mọi trạng thái phải phản ánh trạng thái thật của hệ thống, kèm thời điểm đồng bộ |
| **BR-02** | Phân quyền theo **vai trò + chi nhánh**, kế thừa cơ chế của hệ thống trung tâm; mobile không tạo cơ chế phân quyền riêng | Cả hai | Tất cả | brief §5, §9 "Bảo mật & phân quyền" | Không dựng màn hình theo "vai trò giả định"; mọi thành phần phụ thuộc quyền phải ẩn/disable có lý do; cùng màn hình có thể khác nội dung giữa hai nhân viên |
| **BR-03** | Không thay đổi cấu trúc dữ liệu và quy tắc nghiệp vụ của bản Desktop | Cả hai | Tất cả | brief §10 Ràng buộc | Không gộp/tách trường dữ liệu theo ý thiết kế; nhãn có thể rút gọn nhưng nghĩa không đổi |
| **BR-10** | Nghiệp vụ ảnh hưởng **tài chính – tồn kho – chữ ký số** thực hiện đầy đủ trên Desktop; mobile chỉ làm phần BA cho phép | Cả hai | `M-S7`, `M-S8`, `M-P8` | brief §3 mục 4, §8, §10 | Không có nút "Ký số", "Chốt kho", "Lập phiếu chi" trên mobile; nếu cần dẫn hướng thì phải nói rõ "thực hiện trên Desktop" |

---

## 2. Nhóm B — Bảo mật, phiên, dữ liệu cục bộ

| ID | Nội dung | Ứng dụng | Module | Nguồn | Ảnh hưởng tới UX |
|---|---|---|---|---|---|
| **BR-06** | Dữ liệu lưu cục bộ phải được **mã hoá**, đặc biệt dữ liệu y tế/bệnh án | Staff | `M-S1`, `M-S3`, `M-S6`, `M-S8` | brief §9 "Bảo mật" | Không hiển thị dữ liệu đã cache khi phiên bị thu hồi/đăng xuất; cần cơ chế xoá cache khi đăng xuất |
| **BR-07** | Tự khoá/đăng xuất sau **X phút** không hoạt động; X cấu hình được | Cả hai | `M-S1`, `M-P1` | brief §6.2, §9 | Màn khoá phiên phải mở lại đúng chỗ đang làm; dữ liệu đang nhập phải đã lưu nháp trước khi khoá (`BR-05`) |
| **BR-08** | QTHT **thu hồi phiên từ xa** khi mất thiết bị | Staff | `M-S1` | brief §9 | Cần trạng thái "phiên đã bị thu hồi" rõ ràng, không phải lỗi mạng chung chung |
| **BR-09** | Đăng nhập bằng **tài khoản hệ thống trung tâm**; sinh trắc học chỉ là lớp mở nhanh cho lần sau, không thay thế tài khoản | Cả hai | `M-S1`, `M-P1` | brief §6.1, §9 | Luôn có đường fallback mật khẩu; sinh trắc học thất bại không được khoá tài khoản |
| **BR-04** | Khi mất mạng: **chỉ xem** dữ liệu đã tải gần nhất; **không** thực hiện nghiệp vụ ghi | Cả hai | Tất cả | brief §9 "Hiệu năng & offline", §6.2 | Mọi màn cần 3 trạng thái: online · offline có dữ liệu cũ (kèm nhãn thời điểm) · offline không có dữ liệu; action ghi bị chặn kèm giải thích |
| **BR-05** | Nghiệp vụ cho phép nhập liệu được **lưu nháp cục bộ** và tự đồng bộ khi có mạng | Staff | `M-S6`, `M-S8`, `M-S4` (lịch) | brief §9 "offline", §6.2 "lưu nháp" | Phân biệt 4 trạng thái: đang nhập · đã lưu nháp (chưa đồng bộ) · đang đồng bộ · đã đồng bộ; nháp phải sống sót qua khoá phiên/tắt app |
| **BR-11** | Patient App: **ghi log mọi lượt xem/tải hồ sơ bệnh án** | Patient | `M-P5`, `M-P9` | brief §7 (FR-21, FR-52), §9 | Cần thông báo ngắn "hoạt động này được ghi nhận" ở nơi phù hợp — không làm gián đoạn |
| **BR-12** | Patient App: mỗi tài khoản **chỉ** thấy dữ liệu của chính mình | Patient | Tất cả `M-P*` | brief §7, §9 | Không có màn hình "chọn hồ sơ"; không có tìm kiếm khách; mã lỗi khi truy cập dữ liệu khác phải trung tính (không lộ tồn tại) |

---

## 3. Nhóm C — Lịch hẹn (dùng chung Staff ↔ Patient)

| ID | Nội dung | Ứng dụng | Module | Nguồn | Ảnh hưởng tới UX |
|---|---|---|---|---|---|
| **BR-13** | Lịch hẹn phải **đồng bộ với hệ thống trung tâm**; cảnh báo khung giờ kín/trùng bác sỹ; tránh đặt trùng giữa mobile và Desktop | Staff + Patient | `M-S4`, `M-P3`, `M-P4` | brief §6.2, §9 | Slot phải tải lại trước khi xác nhận; nếu slot vừa bị chiếm → báo rõ và giữ nguyên lựa chọn khác của người dùng |
| **BR-14** | Lịch do **bệnh nhân tự đặt** ở trạng thái **"Chờ xác nhận"** cho tới khi **lễ tân duyệt** | Staff + Patient | `M-S4`, `M-P3`, `M-P4` | brief §7 (Đặt lịch hẹn khám) | Trạng thái "Chờ xác nhận" là first-class: nhãn, màu, giải thích, thời gian chờ; không được hiển thị như lịch đã chốt |
| **BR-29** | Khách được đổi giờ/huỷ lịch **trong khung thời gian cho phép** | Patient | `M-P4` | brief §7 ("đổi giờ/huỷ trong khung cho phép") — **ngưỡng chưa xác định** (`Q-11`) | Nút đổi/huỷ phải phản ánh khung giờ thực tế; ngoài khung → chỉ dẫn liên hệ; không hiển thị nút chết |

---

## 4. Nhóm D — Staff App: hồ sơ, tiếp đón, CSKH

| ID | Nội dung | Ứng dụng | Module | Nguồn | Ảnh hưởng tới UX |
|---|---|---|---|---|---|
| **BR-19** | **Dịch vụ của khách**: mobile chỉ **xem tiến trình gói**; thêm/sửa/xoá (công nợ, hợp đồng) thực hiện ở Desktop | Staff | `M-S3` | brief §6.1 "Dịch vụ của KH — Một phần" | Không có nút thêm/sửa/xoá dịch vụ; nếu cần, chỉ dẫn sang Desktop |
| **BR-20** | **Phiếu thu**: lập/huỷ ở quầy/Desktop; mobile chỉ xem trạng thái (MVP) | Staff + Patient | `M-S7`, `M-P8` | brief §6.1 "Lịch sử thanh toán — Một phần" | Không có CTA thu tiền ở màn xem lịch sử thanh toán; tránh gây hiểu nhầm "đã thu được" |
| **BR-21** | **Dashboard** hiển thị nội dung **theo phân quyền**; doanh thu là số **tạm tính** | Staff | `M-S2` | brief §6.2 (Dashboard) | Thẻ không có quyền phải ẩn, không disable; mọi số tài chính phải có nhãn "tạm tính" + thời điểm cập nhật |
| **BR-22** | **Kho thuốc**: mobile **chỉ push** cảnh báo hết hàng/hết hạn cho dược sỹ; không có thao tác kho | Staff | `M-S2` | brief §6.1 "Kho thuốc — Không", "Cảnh báo — Có" | Notification phải nêu tên vật tư + mức độ; mở ra chỉ đọc, kèm chỉ dẫn xử lý trên Desktop |
| **BR-23** | **Danh sách chờ khám** hiển thị theo **bác sỹ đăng nhập**, sắp theo thứ tự chờ | Staff | `M-S6` | brief §6.2 ("theo bác sỹ đăng nhập, sắp theo thứ tự chờ") | Không có bộ chọn bác sỹ; danh sách phải nêu rõ "của tôi" và thứ tự chờ |

---

## 5. Nhóm E — Staff App: khám bệnh & bệnh án điện tử

| ID | Nội dung | Ứng dụng | Module | Nguồn | Ảnh hưởng tới UX |
|---|---|---|---|---|---|
| **BR-15** | Bệnh án **đã ký không được chỉnh sửa** trên Mobile (FR-12) | Staff | `M-S6`, `M-S8` | brief §6.2 ("không cho sửa sau khi ký — FR-12") | Trạng thái "Đã ký" khoá toàn bộ trường; giải thích lý do thay vì disable im lặng |
| **BR-16** | Bệnh án nhập trên Mobile có thể ở trạng thái **"Chờ ký"**; **ký số USB Token/HSM thực hiện trên Desktop** (FR-10) | Staff | `M-S6`, `M-S8` | brief §6.2, §8 | Không có nút "Ký" trên mobile; CTA là "Gửi chờ ký"; màn thành công phải nói rõ "chưa có hiệu lực pháp lý cho tới khi ký trên Desktop" |
| **BR-17** | Trước khi chuyển **"Chờ ký"** phải **cảnh báo thiếu trường bắt buộc** | Staff | `M-S6`, `M-S8` | brief §6.2 (cảnh báo thiếu trường bắt buộc) | Danh sách trường thiếu phải điều hướng được tới đúng vị trí trong form; đánh dấu trường bắt buộc từ đầu, không chỉ lúc gửi |
| **BR-24** | Danh mục **thuốc/dịch vụ/ICD-10** lấy từ hệ thống trung tâm; mobile **không** tạo danh mục riêng | Staff | `M-S6`, `M-S8` | **Suy luận** từ brief §10 (không đổi cấu trúc dữ liệu) + §6.2 (kê đơn, ICD-10) — cần xác nhận (`Q-06`) | Ô chọn thuốc/dịch vụ là tìm kiếm trên danh mục trung tâm, không có "thêm mới" |

---

## 6. Nhóm F — Staff App: tài chính (Giai đoạn 2)

| ID | Nội dung | Ứng dụng | Module | Nguồn | Ảnh hưởng tới UX |
|---|---|---|---|---|---|
| **BR-18** | **Thu tiền nhanh** (khi triển khai): chỉ tiền mặt/CK/QR; **biên nhận điện tử** (không in giấy trên mobile); **đồng bộ tức thời** về hệ thống trung tâm để đối soát cuối ngày; không hỗ trợ chiết khấu phức tạp/công nợ nhiều khoản | Staff | `M-S7` | brief §6.2 (Thu tiền nhanh) | Sau khi thu, trạng thái đồng bộ phải hiển thị rõ (đã đồng bộ/chờ đồng bộ/lỗi); không cho thu khi offline; xác nhận số tiền 2 bước |

---

## 7. Nhóm G — Patient App: tài khoản & dữ liệu cá nhân

| ID | Nội dung | Ứng dụng | Module | Nguồn | Ảnh hưởng tới UX |
|---|---|---|---|---|---|
| **BR-25** | Đăng ký tài khoản bằng **SĐT + OTP**; nếu SĐT trùng hồ sơ đã có → **tự liên kết**, kèm **xác thực thêm** để tránh liên kết nhầm | Patient | `M-P1` | brief §7 | Phải có nhánh "chưa liên kết được hồ sơ" thay vì chặn người dùng; không tiết lộ thông tin hồ sơ trước khi xác thực xong |
| **BR-26** | Bệnh nhân được **tự sửa SĐT (qua OTP), email, địa chỉ**; **không** sửa trường nghiệp vụ (nguồn khách, người chăm sóc, phân loại VIP) | Patient | `M-P2` | brief §7 | Trường không sửa được phải hiển thị khác biệt (không có icon bút), kèm lý do ngắn |
| **BR-27** | **Lịch sử khám** ở mức **tóm tắt** (ngày, bác sỹ, chẩn đoán/kết luận); **ẩn ghi chú nội bộ nhạy cảm** theo cấu hình phân quyền dữ liệu y tế | Patient | `M-P5` | brief §7 | Không có trường "ghi chú nội bộ" trong bất kỳ màn Patient nào; nội dung hiển thị phụ thuộc cấu hình, không hard-code |
| **BR-28** | **Tóm tắt bệnh án điện tử** chỉ cấp khi có **yêu cầu hợp lệ** (FR-34); **ghi log** mọi yêu cầu và lượt tải (FR-21, FR-52) | Patient | `M-P9` | brief §7 | Cần màn yêu cầu + trạng thái xử lý yêu cầu; bản tải về có dấu "bản sao/tóm tắt" |
| **BR-30** | **Thanh toán trực tuyến** và **chat/gọi hotline trong app** **không có trong tài liệu gốc**; chỉ là đề xuất **Giai đoạn 2** | Patient | `M-P8`, `M-P10` | brief §7 (2 dòng "Đề xuất Giai đoạn 2") | Không được xuất hiện trong MVP; nếu hiển thị teaser phải ghi rõ "sắp có" |

---

## 8. Bảng tra nhanh: quy tắc → trạng thái giao diện bắt buộc

| Trạng thái phải thiết kế | Sinh ra từ |
|---|---|
| Phiên bị khoá / phiên bị thu hồi | `BR-07`, `BR-08` |
| Mất mạng – có dữ liệu cũ (kèm nhãn thời điểm) | `BR-04` |
| Mất mạng – không có dữ liệu | `BR-04` |
| Nháp chưa đồng bộ / đang đồng bộ / đã đồng bộ / đồng bộ lỗi | `BR-05`, `BR-18` |
| Lịch "Chờ xác nhận" · "Đã xác nhận" · "Đã huỷ" | `BR-14`, `BR-29` |
| Khe giờ vừa bị người khác đặt (conflict) | `BR-13` |
| Bệnh án "Nháp" · "Chờ ký" · "Đã ký" (khoá sửa) | `BR-15`, `BR-16`, `BR-17` |
| Thiếu trường bắt buộc trước khi gửi chờ ký | `BR-17` |
| Không có quyền (ẩn thay vì disable) | `BR-02`, `BR-21` |
| Chỉ xem – không có action ghi | `BR-19`, `BR-20`, `BR-27` |
| Yêu cầu bệnh án: đang chờ / đã cấp / bị từ chối | `BR-28` |
| Chưa liên kết được hồ sơ sau khi đăng ký | `BR-25` |

---

## 9. Quy tắc **chưa có** trong BA nhưng bắt buộc phải có trước khi thiết kế

Không tự đặt; ghi lại để khách hàng bổ sung:

| # | Quy tắc còn thiếu | Ảnh hưởng | Câu hỏi |
|---|---|---|---|
| 1 | Thời gian X phút tự khoá phiên; số lần đăng nhập sai; chính sách mật khẩu | `M-S1`, `M-P1` | `Q-01` |
| 2 | Ai duyệt lịch "Chờ xác nhận", thời hạn duyệt, thông báo khi từ chối | `M-S4`, `M-P3`, `M-P4` | `Q-04` |
| 3 | Bộ trạng thái chính thức của lịch hẹn | `M-S4`, `M-P4` | `Q-04` |
| 4 | Khung thời gian cho phép đổi/huỷ lịch của khách | `M-P4` | `Q-11` |
| 5 | Danh mục trạng thái/kết quả chăm sóc CSKH; điều kiện đánh dấu "đã chăm sóc" | `M-S5` | `Q-17` |
| 6 | Trường bắt buộc của quy trình khám; điều kiện chuyển "Chờ ký" | `M-S6`, `M-S8` | `Q-06`, `Q-07` |
| 7 | Cơ chế xác thực thêm khi liên kết hồ sơ theo SĐT | `M-P1` | `Q-12` |
| 8 | Danh sách trường bệnh án/ghi chú được phép hiển thị cho bệnh nhân | `M-P5`, `M-P9` | `Q-13` |
| 9 | Quy tắc trùng SĐT/khách trùng khi tạo mới | `M-S4` | `Q-10` |
| 10 | Quyền cụ thể của từng vai trò trên mobile (KTV, quản lý, bác sỹ) | Tất cả | `Q-05` |
