# GSV Mobile App — Mô tả dự án

> Tóm tắt lại từ tài liệu BA gốc: **BA_Mobile_PhanMemPhongKham.docx** — *Tài liệu Phân tích nghiệp vụ (BA), Phạm vi chức năng ứng dụng Mobile*, Công ty CP Công nghệ GSV (08–09/2026).
> Tài liệu BA rà soát 3 tài liệu nền của bản Desktop: URD Phần mềm Phòng khám · URD/SRD Bệnh án điện tử · URD/SRD Đồng bộ Hoá đơn điện tử.

## 1. Thông tin dự án

| Mục | Nội dung |
|---|---|
| Tên dự án | **GSV Mobile App** |
| Tên đầy đủ | Xây dựng Phần mềm Phòng khám — Phiên bản Mobile |
| Chủ đầu tư / đơn vị | Công ty Cổ phần Công nghệ GSV |
| Loại sản phẩm | 2 ứng dụng mobile dùng chung 1 backend với bản Desktop hiện có |
| Nền tảng | iOS + Android (điện thoại & máy tính bảng) |
| Trạng thái | BA đã chốt phạm vi chức năng; **chưa có thiết kế UI** |
| Design System | `my-design-system` (DS mặc định của workspace) — chưa có DS riêng cho dự án |

## 2. Tổng quan

Dự án mở rộng phần mềm phòng khám đang chạy trên Desktop/Web ra thiết bị di động, **không xây hệ thống mới**. Mobile chỉ là một kênh truy cập bổ sung: dùng chung API và CSDL trung tâm, dữ liệu tạo/sửa trên mobile đồng bộ tức thời sang Desktop và ngược lại.

Hai ứng dụng độc lập, hai nhóm người dùng khác nhau:

| Ứng dụng | Dành cho | Mục đích |
|---|---|---|
| **App Nội bộ (Staff App)** | Bác sỹ, lễ tân, KTV/điều dưỡng, CSKH, quản lý | Tác nghiệp di động, thay thế một phần thao tác PC khi nhân viên không ở vị trí cố định |
| **App Khách hàng (Patient App)** | Khách hàng/bệnh nhân | Tự phục vụ: đặt lịch, xem hồ sơ – lịch sử khám – điều trị – thanh toán của chính mình, nhận chăm sóc từ phòng khám |

## 3. Mục tiêu

1. **Giải phóng nhân viên khỏi chỗ ngồi cố định** — bác sỹ khám và kê đơn tại phòng/giường bệnh; lễ tân đặt lịch khi đang ngoài quầy; CSKH gọi/nhắn ngoài văn phòng.
2. **Giảm tải cho lễ tân/CSKH** — khách tự đặt lịch, tự tra cứu đơn thuốc, liệu trình, công nợ.
3. **Không lệch dữ liệu** — một nguồn dữ liệu duy nhất, không có luồng nghiệp vụ riêng cho mobile.
4. **Kiểm soát rủi ro** — nghiệp vụ tài chính, tồn kho, chữ ký số vẫn thực hiện trên Desktop.

## 4. Nguyên tắc chọn chức năng đưa vào mobile

Một chức năng được đưa vào mobile khi thoả các tiêu chí (theo BA §1.3):

- **Tính di động:** người dùng thường xuyên di chuyển.
- **Tần suất & tức thời:** cần xem/thao tác ngay, nhiều lần trong ngày.
- **Độ phức tạp thấp:** ít trường nhập liệu, ít cột số liệu, không thao tác hàng loạt → mobile; ngược lại → Desktop.
- **Rủi ro & pháp lý:** ảnh hưởng tài chính/tồn kho hoặc cần chứng từ, chữ ký số thiết bị chuyên dụng → Desktop hoặc chỉ một phần.
- **Khả thi kỹ thuật:** ví dụ ký số bằng USB Token không làm được trên điện thoại.
- Chức năng chỉ để xem/tra cứu nhanh, ít rủi ro khi thao tác nhầm → đưa vào mobile ở mức **"chỉ xem"**.

Ba mức quyết định dùng xuyên suốt tài liệu: **Có** (đưa đầy đủ) · **Một phần** (thường là chỉ xem) · **Không** (giữ ở Desktop).

