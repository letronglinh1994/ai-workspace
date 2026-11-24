# 01.2 User & Stakeholder Analysis

> **Cách đọc:** cột/nội dung có nhãn `[BA]` là dữ kiện từ tài liệu BA. Phần `[UX]` là **nhận định thiết kế suy ra từ mô tả vai trò**, không phải kết quả phỏng vấn. Tài liệu **không có** dữ liệu phỏng vấn/khảo sát người dùng.

---

## 1. Bảng tổng hợp vai trò

| Vai trò | App | Module liên quan | Tần suất dùng `Giả định:` | Thiết bị chính `Giả định:` | Mức ưu tiên thiết kế |
|---|---|---|---|---|---|
| Bác sỹ | Staff | `M-S1`, `M-S2`, `M-S3`, `M-S6`, `M-S8` | Rất cao, nhiều lần/ngày, ngắt quãng | Điện thoại (cầm tay) + tablet | **P0** — chức năng lõi |
| Lễ tân | Staff | `M-S1`, `M-S2`, `M-S3`, `M-S4`, `M-S7` (xem) | Rất cao, liên tục trong giờ | Điện thoại + tablet tại quầy | **P0** |
| CSKH | Staff | `M-S1`, `M-S2`, `M-S3`, `M-S5` | Cao, theo worklist ngày | Điện thoại | **P0** — ROI cao nhất |
| KTV / điều dưỡng | Staff | `M-S1`, `M-S3`, `M-S6` (xem buổi điều trị) | Trung bình–cao, theo ca | Điện thoại/tablet, tay có thể đang bận | P1 |
| Quản lý | Staff | `M-S1`, `M-S2`, `M-S3` | Thấp–trung bình, theo dõi rải rác | Điện thoại | P1 |
| Dược sỹ phụ trách kho | Staff | `M-S2` (chỉ push cảnh báo) | Rất thấp — chỉ khi có cảnh báo | Điện thoại | P2 — không có màn hình tác nghiệp |
| Khách hàng / bệnh nhân | Patient | `M-P1`…`M-P10` | Thấp, theo nhu cầu (đặt lịch, xem kết quả) | Điện thoại cá nhân | **P0** (riêng app) |
| Người nhà / người đại diện | — | — | — | — | **Chưa có trong BA** → `Q-20` |

**Phân quyền:** theo **vai trò + chi nhánh**, kế thừa hệ thống trung tâm, mobile **không** tạo cơ chế phân quyền riêng (`BR-02`). Vì vậy cùng một app, hai nhân viên cùng vai trò ở hai chi nhánh có thể thấy tập dữ liệu khác nhau.

---

## 2. Phân tích chi tiết từng vai trò

### 2.1 Bác sỹ — Staff App

| Mục | Nội dung |
|---|---|
| **Vai trò** `[BA]` | Xem danh sách chờ khám; khám & nhập kết quả; kê đơn; tra cứu bệnh án; xem tiền sử |
| **Mục tiêu** `[BA]` | Hoàn tất ghi nhận khám và kê đơn **trước khi bệnh nhân rời phòng**, không phải nhập lại ở Desktop |
| **Nhu cầu** `[UX]` | 1) Thấy ngay bệnh nhân kế tiếp theo đúng thứ tự chờ của mình; 2) Thấy tiền sử/dị ứng **trước khi** chỉ định; 3) Nhập nhanh, ít gõ; 4) Biết chắc dữ liệu đã lưu khi mất mạng |
| **Nhiệm vụ chính** `[BA]` §6.2 | Danh sách chờ → mở hồ sơ → nhập bệnh sử/khám lâm sàng/chẩn đoán (ICD-10)/hướng xử trí/lời dặn → chỉ định dịch vụ/cận lâm sàng → kê đơn → chuyển "Chờ ký" |
| **Bối cảnh mobile** `[UX]` | Đứng trong phòng khám/giường bệnh, một tay cầm máy, tay kia thao tác trên người bệnh; phiên bị ngắt bởi bệnh nhân/bệnh nhân khác; ánh sáng và wifi không ổn định |
| **Khó khăn** `[UX]` | Form bệnh án Desktop nhiều trường → không nhập nổi trên điện thoại; gõ nhiều rất chậm; sợ **sửa nhầm bệnh án đã ký**; không rõ bản nháp đã đồng bộ chưa; danh mục thuốc dài, tìm kém |
| **Chức năng liên quan** | `M-S2` (lịch/việc cần làm), `M-S3` (hồ sơ + tiền sử + khám bệnh + đơn thuốc), `M-S6` (khám, kê đơn, chỉ định, ảnh), `M-S8` (tra cứu & nhập bệnh án, tải PDF) |
| **Thông tin còn thiếu** | Trường nào **bắt buộc** trong quy trình khám (`Q-06`); bác sỹ có thấy lịch hẹn của bác sỹ khác không (`Q-05`); điều kiện chuyển "Chờ ký" (`Q-07`); voice-to-text có bắt buộc không (`Q-15`) |

