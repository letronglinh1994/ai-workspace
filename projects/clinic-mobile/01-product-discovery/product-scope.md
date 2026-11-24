# 01.3 Product Scope

> Phân loại theo đúng quyết định của BA (`brief` §6, §7, §8, §11). Không thêm chức năng, không nâng mức "Không" lên mobile.
> Bốn nhóm: **In Scope** (có trên mobile) · **Partial** (chỉ một phần) · **Out of Scope** (giữ Desktop) · **Phase 2** (đề xuất mở rộng của BA).

---

## 1. Nguyên tắc phân loại `[BA]` §4

| Tiêu chí | Đưa lên mobile khi… | Giữ Desktop khi… |
|---|---|---|
| Tính di động | Người dùng thường xuyên di chuyển | Người dùng ngồi cố định |
| Tần suất & tức thời | Cần xem/thao tác ngay, nhiều lần/ngày | Theo tuần/tháng, theo kỳ |
| Độ phức tạp | Ít trường, ít cột, không thao tác hàng loạt | Nhiều cột, nhiều điều kiện lọc, xuất Excel |
| Rủi ro & pháp lý | Rủi ro thấp, có thể chỉ xem | Ảnh hưởng tài chính/tồn kho, cần chứng từ, chữ ký số |
| Khả thi kỹ thuật | Làm được trên điện thoại | Cần thiết bị chuyên dụng (USB Token/HSM) |

Ba mức quyết định của BA: **Có** · **Một phần** (thường = chỉ xem) · **Không**.

---

## 2. Staff App — Phạm vi

### 2.1 In Scope (Có)

| Module | Chức năng | Ghi chú từ BA |
|---|---|---|
| `M-S1` | Đăng nhập tài khoản · Quên/đổi mật khẩu · Đăng xuất · **Đăng nhập sinh trắc học** | Sinh trắc học là bổ sung đặc thù mobile |
| `M-S2` | Dashboard tổng quan (bản rút gọn) · Push: nhắc CSKH, khiếu nại mới, lịch sắp tới, cảnh báo hết hàng/hết hạn (dược sỹ) | 4–6 thẻ + 1–2 biểu đồ, pull-to-refresh |
| `M-S3` | Thông tin/Hồ sơ khách hàng · Lịch hẹn của KH · Tiền sử (dị ứng, bệnh nền) · Dịch vụ & điều trị (xem) · Khám bệnh (xem) · Đơn thuốc (xem + kê) · CSKH · Khiếu nại | Nền tảng dùng xuyên suốt nghiệp vụ; gộp 8 nhóm thành tab bar cuộn ngang |
| `M-S4` | Danh sách khách hàng · Tạo mới khách hàng · Xem lịch hẹn trong ngày · Đặt lịch hẹn cho khách | Tiếp đón khi quầy đông hoặc ngoài quầy |
| `M-S5` | Nhắc lịch hẹn · Khách hẹn không đến · Chăm sóc sau điều trị · Sinh nhật khách hàng · Xử lý khiếu nại | Worklist + đánh dấu "đã chăm sóc" + ghi kết quả |
| `M-S6` | Danh sách khám bệnh · Thực hiện khám bệnh · Đơn thuốc đã kê trong ngày | Chức năng lõi của bác sỹ |
| `M-S8` | Tra cứu / xem bệnh án (FR-30, FR-31) | Bác sỹ tra cứu mọi lúc |

### 2.2 Partial Scope (Một phần)