## 5. Người dùng & vai trò

| Vai trò | Ứng dụng | Công việc chính trên mobile |
|---|---|---|
| Bác sỹ | Staff | Xem danh sách chờ khám, khám & nhập kết quả, kê đơn, tra cứu bệnh án, xem tiền sử |
| Lễ tân | Staff | Tra cứu/tạo khách hàng, xem lịch hẹn trong ngày, đặt lịch, thu tiền nhanh |
| KTV / điều dưỡng | Staff | Xem và ghi nhận buổi điều trị |
| Nhân viên CSKH | Staff | Worklist nhắc lịch, khách không đến, chăm sóc sau điều trị, sinh nhật, khiếu nại |
| Quản lý | Staff | Dashboard rút gọn, hoa hồng cá nhân |
| Dược sỹ phụ trách kho | Staff | **Chỉ nhận push** cảnh báo hết hàng/hết hạn (không thao tác kho) |
| Khách hàng / bệnh nhân | Patient | Đặt lịch, xem hồ sơ của mình, nhận thông báo, gửi khiếu nại |

Phân quyền theo vai trò và chi nhánh, **kế thừa cơ chế của hệ thống trung tâm**.

## 6. Phạm vi chức năng — App Nội bộ (Staff App)

### 6.1 Bảng quyết định theo phân hệ

| Phân hệ | Chức năng | Mobile | Ghi chú |
|---|---|---|---|
| **Hồ sơ khách hàng** | Thông tin khách hàng · Hồ sơ khách hàng · Lịch hẹn · Tiền sử (dị ứng, bệnh nền) · Dịch vụ & điều trị · Khám bệnh (xem) · Đơn thuốc (xem + kê) · CSKH · Khiếu nại | **Có** | Nền tảng dùng xuyên suốt các nghiệp vụ |
| | Dịch vụ của KH | **Một phần** | Xem tiến trình gói; thêm/sửa/xoá ở Desktop (công nợ, hợp đồng) |
| | Lịch sử thanh toán của KH | **Một phần** | Chỉ xem để tư vấn công nợ; lập/huỷ phiếu thu ở quầy |
| **Quản lý tiếp đón** | Danh sách khách hàng · Tạo mới khách hàng · Xem lịch hẹn trong ngày · Đặt lịch hẹn cho khách | **Có** | Tiếp đón khi quầy đông hoặc ngoài quầy |
| **CSKH** | Nhắc lịch hẹn · Khách hẹn không đến · Chăm sóc sau điều trị · Sinh nhật khách hàng · Xử lý khiếu nại | **Có** | Công việc hằng ngày, thường làm ngoài giờ/ngoài văn phòng |
| **Phòng khám (bác sỹ)** | Danh sách khám bệnh · Thực hiện khám bệnh · Đơn thuốc đã kê trong ngày | **Có** | Chức năng lõi của bác sỹ |
| **Thanh toán** | Danh sách thanh toán | **Một phần** | Chỉ xem trạng thái |
| | Thực hiện thanh toán / viết phiếu thu | **Một phần** | Chỉ **thu nhanh** (tiền mặt / chuyển khoản / QR) tại điểm không có quầy; nghiệp vụ đầy đủ (in hoá đơn, đối soát) ở Desktop |
| **Kho thuốc** | Danh sách vật tư · Thêm mới vật tư · Bán hàng · Nhập hàng · Quản lý phiếu xuất · Phiếu dự trù · Chốt kho | **Không** | Cần màn hình lớn, quét mã vạch, đối chiếu nhiều cột; sai sót ảnh hưởng tồn kho |
| | Cảnh báo hết hàng / hết hạn sử dụng | **Có** | Chỉ **push notification** cho dược sỹ phụ trách, không thao tác |
| **Kế toán** | Lịch sử thu/chi · Viết phiếu chi | **Không** | Chứng từ cần duyệt/ký |
| | Viết phiếu thu | **Một phần** | Trùng chức năng thu nhanh (thu tại chỗ); phiếu thu đầy đủ ở Desktop |
| **Báo cáo thống kê** | Dashboard tổng quan | **Có** | Bản rút gọn: biểu đồ/số liệu tổng hợp cho quản lý |
| | Hoa hồng cá nhân | **Một phần** | Nhân viên xem hoa hồng của chính mình |
| | Thống kê KH · Doanh thu/doanh số · Báo cáo kế toán · Báo cáo kho · Báo cáo dịch vụ & điều trị · Báo cáo CSKH · Hoa hồng tổng hợp | **Không** | Nhiều cột, nhiều điều kiện lọc, xuất Excel, dữ liệu nhạy cảm |
| **Quản trị & Đăng nhập** | Đăng nhập tài khoản · Quên/đổi mật khẩu · Đăng xuất · **Đăng nhập sinh trắc học** | **Có** | Sinh trắc học là bổ sung đặc thù mobile |
| | Quản lý tài khoản NV · Phân quyền/nhóm quyền · Quản lý danh mục | **Không** | Cấu hình hệ thống, rủi ro cao |
| **Bệnh án điện tử** | Tra cứu / xem bệnh án (FR-30, FR-31) | **Có** | Bác sỹ tra cứu mọi lúc |
| | Lập bệnh án, nhập biểu mẫu khám (FR-01 → FR-06) | **Một phần** | Nhập nhanh tại phòng khám; trường phức tạp/đính kèm cận lâm sàng hoàn thiện ở Desktop trước khi ký |
| | In / kết xuất PDF | **Một phần** | Xem & tải PDF; in trực tiếp qua máy in tại cơ sở |
| | Ký số từ xa qua OTP | **Một phần** | Chỉ khi đơn vị CKS triển khai Remote Signing (đề xuất Giai đoạn 2) |
| | Ký số USB Token/HSM (FR-10) | **Không** | Không khả thi trên thiết bị di động |
| | Audit log / lịch sử phiên bản · Quản trị mẫu bệnh án, ICD-10 · Liên thông BHYT, đơn thuốc quốc gia, HSSK | **Không** | Bảo mật dữ liệu pháp lý / cấu hình hệ thống / tác vụ nền |
| **Đồng bộ Hoá đơn điện tử** | Cài đặt phương thức · Đồng bộ theo phiếu thu · Đồng bộ theo buổi điều trị · Kết quả đồng bộ · Lập & quản lý phiếu chi | **Không** | Đối soát hàng loạt cuối ngày/tuần, rà soát kỹ trước khi lên cơ quan thuế |