### 2.2 Lễ tân — Staff App

| Mục | Nội dung |
|---|---|
| **Vai trò** `[BA]` | Tra cứu/tạo khách hàng; xem lịch hẹn trong ngày; đặt lịch cho khách; (Giai đoạn 2: thu tiền nhanh) |
| **Mục tiêu** `[BA]` | Đặt/đổi/huỷ lịch ngay khi khách đứng trước mặt hoặc gọi tới, **không cần về quầy** |
| **Nhu cầu** `[UX]` | 1) Tìm khách bằng **số điện thoại** (khách đọc số qua điện thoại); 2) Thấy khung giờ trống/kín và trùng bác sỹ **trước khi** chọn; 3) Tạo khách mới rất nhanh; 4) Biết lịch vừa tạo đang ở trạng thái gì |
| **Nhiệm vụ chính** `[BA]` | Tra khách → xem lịch hôm nay → chọn ngày + khung giờ (lưới) → xác nhận → gửi xác nhận qua Patient App/SMS; xem/sửa/huỷ lịch trong ngày; tạo khách mới |
| **Bối cảnh mobile** `[UX]` | Quầy đông, khách xếp hàng, điện thoại reo liên tục; thao tác nhanh, một tay; đôi khi đứng ở khu chờ |
| **Khó khăn** `[UX]` | Sợ **đặt trùng** với người đang thao tác trên Desktop; ô giờ nhỏ dễ chạm sai; không thấy ngay khung kín; phải nhớ nhiều lịch trong đầu; khách đọc SĐT nhanh, gõ sai số là mở nhầm hồ sơ |
| **Chức năng liên quan** | `M-S3` (tra cứu/tạo/hồ sơ), `M-S4` (lịch hôm nay, đặt lịch, sửa/huỷ), `M-S7` (xem trạng thái thanh toán) |
| **Thông tin còn thiếu** | Quy trình duyệt lịch: ai duyệt, bao lâu, khách nhận gì khi bị từ chối (`Q-04`); trường bắt buộc khi tạo khách (`Q-09`); xử lý trùng SĐT (`Q-10`); khung huỷ lịch của khách (`Q-11`) |

### 2.3 CSKH — Staff App

| Mục | Nội dung |
|---|---|
| **Vai trò** `[BA]` | Worklist nhắc lịch, khách không đến, chăm sóc sau điều trị, sinh nhật, khiếu nại; gọi/nhắn; ghi nhận kết quả |
| **Mục tiêu** `[BA]` | Xử lý hết worklist trong ngày ở bất kỳ đâu, không phải quay về văn phòng |
| **Nhu cầu** `[UX]` | 1) Mở app là thấy việc hôm nay; 2) Gọi/nhắn **từ đúng dòng** công việc; 3) Ghi kết quả **ngay sau khi gọi** (không mất ngữ cảnh); 4) Đánh dấu hoàn thành trong ≤ 2 chạm |
| **Nhiệm vụ chính** `[BA]` §6.2 | Worklist → gọi/nhắn Zalo/SMS → ghi kết quả → đánh dấu "đã chăm sóc"; xử lý khiếu nại (xem + cập nhật trạng thái) |
| **Bối cảnh mobile** `[UX]` | Phần lớn việc xảy ra **ngoài giờ/ngoài văn phòng**; đang di chuyển; chuyển app sang Zalo/điện thoại rồi quay lại → ngữ cảnh dễ mất |
| **Khó khăn** `[UX]` | Worklist trên Desktop nên phải chép ra giấy; gọi xong quên ghi; công việc dồn; khách không đến chỉ biết khi đã muộn; soạn nội dung nhắc lặp lại nhiều lần |
| **Chức năng liên quan** | `M-S2` (push + việc cần làm), `M-S3` (hồ sơ, tab CSKH), `M-S5` (worklist, ghi kết quả, khiếu nại) |
| **Thông tin còn thiếu** | Mẫu nội dung nhắc (SMS/Zalo) có sẵn trong hệ thống không (`Q-16`); trạng thái công việc CSKH gồm những gì (`Q-17`); quyền xử lý khiếu nại tới đâu (`Q-18`) |