| Module | Chức năng | Mobile được làm | Phần giữ Desktop | Lý do BA |
|---|---|---|---|---|
| `M-S3` | Dịch vụ của KH | **Xem** tiến trình gói (tổng buổi, đã dùng/còn lại, hạn) | Thêm/sửa/xoá dịch vụ, công nợ, hợp đồng | Ảnh hưởng công nợ/hợp đồng |
| `M-S3` | Lịch sử thanh toán của KH | **Xem** để tư vấn công nợ | Lập/huỷ phiếu thu | Rủi ro tài chính |
| `M-S6`/`M-S8` | Lập bệnh án, nhập biểu mẫu khám (FR-01→06) | Nhập nhanh tại phòng khám, trường bắt buộc | Trường phức tạp + đính kèm cận lâm sàng hoàn thiện trước khi ký | Form Desktop quá dài cho mobile |
| `M-S8` | In / kết xuất PDF | Xem & tải PDF | In trực tiếp qua máy in tại cơ sở | Không có máy in từ mobile |
| `M-S8` | Ký số từ xa qua OTP | **Đề xuất Giai đoạn 2**, chỉ khi đơn vị CKS triển khai Remote Signing | — | Hạ tầng chưa có |
| `M-S7` | Danh sách thanh toán | **Chỉ xem trạng thái** | Lập/huỷ phiếu thu, đối soát | Rủi ro tài chính |
| `M-S7` | Thực hiện thanh toán / viết phiếu thu | **Thu nhanh** (tiền mặt/CK/QR) tại điểm không có quầy — **Giai đoạn 2** | Nghiệp vụ đầy đủ: in hoá đơn, đối soát | Xem §5 về điểm nhập nhằng |
| `M-S2` | Hoa hồng cá nhân | Nhân viên xem hoa hồng **của chính mình** — **Giai đoạn 2** | Hoa hồng tổng hợp | Dữ liệu nhạy cảm |

### 2.3 Out of Scope (giữ Desktop)

| Nhóm | Chức năng | Lý do `[BA]` |
|---|---|---|
| Kho thuốc | Danh sách vật tư, thêm mới vật tư, bán hàng, nhập hàng, quản lý phiếu xuất, phiếu dự trù, chốt kho | Màn hình lớn, quét mã vạch, đối chiếu nhiều cột; sai sót ảnh hưởng tồn kho |
| Kế toán | Lịch sử thu/chi, viết phiếu chi | Chứng từ cần duyệt/ký |
| Báo cáo | Thống kê KH, doanh thu/doanh số, báo cáo kế toán, kho, dịch vụ & điều trị, CSKH, hoa hồng tổng hợp | Nhiều cột, nhiều bộ lọc, xuất Excel, dữ liệu nhạy cảm |
| Quản trị | Quản lý tài khoản NV, phân quyền/nhóm quyền, quản lý danh mục | Cấu hình hệ thống, rủi ro cao |
| Bệnh án – pháp lý | Ký số USB Token/HSM (FR-10), audit log/lịch sử phiên bản, quản trị mẫu bệnh án & ICD-10 | Không khả thi trên mobile / bảo mật dữ liệu pháp lý |
| Tích hợp nền | Liên thông BHYT, đơn thuốc quốc gia, HSSK | Tác vụ nền, cấu hình hệ thống |
| Đồng bộ HĐĐT | Cài đặt phương thức, đồng bộ theo phiếu thu/buổi điều trị, kết quả đồng bộ, lập & quản lý phiếu chi | Đối soát hàng loạt cuối ngày/tuần trước khi lên cơ quan thuế |

### 2.4 Phase 2 (Giai đoạn 2 — theo BA)

| Module | Nội dung |
|---|---|
| `M-S7` | Thu tiền nhanh tại chỗ |
| `M-S2` | Hoa hồng cá nhân |
| `M-S6`/`M-S8` | Nhập liệu bệnh án nâng cao |
| `M-S2` | Cảnh báo kho (đầy đủ, ngoài push) |
| `M-S8` | Ký số từ xa qua OTP (nếu hạ tầng CKS hỗ trợ) |

---

## 3. Patient App — Phạm vi

App khách hàng được thiết kế lại từ góc nhìn **self-service**, giới hạn trong dữ liệu của **chính khách hàng đăng nhập** (`BR-12`).

### 3.1 In Scope (Có)