### 6.2 Điều chỉnh đặc thù mobile (phần cần thiết kế lại)

| Màn hình | Khác bản Desktop |
|---|---|
| **Đăng nhập** | Đăng nhập nhanh bằng Face ID/vân tay sau lần đầu; tự khoá phiên sau X phút không hoạt động (cấu hình được); ghi nhật ký đăng nhập theo thiết bị |
| **Dashboard** | Không bảng nhiều cột. 4–6 thẻ số liệu + 1–2 biểu đồ đơn giản, pull-to-refresh, bấm thẻ để sang màn chi tiết. Nội dung: lịch hẹn hôm nay (đã đến/chưa đến/huỷ), doanh thu tạm tính (theo phân quyền), khách mới trong ngày/tuần, khiếu nại chưa xử lý, việc cần làm nhanh (lịch sắp tới, nhắc CSKH, sinh nhật) |
| **Hồ sơ khách hàng** | Gộp 8 nhóm thông tin (thông tin, lịch hẹn, dịch vụ, khám bệnh, đơn thuốc, thanh toán, tiền sử, CSKH) thành **tab bar cuộn ngang trong 1 màn hình** thay vì nhiều bảng; gọi/nhắn trực tiếp từ hồ sơ qua số điện thoại; xem offline dữ liệu đã tải gần nhất (chỉ xem) |
| **Đặt lịch hẹn (lễ tân)** | Chọn khung giờ dạng **lưới (grid)** tối ưu chạm; đồng bộ real-time với Desktop để tránh trùng lịch; cảnh báo khung giờ kín/trùng bác sỹ; gửi xác nhận qua Patient App hoặc SMS; xem/sửa/huỷ lịch trong ngày |
| **CSKH** | **Worklist** công việc trong ngày, đánh dấu "đã chăm sóc" ngay trên danh sách; gọi/nhắn Zalo/SMS từ danh sách và ghi nhận kết quả cuộc gọi ngay sau khi gọi; push khi có sinh nhật, khách không đến, khiếu nại mới |
| **Khám bệnh** | Danh sách chờ theo bác sỹ đăng nhập, sắp theo thứ tự chờ; form tối giản ưu tiên trường bắt buộc (bệnh sử, khám lâm sàng, chẩn đoán, hướng xử trí, lời dặn); **voice-to-text** cho ghi chú; **chụp ảnh cận lâm sàng bằng camera** và đính kèm hồ sơ; chỉ định dịch vụ/cận lâm sàng; kê đơn ngay; **lưu nháp** khi chưa xong |
| **Thu tiền nhanh** | Chỉ thu nhanh tiền mặt/CK/QR; **biên nhận điện tử** (không in giấy trên mobile); đồng bộ tức thời về hệ thống trung tâm để đối soát cuối ngày; không hỗ trợ chiết khấu phức tạp/công nợ nhiều khoản |
| **Bệnh án điện tử** | Tra cứu theo mã BN / họ tên / SĐT / ngày khám / chẩn đoán (FR-30); xem chi tiết theo bố cục mẫu kèm trạng thái ký (FR-31); nhập/sửa khi **chưa ký** (FR-01→06) gồm chọn chẩn đoán ICD-10; cảnh báo thiếu trường bắt buộc trước khi chuyển **"chờ ký"**; tải PDF đã ký (FR-33, chỉ xem — không kết xuất XML trên mobile); **không cho sửa sau khi ký** (FR-12); ký số cuối cùng làm trên Desktop có USB Token/HSM |