### 2.4 KTV / điều dưỡng — Staff App

| Mục | Nội dung |
|---|---|
| **Vai trò** `[BA]` | Xem và **ghi nhận** buổi điều trị (theo `brief` §5); trong bảng phạm vi chỉ **xem** tiến trình gói, thêm/sửa/xoá ở Desktop |
| **Mục tiêu** `[UX]` | Biết hôm nay phục vụ ai, buổi nào, gói còn bao nhiêu buổi — không phải về máy trạm |
| **Nhu cầu** `[UX]` | 1) Danh sách khách/buổi của mình; 2) Tiến trình gói trong ≤ 3 chạm; 3) Thao tác được khi tay đang bận/đeo găng |
| **Nhiệm vụ chính** `[BA]`+`[UX]` | Xem danh sách/ buổi điều trị; tra khách; xem tab Dịch vụ & điều trị (tổng buổi, đã dùng/còn lại, hạn gói) |
| **Bối cảnh mobile** `[UX]` | Trong phòng điều trị, tay bận, thiết bị đặt trên bàn hoặc cầm một tay |
| **Khó khăn** `[UX]` | Chạy về máy trạm để xem tiến trình; đếm buổi bằng trí nhớ dễ sai; màn hình nhiều bước là bỏ |
| **Chức năng liên quan** | `M-S3` (tab Dịch vụ & điều trị, Khám bệnh), `M-S6` (danh sách/buổi điều trị) |
| **Thông tin còn thiếu** | **Mâu thuẫn phạm vi**: BA §5 nói "ghi nhận buổi điều trị" nhưng bảng phạm vi ghi "thêm/sửa/xoá ở Desktop" (`Q-08`) → **chặn** việc dựng màn ghi nhận |

### 2.5 Quản lý — Staff App

| Mục | Nội dung |
|---|---|
| **Vai trò** `[BA]` | Dashboard rút gọn; hoa hồng cá nhân (Giai đoạn 2) |
| **Mục tiêu** `[BA]` | Nắm tình hình trong ngày khi không ngồi máy |
| **Nhu cầu** `[UX]` | 1) Trả lời "hôm nay thế nào" trong vài chục giây; 2) Biết số nào là **tạm tính**; 3) Bấm từ số liệu sang danh sách chi tiết; 4) Không thấy dữ liệu ngoài quyền |
| **Nhiệm vụ chính** `[BA]` §6.2 | Mở Dashboard → quét 4–6 thẻ (lịch hẹn hôm nay đã đến/chưa đến/huỷ, doanh thu tạm tính theo phân quyền, khách mới ngày/tuần, khiếu nại chưa xử lý, việc cần làm nhanh) → pull-to-refresh → bấm thẻ sang chi tiết |
| **Bối cảnh mobile** `[UX]` | Ngồi họp/đi công tác, mở nhanh vài chục giây; không có nhu cầu nhập liệu |
| **Khó khăn** `[UX]` | Dashboard Desktop nhiều bảng/cột; số liệu chậm nên phải gọi điện hỏi lễ tân; không phân biệt "tạm tính" và "đã chốt" |
| **Chức năng liên quan** | `M-S2` (Dashboard), `M-S3`, `M-S4` (drill-down danh sách) |
| **Thông tin còn thiếu** | Quản lý có được xem **doanh thu** trên mobile không (`Q-05`); tập thẻ Dashboard theo vai trò (`Q-21`); có cần xem chi nhánh khác không (`Q-19`) |

