# 01.1 Product Overview

| Trường | Giá trị |
|---|---|
| Ứng dụng | Staff App (`M-S1`…`M-S8`) · Patient App (`M-P1`…`M-P10`) |
| Nguồn | BA 08–09/2026, qua `brief.md` §1–§4, §8–§10 |
| Loại tài liệu | Product Discovery — không có UI/flow |

---

## 1. Bối cảnh sản phẩm `[BA]`

Phòng khám đang vận hành **Phần mềm Phòng khám bản Desktop/Web** (URD `Phan_mem_PK_URD`) gồm các phân hệ: hồ sơ khách hàng, tiếp đón, CSKH, phòng khám, thanh toán, kho thuốc, kế toán, báo cáo; kèm 2 phân hệ tích hợp là **Bệnh án điện tử** (URD/SRD `URDSRD_BAĐT_GSV`) và **Đồng bộ Hoá đơn điện tử** (URD/SRD `URD-SRD_HDDT_GSV`).

BA Mobile (08–09/2026) **không xây hệ thống mới**. Mobile là **kênh truy cập bổ sung** trên cùng API/CSDL trung tâm; dữ liệu tạo/sửa trên mobile đồng bộ sang Desktop và ngược lại (`brief` §2, §10).

Hai ứng dụng **độc lập**, hai nhóm người dùng khác nhau:

| Ứng dụng | Dành cho | Mục đích `[BA]` |
|---|---|---|
| **Staff App** (App Nội bộ) | Quản lý, bác sỹ, lễ tân, KTV/điều dưỡng, CSKH, dược sỹ (chỉ nhận push) | Tác nghiệp di động, thay thế **một phần** thao tác PC khi nhân viên không ở vị trí cố định |
| **Patient App** (App Khách hàng) | Khách hàng/bệnh nhân của phòng khám | Tự phục vụ trên **dữ liệu của chính mình**: đặt lịch, xem hồ sơ – lịch sử khám – điều trị – thanh toán, nhận chăm sóc |

---

## 2. Vấn đề sản phẩm cần giải quyết `[BA]` §3

| # | Vấn đề | Ai chịu ảnh hưởng | Hệ quả hiện tại |
|---|---|---|---|
| P1 | Nhân viên **bị gắn với máy tính cố định** | Bác sỹ, lễ tân, CSKH, KTV | Bác sỹ ghi giấy/ghi nhớ rồi về bàn nhập lại; lễ tân phải về quầy mới đặt lịch; CSKH phải ngồi văn phòng mới gọi khách |
| P2 | Khách phải **gọi điện/đến trực tiếp** để đặt lịch và tra cứu hồ sơ | Khách hàng/bệnh nhân | Quá tải lễ tân/CSKH; khách không tự biết được đơn thuốc, liệu trình, công nợ của mình |
| P3 | Thông tin **không đến đúng lúc** | CSKH, quản lý, dược sỹ | Không có cơ chế đẩy: phải tự mở phần mềm kiểm tra mới biết có khiếu nại mới, khách không đến, thuốc hết hạn |
| P4 | Rủi ro **lệch dữ liệu** nếu mobile có luồng nghiệp vụ riêng | Toàn hệ thống | Mobile phải là kênh truy cập, không phải hệ thứ hai |

---

## 3. Mục tiêu kinh doanh `[BA]` §3

| # | Mục tiêu | Cách nhìn thấy kết quả (đề xuất UX, BA không nêu KPI) |
|---|---|---|
| B1 | Giải phóng nhân viên khỏi chỗ ngồi cố định | Tỉ lệ thao tác nghiệp vụ thực hiện được trọn trên mobile (đặc biệt: khám & kê đơn, đặt lịch, chăm sóc) |
| B2 | Giảm tải lễ tân/CSKH | Giảm cuộc gọi đặt lịch qua hotline; giảm thao tác tra cứu hộ khách |
| B3 | Không lệch dữ liệu | 0 luồng nghiệp vụ riêng cho mobile; dữ liệu hai chiều real-time |
| B4 | Kiểm soát rủi ro | Nghiệp vụ tài chính, tồn kho, chữ ký số vẫn thực hiện đầy đủ trên Desktop |

> `[UX]` BA **không** đặt KPI số. Ba chỉ số ở cột phải là **đề xuất đo lường**, cần khách chốt ngưỡng (`Q-23`).

---

## 4. Mục tiêu người dùng `[UX, suy ra từ vai trò trong BA]`