## 7. Phạm vi chức năng — App Khách hàng (Patient App)

Thiết kế lại từ góc nhìn **self-service**, giới hạn trong dữ liệu của chính khách hàng đăng nhập.

| Chức năng | Mobile | Ghi chú |
|---|---|---|
| Đăng ký tài khoản (SĐT + OTP) | **Có (mới)** | Chức năng mới — bản gốc chỉ có tài khoản nhân viên. SĐT trùng hồ sơ đã có → tự liên kết, có xác thực thêm để tránh liên kết nhầm |
| Đăng nhập / quên mật khẩu / đăng xuất | **Có** | Kế thừa, áp cho tài khoản khách; hỗ trợ sinh trắc học lần sau |
| Xem & cập nhật hồ sơ cá nhân | **Một phần** | Xem: họ tên, ngày sinh, giới tính, mã KH, phân loại KH. Tự sửa: SĐT (OTP), email, địa chỉ. Không sửa trường nghiệp vụ (nguồn khách, người chăm sóc, phân loại VIP) |
| Đặt lịch hẹn khám | **Có** | Chọn chi nhánh → chuyên khoa/dịch vụ → bác sỹ (tuỳ chọn) → khung giờ trống; ghi chú triệu chứng; lịch ở trạng thái **"Chờ xác nhận"** tới khi lễ tân duyệt; đổi giờ/huỷ trong khung cho phép |
| Xem / đổi / huỷ lịch hẹn của tôi | **Có** | Chỉ lịch của chính mình |
| Xem lịch sử khám bệnh | **Một phần** | Ngày khám, bác sỹ, chẩn đoán/kết luận mức tóm tắt; **ẩn ghi chú nội bộ nhạy cảm** theo cấu hình phân quyền dữ liệu y tế |
| Xem đơn thuốc đã kê | **Có** | Tên thuốc, liều dùng, lời dặn |
| Xem tiến trình liệu trình / gói dịch vụ | **Có** | Tổng số buổi, đã dùng/còn lại, hạn sử dụng gói |
| Xem lịch sử thanh toán & công nợ | **Có** | Chỉ xem (phiếu thu, hình thức, số tiền, công nợ hiện tại) |
| Xem / tải tóm tắt bệnh án điện tử | **Có** | Kế thừa FR-34: cấp bản sao/tóm tắt khi có yêu cầu hợp lệ, **ghi log** mọi yêu cầu và lượt tải (FR-21, FR-52) |
| Nhận thông báo (nhắc lịch, tái khám, sinh nhật, khuyến mãi) | **Có** | Đầu ra phía khách của nghiệp vụ CSKH nội bộ |
| Gửi khiếu nại / đánh giá dịch vụ | **Có** | Thay cho gọi hotline |
| Thanh toán trực tuyến (ví/QR/cổng thanh toán) | **Đề xuất Giai đoạn 2** | Không có trong tài liệu gốc |
| Chat / gọi hotline trong app | **Đề xuất Giai đoạn 2** | Không có trong tài liệu gốc |
| Mọi nghiệp vụ nội bộ (khám, kho, kế toán, quản trị, báo cáo) | **Không** | Ngoài phạm vi ứng dụng khách hàng |