### 2.6 Dược sỹ phụ trách kho — Staff App (chỉ push)

| Mục | Nội dung |
|---|---|
| **Vai trò** `[BA]` | **Chỉ nhận push** cảnh báo hết hàng/hết hạn sử dụng; không thao tác kho trên mobile |
| **Mục tiêu** `[UX]` | Biết ngay khi có vật tư hết/sắp hết/hết hạn để xử lý **trên Desktop** |
| **Nhiệm vụ chính** `[BA]` | Đọc notification → nếu cần, mở app xem trạng thái → sang Desktop xử lý |
| **Bối cảnh mobile** `[UX]` | Không chủ động mở app; notification là điểm chạm duy nhất |
| **Khó khăn** `[UX]` | Nếu notification không đủ ngữ cảnh (tên vật tư, mức độ, số lượng) thì phải mở Desktop mới hiểu |
| **Chức năng liên quan** | `M-S2` (push + trạng thái "chỉ xem, xử lý trên Desktop") |
| **Thông tin còn thiếu** | Có cần màn danh sách cảnh báo trong app hay chỉ notification (`Q-22`) |

### 2.7 Khách hàng / bệnh nhân — Patient App

| Mục | Nội dung |
|---|---|
| **Vai trò** `[BA]` | Đặt lịch, xem hồ sơ của mình, nhận thông báo, gửi khiếu nại/đánh giá |
| **Mục tiêu** `[BA]` | Tự phục vụ trên dữ liệu của chính mình, không phải gọi phòng khám |
| **Nhu cầu** `[UX]` | 1) Đặt lịch nhanh, biết rõ lịch đã được xác nhận chưa; 2) Xem đơn thuốc/lịch sử khám dễ hiểu (không phải thuật ngữ nội bộ); 3) Biết còn bao nhiêu buổi trong gói; 4) Biết mình còn nợ bao nhiêu |
| **Nhiệm vụ chính** `[BA]` §7 | Đăng ký (SĐT + OTP) → đặt lịch (chi nhánh → chuyên khoa/dịch vụ → bác sỹ tuỳ chọn → khung giờ) → theo dõi trạng thái → đi khám → xem kết quả/đơn thuốc/thanh toán |
| **Bối cảnh mobile** `[UX]` | Dùng ngoài phòng khám, một tay, có thể đang bận; không kiên nhẫn với form dài; thiết bị cá nhân, có thể dùng chung với người nhà |
| **Khó khăn** `[UX]` | Không hiểu trạng thái "Chờ xác nhận" nghĩa là gì; không biết khi nào được huỷ/đổi; lo ngại lộ dữ liệu y tế; thuật ngữ chuyên môn trong đơn thuốc/bệnh án |
| **Chức năng liên quan** | `M-P1`…`M-P10` |
| **Thông tin còn thiếu** | Cơ chế xác thực thêm khi liên kết hồ sơ theo SĐT (`Q-12`); khung giờ cho phép đổi/huỷ (`Q-11`); trường nào của bệnh án được hiển thị (`Q-13`); có hỗ trợ người nhà/người đại diện (`Q-20`) |

---

## 3. Proto-persona (giả định UX — **không** phải người dùng đã phỏng vấn)

> Ba persona dưới đây được **dựng từ mô tả vai trò trong BA** để đội thiết kế có điểm neo khi ra quyết định. **Không có** dữ liệu phỏng vấn, không có tên/độ tuổi/thu nhập thật. Không dùng các persona này như bằng chứng nghiên cứu.