| Vai trò | Mục tiêu trên mobile (một câu) |
|---|---|
| Bác sỹ | Ghi nhận kết quả khám và kê đơn **ngay tại phòng/giường bệnh**, không phải nhập lại ở Desktop |
| Lễ tân | Đặt/đổi/huỷ lịch và tra cứu khách **ngay khi khách đang đứng trước mặt hoặc gọi tới** |
| KTV/điều dưỡng | Biết hôm nay phục vụ ai, buổi nào, gói còn bao nhiêu buổi — **không phải về máy trạm** |
| CSKH | Xử lý trọn worklist trong ngày (nhắc lịch, khách không đến, chăm sóc sau điều trị, sinh nhật, khiếu nại) ở bất kỳ đâu |
| Quản lý | Trả lời "hôm nay thế nào" trong vài chục giây, không cần mở máy tính |
| Dược sỹ phụ trách kho | Nhận cảnh báo hết hàng/hết hạn kịp thời (**chỉ nhận push**, không tác nghiệp) |
| Khách hàng/bệnh nhân | Tự đặt lịch và tự tra cứu hồ sơ của mình, không phải gọi phòng khám |

---

## 5. Giá trị cốt lõi

| Lớp giá trị | Nội dung | Nguồn |
|---|---|---|
| **Cho nhân viên** | Bỏ "chặng quay về bàn": thao tác tại đúng nơi xảy ra công việc (phòng khám, khu chờ, ngoài giờ) | `[BA]` §3 |
| **Cho khách hàng** | Quyền truy cập dữ liệu của chính mình (lịch, đơn thuốc, liệu trình, công nợ) mà không cần gọi | `[BA]` §7 |
| **Cho phòng khám** | Năng lực vận hành tăng mà **không** phải xây hệ thống thứ hai, không đổi cấu trúc dữ liệu | `[BA]` §2, §10 |
| **Điểm khác biệt** | Không nằm ở "có app", mà ở chỗ **thao tác nhanh trên danh sách** + **form tối giản có lưu nháp** + **trạng thái bệnh án rõ ràng** | `[UX]` — suy ra từ §6.2 |

---

## 6. Phạm vi sản phẩm (tóm tắt)

Chi tiết phân loại từng chức năng: `product-scope.md`. Ở mức cao:

| Nhóm | Staff App | Patient App |
|---|---|---|
| **Có trên mobile** | Đăng nhập + sinh trắc học · Dashboard · Hồ sơ khách hàng · Tiếp đón (đặt lịch) · CSKH · Phòng khám (khám & kê đơn) · Tra cứu bệnh án | Đăng ký/đăng nhập · Hồ sơ cá nhân (một phần) · Đặt lịch · Lịch hẹn của tôi · Đơn thuốc · Liệu trình/gói · Thanh toán (chỉ xem) · Tóm tắt bệnh án · Thông báo & khiếu nại |
| **Một phần** | Dịch vụ của KH (chỉ xem tiến trình) · Lịch sử thanh toán (chỉ xem) · Thanh toán/thu nhanh (Giai đoạn 2) · Nhập bệnh án (trường phức tạp ở Desktop) · In/kết xuất PDF · Hoa hồng cá nhân | Hồ sơ cá nhân (chỉ sửa SĐT/email/địa chỉ) · Lịch sử khám (mức tóm tắt, ẩn ghi chú nội bộ) |
| **Không (giữ Desktop)** | Kho thuốc · Kế toán chi tiết · Báo cáo chi tiết · Quản trị hệ thống/phân quyền · Ký số USB Token/HSM · Audit log · Cấu hình mẫu bệnh án/ICD-10 · Liên thông BHYT · Đồng bộ HĐĐT | Mọi nghiệp vụ nội bộ |
| **Giai đoạn 2** | Thu tiền nhanh tại chỗ · Hoa hồng cá nhân · Nhập bệnh án nâng cao · Cảnh báo kho (push) · Ký số từ xa qua OTP (nếu hạ tầng CKS hỗ trợ) | Thanh toán trực tuyến · Chat/hotline trong app · Tải bệnh án điện tử · Đặt tái khám 1 chạm |

---

## 7. Giới hạn của phiên bản Mobile so với Desktop `[BA]` §4, §8

Đây là **nguyên tắc quyết định phạm vi** của BA (5 tiêu chí) và hệ quả trực tiếp:

| Tiêu chí BA | Hệ quả: mobile **không** làm gì | Vì sao |
|---|---|---|
| **Tính di động** | Báo cáo chi tiết, quản trị danh mục | Người dùng không di chuyển khi làm việc này |
| **Độ phức tạp thấp** | Bảng nhiều cột, thao tác hàng loạt, xuất Excel | Màn hình nhỏ, không đọc/so sánh được nhiều cột |
| **Rủi ro & pháp lý** | Kế toán chi tiết, chốt kho, duyệt chứng từ | Ảnh hưởng tài chính, cần chứng từ và đối soát |
| **Khả thi kỹ thuật** | Ký số USB Token/HSM | Token gắn cổng USB, không có trên thiết bị di động |
| **Chỉ xem khi rủi ro thấp** | Dịch vụ của KH, lịch sử thanh toán, trạng thái thanh toán | Thao tác nhầm ảnh hưởng công nợ/hợp đồng |
| **Đồng bộ & offline** | Ghi nghiệp vụ khi offline | Không có luồng dữ liệu riêng; tránh lệch dữ liệu |

**Ba giới hạn định hình toàn bộ UX mobile:**

1. **Không có nghiệp vụ riêng** → mobile là *view + thao tác tối thiểu* trên dữ liệu trung tâm; mọi trạng thái phải phản ánh trạng thái thật của hệ thống (`BR-01`, `BR-03`).
2. **Offline chỉ đọc, ghi phải nháp** → phải phân biệt rõ 3 trạng thái dữ liệu: *đã đồng bộ · nháp chưa đồng bộ · dữ liệu tải gần nhất* (`BR-04`, `BR-05`, `C-10`, `C-11`).
3. **Ký số ở Desktop** → mobile kết thúc hành trình ở "Chờ ký", không phải "Đã ký" (`BR-15`, `BR-16`, `C-14`).

---

## 8. Ràng buộc nền tảng & phi chức năng `[BA]` §9

| Nhóm | Nội dung |
|---|---|
| Nền tảng | iOS + Android, bản phổ biến 2–3 năm gần nhất; responsive điện thoại & tablet |
| Hiệu năng | Danh sách (khách hàng, lịch hẹn) tải **dưới 2–3 giây** ở mạng bình thường |
| Offline | Xem lại dữ liệu đã tải gần nhất (chỉ xem); nhập liệu lưu nháp cục bộ, tự đồng bộ khi có mạng |
| Bảo mật | Tài khoản trung tâm + sinh trắc học; mã hoá dữ liệu cục bộ (đặc biệt dữ liệu y tế); tự khoá phiên; thu hồi phiên từ xa; phân quyền theo vai trò & chi nhánh |
| Push | Staff: nhắc CSKH, khiếu nại mới, lịch sắp tới, cảnh báo kho. Patient: nhắc lịch, xác nhận đặt lịch, sinh nhật, tái khám, kết quả khiếu nại |
| UI/UX | Tối ưu **thao tác một tay**; action nhanh ngay trên danh sách; hạn chế màn hình nhiều lớp; **thuật ngữ trùng bản Desktop** |
| Tích hợp | Chung API/CSDL; đồng bộ real-time hai chiều; không dựng nghiệp vụ riêng |

---

## 9. Giả định của tài liệu

| # | Giả định | Ảnh hưởng nếu sai |
|---|---|---|
| G1 | Hệ thống Desktop cung cấp đủ API để mobile tái sử dụng (`brief` §10) | Nếu thiếu API slot trống/cập nhật trạng thái, một số màn phải hạ xuống "chỉ xem" |
| G2 | Nhân viên dùng thiết bị được cấp hoặc thiết bị cá nhân có khoá màn hình | Yêu cầu bảo mật thiết bị tăng lên (MDM, chặn chụp màn hình) |
| G3 | Đơn vị cung cấp CKS hiện **chưa** hỗ trợ ký từ xa | Nếu có, luồng "Chờ ký" có thể rút ngắn ở Giai đoạn 2 |
| G4 | Mạng phòng khám: wifi + 4G, có vùng sóng yếu | Nếu mạng ổn định, bớt ưu tiên offline/nháp (nhưng BA vẫn yêu cầu) |

---

## 10. Những gì tài liệu này **không** khẳng định

- Không có số liệu quy mô thị trường, tăng trưởng, số phòng khám tương tự, hay đối thủ đã kiểm chứng.
- Không có kết quả phỏng vấn/khảo sát người dùng; mọi persona là **proto-persona** (xem `user-stakeholder-analysis.md` §3).
- Không có thương hiệu, giá, deadline, số chi nhánh, ngưỡng thời gian cụ thể (X phút, khung huỷ lịch).
- Không có quyết định nào về sitemap/điều hướng — đó là bước Information Architecture.