**Đề xuất mở rộng Giai đoạn 2 (thêm):** đặt tái khám nhanh 1 chạm từ lần khám gần nhất.

## 8. Chức năng giữ nguyên ở Desktop (không đưa vào cả 2 app)

| Nhóm | Lý do |
|---|---|
| Toàn bộ phân hệ Kho thuốc | Đối chiếu số lượng lớn, gắn thiết bị quét mã vạch, rủi ro lệch tồn kho |
| Toàn bộ phân hệ Kế toán (thu/chi chi tiết) | Chứng từ cần đối soát, lưu trữ, thực hiện tại phòng kế toán |
| Phần lớn Báo cáo thống kê (trừ Dashboard & hoa hồng cá nhân) | Nhiều điều kiện lọc/cột, xuất Excel, cần màn hình lớn |
| Quản lý danh mục, phân quyền, tài khoản người dùng khác | Cấu hình hệ thống, tần suất thấp, ảnh hưởng toàn hệ thống |
| Ký số USB Token/HSM, audit log bệnh án | Giới hạn kỹ thuật + bảo mật dữ liệu pháp lý |
| Cấu hình mẫu bệnh án, ICD-10, liên thông BHYT/đơn thuốc quốc gia | Cấu hình & tác vụ tích hợp nền |
| Toàn bộ Đồng bộ Hoá đơn điện tử | Đối soát hàng loạt, khối lượng lớn, phải rà soát trước khi gửi cơ quan thuế |

## 9. Yêu cầu phi chức năng

**Nền tảng & thiết bị:** iOS + Android (bản phổ biến 2–3 năm gần nhất); responsive cho điện thoại và tablet.

**Hiệu năng & offline:**

- Màn hình danh sách (khách hàng, lịch hẹn) tải **dưới 2–3 giây** ở điều kiện mạng bình thường.
- Mất mạng: xem lại dữ liệu đã tải gần nhất (**chỉ xem**).
- Nghiệp vụ nhập liệu (khám bệnh, tạo lịch hẹn): **lưu nháp cục bộ**, tự đồng bộ khi có mạng.

**Bảo mật & phân quyền:**

- Đăng nhập bằng tài khoản hệ thống trung tâm + sinh trắc học cho lần sau.
- Mã hoá dữ liệu lưu cục bộ (đặc biệt dữ liệu y tế/bệnh án).
- Tự khoá/đăng xuất sau thời gian không hoạt động; QTHT thu hồi phiên từ xa khi mất thiết bị.
- Phân quyền theo vai trò & chi nhánh, **kế thừa** hệ thống trung tâm.
- Patient App: mỗi tài khoản chỉ thấy dữ liệu của chính mình; ghi log mọi lượt xem/tải hồ sơ bệnh án.

**Push notification:**

- Staff: nhắc việc CSKH, khiếu nại mới, lịch hẹn sắp tới, cảnh báo hết hàng/hết hạn (dược sỹ).
- Patient: nhắc lịch hẹn, xác nhận đặt lịch, sinh nhật, nhắc tái khám, kết quả xử lý khiếu nại.

**UI/UX:**

- Tối ưu **thao tác một tay**, cỡ chữ và vùng chạm phù hợp màn hình nhỏ.
- Ưu tiên action nhanh ngay trên danh sách (gọi, nhắn, đánh dấu hoàn thành); hạn chế màn hình nhiều lớp.
- Đồng bộ ngôn ngữ/thuật ngữ với bản Desktop để nhân viên không phải học lại quy trình.