| # | Proto-persona | Vai trò gốc | Bối cảnh giả định | Job cốt lõi | Điều phải đúng để persona này dùng app |
|---|---|---|---|---|---|
| PP-1 | **"Bác sỹ đang khám"** | Bác sỹ | Đứng trong phòng khám, 8–15 bệnh nhân/ngày (giả định), máy cầm tay | Ghi kết quả + kê đơn ngay tại phòng | Form ≤ 5 trường bắt buộc, lưu nháp tự động, trạng thái bệnh án luôn hiện |
| PP-2 | **"Lễ tân quầy đông"** | Lễ tân | Quầy 2–4 người chờ, điện thoại reo, đặt lịch qua điện thoại | Đặt lịch không trùng trong ≤ 60 giây | Tìm theo SĐT, lưới giờ thấy ngay giờ kín/trùng, xác nhận 1 bước |
| PP-3 | **"CSKH ngoài giờ"** | CSKH | 18h–20h, ở nhà, xử lý 15–25 việc tồn (giả định) | Xử lý trọn worklist trong app | Worklist mở ngay, gọi/nhắn từ dòng, ghi kết quả không mất ngữ cảnh |
| PP-4 | **"Khách đặt lịch lần đầu"** | Khách hàng | Ngoài phòng khám, dùng 4G, chưa có tài khoản | Đặt được lịch mà không gọi | Đăng ký OTP ngắn, 3–4 bước chọn lịch, trạng thái "Chờ xác nhận" giải thích rõ |
| PP-5 | **"Bệnh nhân tái khám"** | Bệnh nhân | Đã có hồ sơ, cần xem đơn thuốc & còn bao nhiêu buổi | Tra cứu dữ liệu của mình | Đăng nhập nhanh (sinh trắc học), thông tin dễ hiểu, không lộ ghi chú nội bộ |

---

## 4. Stakeholder **không** dùng app nhưng ảnh hưởng yêu cầu

| # | Stakeholder | Quan hệ với sản phẩm | Ảnh hưởng tới thiết kế | Chưa rõ |
|---|---|---|---|---|
| SH-1 | Ban giám đốc/chủ phòng khám | Người duyệt đầu tư & phạm vi | Ưu tiên ROI: giảm tải lễ tân, không lệch dữ liệu | Người phê duyệt cuối chưa xác định trong BA (`Q-24`) |
| SH-2 | Kế toán | Dùng Desktop; nhận dữ liệu thu từ mobile | Nếu có thu tiền nhanh, chứng từ/biên nhận phải khớp sổ | Định dạng biên nhận điện tử (`Q-14`) |
| SH-3 | Dược sỹ / kho | Dùng Desktop; nhận cảnh báo | Nội dung push phải đủ để quyết định | `Q-22` |
| SH-4 | Quản trị hệ thống (QTHT) | Cấp/thu hồi tài khoản, thu hồi phiên từ xa | Cần đường xử lý khi mất thiết bị | Ai được thu hồi, có log không (`Q-02`) |
| SH-5 | Đơn vị cung cấp chữ ký số | Quyết định khả thi "ký từ xa" | Ảnh hưởng điểm kết thúc hành trình bệnh án | Đã có Remote Signing chưa (`Q-07`) |
| SH-6 | Nhà cung cấp SMS/Zalo OA/cổng thanh toán | Kênh gửi xác nhận/nhắc, thanh toán Giai đoạn 2 | Quyết định nội dung & trạng thái gửi | Có hợp đồng/kênh nào sẵn (`Q-16`) |
| SH-7 | Đội phát triển/tích hợp API | Cung cấp API slot trống, trạng thái, đồng bộ | Quyết định màn nào "chỉ xem" | API nào đã có (`Q-03`) |

---

## 5. Điều tài liệu này **không** biết về người dùng

1. Không có số liệu về số nhân viên/vai trò thực tế tại mỗi phòng khám, số bệnh nhân/ngày.
2. Không có hành vi thật: người dùng có thực sự dùng điện thoại khi khám không, hay vẫn thích giấy.
3. Không có khảo sát mức độ hài lòng, không có tỉ lệ bỏ ngang hiện tại của quy trình Desktop.
4. Không có phân khúc khách hàng (khách lẻ/khách gói/VIP) — BA chỉ nêu "phân loại KH" là trường không được bệnh nhân tự sửa.
5. Không có thông tin về người nhà/người đại diện đặt lịch hộ (`Q-20`).