| Module | Chức năng | Ghi chú BA |
|---|---|---|
| `M-P1` | Đăng ký tài khoản (SĐT + OTP) · Đăng nhập · Quên mật khẩu · Đăng xuất | Đăng ký là **chức năng mới** (bản Desktop chỉ có tài khoản nhân viên) |
| `M-P3` | Đặt lịch hẹn khám | Chi nhánh → chuyên khoa/dịch vụ → bác sỹ (tuỳ chọn) → khung giờ trống; ghi chú triệu chứng; lịch **Chờ xác nhận** |
| `M-P4` | Xem/đổi/huỷ lịch hẹn **của tôi** | Chỉ lịch của chính mình; đổi/huỷ trong khung cho phép |
| `M-P6` | Xem đơn thuốc đã kê | Tên thuốc, liều dùng, lời dặn |
| `M-P7` | Xem tiến trình liệu trình/gói dịch vụ | Tổng số buổi, đã dùng/còn lại, hạn sử dụng gói |
| `M-P8` | Xem lịch sử thanh toán & công nợ | **Chỉ xem**: phiếu thu, hình thức, số tiền, công nợ hiện tại |
| `M-P9` | Xem/tải **tóm tắt** bệnh án điện tử | Kế thừa FR-34; cấp khi có yêu cầu hợp lệ; **ghi log** mọi yêu cầu & lượt tải (FR-21, FR-52) |
| `M-P10` | Nhận thông báo (nhắc lịch, tái khám, sinh nhật, khuyến mãi) · Gửi khiếu nại/đánh giá dịch vụ | Thay cho gọi hotline |

### 3.2 Partial Scope (Một phần)

| Module | Chức năng | Được xem | Được sửa | Không được sửa |
|---|---|---|---|---|
| `M-P2` | Hồ sơ cá nhân | Họ tên, ngày sinh, giới tính, mã KH, phân loại KH | SĐT (qua OTP), email, địa chỉ | Trường nghiệp vụ: nguồn khách, người chăm sóc, phân loại VIP |
| `M-P5` | Lịch sử khám bệnh | Ngày khám, bác sỹ, chẩn đoán/kết luận **mức tóm tắt** | — | Ghi chú nội bộ nhạy cảm (ẩn theo cấu hình phân quyền dữ liệu y tế) |

### 3.3 Out of Scope

Toàn bộ nghiệp vụ nội bộ: khám, kho, kế toán, quản trị, báo cáo, hồ sơ khách hàng khác, ghi chú nội bộ. Không có màn hình nào của Staff App xuất hiện trong Patient App.

### 3.4 Phase 2 (theo BA)

| Nội dung | Ghi chú |
|---|---|
| Thanh toán trực tuyến (ví/QR/cổng thanh toán) | **Không có trong tài liệu gốc** — BA đề xuất Giai đoạn 2 |
| Chat / gọi hotline trong app | **Không có trong tài liệu gốc** — BA đề xuất Giai đoạn 2 |
| Tải bệnh án điện tử (bản đầy đủ) | BA ghi Giai đoạn 2 (xem điểm nhập nhằng §5) |
| Đặt tái khám nhanh 1 chạm từ lần khám gần nhất | BA đề xuất bổ sung |

---

## 4. Ưu tiên DVF cho MVP (phân tích UX, không phải quyết định của BA)

> Thang 1–5. **D** = mong muốn của người dùng suy ra từ vai trò & tần suất trong BA · **V** = giá trị nghiệp vụ cho phòng khám · **F** = khả thi trong ràng buộc "dùng chung API, không tạo nghiệp vụ riêng, ký số ở Desktop".
> **Cảnh báo:** không có dữ liệu người dùng/khảo sát. Điểm là **đánh giá chuyên môn**, dùng để xếp thứ tự làm, không dùng để cam kết hiệu quả.