**Tích hợp:** dùng chung API/CSDL trung tâm; đồng bộ real-time hai chiều; **không** dựng nghiệp vụ riêng cho mobile.

## 10. Giả định & ràng buộc

**Giả định:**

1. Hệ thống Desktop hiện có cung cấp đủ API để mobile tái sử dụng, không phải xây lại nghiệp vụ lõi.
2. Nhân viên được cấp thiết bị hoặc dùng thiết bị cá nhân có biện pháp bảo mật tối thiểu (mã khoá màn hình).
3. Đơn vị cung cấp chữ ký số hiện **chưa** hỗ trợ ký từ xa; nếu có sẽ bổ sung ở giai đoạn sau.

**Ràng buộc:**

- Không thay đổi cấu trúc dữ liệu và quy tắc nghiệp vụ của bản Desktop — mobile chỉ là kênh truy cập bổ sung.
- Chức năng tài chính, kho, chữ ký số giữ nguyên nơi thực hiện là Desktop để kiểm soát rủi ro.

## 11. Lộ trình triển khai (đề xuất trong BA)

| Giai đoạn | Nội dung |
|---|---|
| **MVP (Giai đoạn 1)** | *Staff App:* đăng nhập, dashboard, hồ sơ khách hàng, quản lý tiếp đón, CSKH, phòng khám (bác sỹ khám & kê đơn), tra cứu bệnh án điện tử. *Patient App:* đăng ký/đăng nhập, đặt lịch hẹn, xem lịch hẹn/hồ sơ khám/đơn thuốc, thông báo nhắc lịch |
| **Giai đoạn 2** | *Staff App:* thu tiền nhanh tại chỗ, hoa hồng cá nhân, nhập liệu bệnh án nâng cao, cảnh báo kho. *Patient App:* thanh toán trực tuyến, chat/hotline trong app, tải bệnh án điện tử. *Cả hai:* ký số từ xa (nếu hạ tầng CKS hỗ trợ) |

## 12. Điểm cần làm rõ trước khi thiết kế UI

Các mục dưới đây **không có trong tài liệu BA** — cần khách xác nhận, không tự suy diễn:

1. **Nhận diện thương hiệu:** màu, font, logo, tone; dùng chung DS `my-design-system` hay cần DS riêng cho ngành y tế.
2. **Số chi nhánh / cơ sở** và có khác biệt giao diện theo chi nhánh không.
3. **Ngưỡng thời gian cụ thể:** X phút tự khoá phiên; khung giờ cho phép khách huỷ lịch; thời gian tải mục tiêu cho từng màn.
4. **Quy trình duyệt lịch hẹn** của lễ tân (ai duyệt, duyệt trong bao lâu, khách nhận thông báo gì khi bị từ chối).
5. **Phân quyền chi tiết:** quản lý có được xem doanh thu trên mobile không; bác sỹ có thấy lịch hẹn của bác sỹ khác không.
6. **Nội dung bị ẩn với bệnh nhân:** danh sách trường "chẩn đoán/kết luận" và "ghi chú nội bộ" được phép hiển thị.
7. **Ngôn ngữ & định danh:** tên app hiển thị trên store, bundle id, có cần tiếng Anh không.
8. **Dữ liệu mẫu để thiết kế:** danh mục dịch vụ/gói thật, tên bác sỹ, khung giờ làm việc.

## 13. Nguồn

| Tài liệu | Vai trò |
|---|---|
| `BA_Mobile_PhanMemPhongKham.docx` (08–09/2026) | **Nguồn chính** của file này |
| URD – Phần mềm Phòng khám (`Phan_mem_PK_URD`) | Nghiệp vụ nền: hồ sơ KH, tiếp đón, CSKH, phòng khám, thanh toán, kho, kế toán, báo cáo |
| URD/SRD – Bệnh án điện tử (`URDSRD_BAĐT_GSV`) | FR-01→06, FR-10, FR-12, FR-21, FR-30/31/33/34, FR-52 |
| URD/SRD – Đồng bộ Hoá đơn điện tử (`URD-SRD_HDDT_GSV`) | Đồng bộ HĐĐT theo phiếu thu/buổi điều trị, phiếu chi |