| Nhóm chức năng | Module | D | V | F | Kết luận |
|---|---|---|---|---|---|
| Đăng nhập + sinh trắc học + tự khoá phiên | `M-S1` | 5 | 5 | 5 | **Must** — cửa vào duy nhất, hạ tầng tài khoản sẵn |
| Hồ sơ KH: tra cứu + 8 tab (phần lớn chỉ xem) | `M-S3` | 5 | 4 | 4 | **Must, có điều kiện** — D cao nhưng dễ quá tải; giữ action ở nơi thật cần |
| Lịch hẹn hôm nay + đặt lịch (lưới giờ) | `M-S4` | 5 | 5 | 3 | **Must** — F thấp nhất: phụ thuộc API slot trống real-time |
| CSKH worklist + ghi kết quả + đánh dấu | `M-S5` | 5 | 5 | 4 | **Must** — ROI cao nhất vì việc vốn ở ngoài văn phòng |
| Khám bệnh: form tối giản + lưu nháp + ảnh + voice | `M-S6` | 5 | 5 | 3 | **Must, phạm vi hẹp** — chỉ 5 trường BA nêu; cần phương án dự phòng gõ tay |
| Kê đơn trong ngày | `M-S6` | 5 | 5 | 4 | **Must** — dùng danh mục trung tâm |
| Tra cứu bệnh án + xem chi tiết + tải PDF | `M-S8` | 4 | 4 | 4 | **Must** — thu gọn 1 ô tìm + filter nhanh |
| Dashboard 4–6 thẻ | `M-S2` | 4 | 4 | 4 | **Must** — nhưng nội dung thẻ phụ thuộc phân quyền (`Q-05`, `Q-21`) |
| Thông báo/push (staff) | `M-S2` | 5 | 5 | 4 | **Must** — không có push thì mất nhóm job "biết ngay khi có việc gấp" |
| Patient: đăng ký/đăng nhập + đặt lịch + xem đơn thuốc | `M-P1`, `M-P3`, `M-P6` | 5 | 5 | 4 | **Must** — 3 job cốt lõi của self-service |
| Patient: lịch hẹn của tôi + thông báo | `M-P4`, `M-P10` | 5 | 4 | 4 | **Must** |
| Patient: liệu trình/gói + thanh toán (chỉ xem) | `M-P7`, `M-P8` | 4 | 4 | 4 | **Should** — giảm cuộc gọi hỏi công nợ |
| Patient: tóm tắt bệnh án + tải | `M-P9` | 3 | 4 | 3 | **Should / Phase 2** — ràng buộc pháp lý, log, xem §5 |
| Thu tiền nhanh | `M-S7` | 4 | 4 | 2 | **Không làm ở MVP** — Phase 2, đồng bộ tài chính phức tạp |
| Hoa hồng cá nhân | `M-S2` | 3 | 2 | 4 | **Không làm ở MVP** — Phase 2 |
| Push cảnh báo kho (dược sỹ) | `M-S2` | 3 | 3 | 5 | **Could** — chỉ notification, không màn thao tác |

**Kết luận phạm vi MVP (theo BA §11 + phân tích trên):** Staff App = đăng nhập, dashboard, hồ sơ KH, tiếp đón, CSKH, phòng khám, tra cứu bệnh án. Patient App = đăng ký/đăng nhập, đặt lịch, xem lịch hẹn/hồ sơ khám/đơn thuốc, thông báo nhắc lịch.

---

## 5. Điểm nhập nhằng trong BA — cần khách chốt, **không tự diễn giải**

| # | Nội dung | Hai cách đọc | Ảnh hưởng |
|---|---|---|---|
| A1 | **Thu tiền nhanh** | Bảng phạm vi: "Một phần" (thu nhanh). Lộ trình: "Giai đoạn 2" | Dựng hay không dựng màn thu tiền ở MVP (`Q-14`) |
| A2 | **Patient tải bệnh án** | §7: "Có — xem/tải tóm tắt" (FR-34). Lộ trình Giai đoạn 2: "tải bệnh án điện tử" | Có thể hiểu: MVP = tóm tắt (PDF), Giai đoạn 2 = bản đầy đủ (`Q-13`) |
| A3 | **KTV "ghi nhận buổi điều trị"** | §5 vai trò: "xem và ghi nhận". Bảng phạm vi: "thêm/sửa/xoá ở Desktop" | Có màn ghi nhận buổi hay chỉ xem (`Q-08`) |
| A4 | **Nhập bệnh án thuộc module nào** | `M-S6` "Thực hiện khám bệnh" vs `M-S8` "Lập bệnh án FR-01→06" | Tránh dựng 2 màn cùng chức năng (`Q-07`) |
| A5 | **Dashboard "doanh thu tạm tính"** | §6.2 ghi "theo phân quyền". Chưa nói vai trò nào có quyền | Thẻ doanh thu hiển thị cho ai (`Q-05`) |

---

## 6. Kiểm tra nhất quán phạm vi

- [x] Không có chức năng nào trong danh sách **Không** được đưa lên mobile.
- [x] Không có nghiệp vụ nội bộ nào lọt sang Patient App.
- [x] Mọi mức "Một phần" đều ghi rõ **phần nào được xem, phần nào ở Desktop**.
- [x] Phase 2 tách khỏi MVP, không trộn vào phạm vi dựng màn.
- [x] 5 điểm nhập nhằng được ghi thành câu hỏi, không tự chọn.
