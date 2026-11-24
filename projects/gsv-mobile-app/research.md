# GSV Mobile App — Research (Staff App / App Nội bộ)

| Trường | Giá trị |
|---|---|
| Dự án | `gsv-mobile-app` — chỉ **App Nội bộ (Staff App)** |
| Người lập | `product-research` |
| Ngày | 2026-11-24 |
| Nguồn nghiệp vụ duy nhất | `brief.md` (tóm tắt BA `BA_Mobile_PhanMemPhongKham.docx`, 08–09/2026) + `plan.md` §2, §7 + `decisions.md` |
| Skill sử dụng | ⚠️ Skill `product-research` **không tồn tại** trong workspace → làm theo cấu trúc output của agent `product-research`, không tự đặt phương pháp mới |

**Về dữ liệu:** không có phỏng vấn người dùng, không có số liệu thị trường/quy mô/tăng trưởng, không có danh sách đối thủ đã kiểm chứng. Vì vậy file này **không có mục Bối cảnh thị trường và không có Competitor Analysis** — mọi phát biểu về người dùng đều suy ra từ mô tả vai trò và quyết định phạm vi trong BA. Chỗ nào cần số liệu mà BA không có → ghi `Giả định:`.

---

## 1. Tóm tắt 5 dòng

1. **Vấn đề:** nhân viên phòng khám bị gắn với máy tính cố định — bác sỹ phải về bàn mới nhập kết quả/kê đơn, lễ tân phải về quầy mới đặt lịch, CSKH phải ngồi văn phòng mới gọi khách.
2. **Người dùng chính:** 5 vai trò tác nghiệp trên cùng một app — bác sỹ, lễ tân, KTV/điều dưỡng, CSKH, quản lý (phân quyền theo vai trò & chi nhánh, kế thừa hệ thống trung tâm).
3. **Cơ hội:** mobile không thay hệ thống mà **giải phóng người dùng khỏi chỗ ngồi** ở đúng 3 thời điểm giá trị nhất — đang khám tại phòng bệnh, quầy đông, và chăm sóc khách ngoài giờ.
4. **Ràng buộc quyết định:** mọi nghiệp vụ tài chính – tồn kho – chữ ký số vẫn ở Desktop; mobile **không** có luồng dữ liệu riêng, chỉ là kênh truy cập thứ hai.
5. **Hệ quả cho thiết kế:** giá trị nằm ở **thao tác nhanh trên danh sách** (gọi/nhắn/đánh dấu xong) và **form tối giản có lưu nháp**, không phải ở việc tái dựng màn hình Desktop cho vừa màn hình nhỏ.

---

## 2. User Persona — 5 vai trò Staff

**Bối cảnh chung (áp cho cả 5 persona):** dùng điện thoại hoặc tablet, thường **đứng/đi lại**, thao tác **một tay**, mạng không ổn định (Giả định: wifi phòng khám + 4G, có vùng sóng yếu trong phòng khám), phiên làm việc ngắn và bị ngắt liên tục. Thuật ngữ phải trùng bản Desktop để không phải học lại quy trình.

### 2.1 Bác sỹ — persona quan trọng nhất (chức năng lõi)

| | |
|---|---|
| **Mục tiêu** | Khám và ghi nhận kết quả ngay tại phòng/giường bệnh; kê đơn trước khi bệnh nhân rời phòng; tra tiền sử/dị ứng trước khi chỉ định |
| **Hành vi** | Mở danh sách chờ theo đúng tên mình, sắp theo thứ tự chờ → vào khám → nhập bệnh sử/lâm sàng/chẩn đoán/hướng xử trí/lời dặn → kê đơn, chỉ định dịch vụ → chuyển "chờ ký". Làm việc **giữa các ca**, thao tác ngắt quãng |
| **Nỗi đau** | Ghi chép giấy/ghi nhớ rồi về bàn nhập lại → mất thời gian, dễ sót; form bệnh án nhiều trường không nhập nổi trên điện thoại; mất mạng giữa lúc nhập; sợ **sửa nhầm sau khi đã ký** |
| **Tiêu chí thành công** | Không phải quay lại Desktop để nhập lại nội dung đã ghi trên mobile; không mất dữ liệu khi mất mạng; nhìn 1 giây biết bệnh án đang ở trạng thái nào (nháp / chờ ký / đã ký) |

### 2.2 Lễ tân — persona tần suất cao nhất

| | |
|---|---|
| **Mục tiêu** | Đặt/đổi/huỷ lịch ngay khi khách đứng trước mặt hoặc gọi tới, không cần về quầy; tra cứu nhanh khách cũ; tạo khách mới trong ≤ 1 phút |
| **Hành vi** | Tra khách theo SĐT/tên/mã KH → xem lịch hôm nay → chọn ngày + khung giờ trên lưới → xác nhận. Làm **khi quầy đông** hoặc đang ở khu chờ. Việc thu tiền vẫn phải về quầy (MVP chưa có thu nhanh — xem §5) |
| **Nỗi đau** | Sợ **đặt trùng giờ** với người đang thao tác trên Desktop; lưới giờ dễ chạm sai nếu ô quá nhỏ; không thấy được khung giờ kín/trùng bác sỹ; phải nhớ lịch trong đầu giữa các cuộc gọi |
| **Tiêu chí thành công** | Đặt xong 1 lịch ≤ 60 giây (Giả định: ngưỡng đề xuất) và không có lịch trùng phát sinh; trạng thái "Chờ xác nhận" hiển thị rõ cho khách |

### 2.3 KTV / điều dưỡng — persona mỏng nhất trong MVP

| | |
|---|---|
| **Mục tiêu** | Biết hôm nay mình phục vụ ai, buổi nào, còn bao nhiêu buổi trong gói |
| **Hành vi** | Tra khách → xem tab **Dịch vụ & điều trị** (tiến trình gói, đã dùng/còn lại); ghi nhận buổi điều trị ngay sau khi làm xong |
| **Nỗi đau** | Phải chạy về máy trạm để xem tiến trình gói; đếm buổi bằng trí nhớ dễ sai; tay đang bận/đeo găng nên thao tác phức tạp là bỏ |
| **Tiêu chí thành công** | Xem được tiến trình gói của khách trong ≤ 3 chạm từ lúc mở app |
| **⚠️ Khoảng trống phạm vi** | BA §5 ghi "xem và **ghi nhận** buổi điều trị", nhưng `plan.md` §2 **không có màn hình ghi nhận buổi điều trị** (chỉ có tab chỉ-xem trong hồ sơ KH; thêm/sửa/xoá ở Desktop theo brief §6.1). Đề xuất: MVP chỉ **xem**; nếu cần ghi nhận → phải bổ sung phạm vi, không tự thêm màn hình. Xem câu hỏi mở Q6 |

### 2.4 Nhân viên CSKH — persona hưởng lợi nhiều nhất từ mobile

| | |
|---|---|
| **Mục tiêu** | Xử lý hết worklist trong ngày: nhắc lịch, khách không đến, chăm sóc sau điều trị, sinh nhật, khiếu nại |
| **Hành vi** | Mở worklist → gọi/nhắn Zalo/SMS ngay trên dòng → **ghi kết quả cuộc gọi ngay sau khi gọi** → đánh dấu "đã chăm sóc". Phần lớn việc xảy ra **ngoài giờ/ngoài văn phòng** |
| **Nỗi đau** | Worklist nằm trên Desktop nên phải chép ra giấy/ghi nhớ; gọi xong quên ghi kết quả; công việc dồn vì không tranh thủ được lúc rảnh; khách không đến chỉ biết khi đã muộn |
| **Tiêu chí thành công** | Đánh dấu "đã chăm sóc" trong ≤ 2 chạm ngay trên danh sách; **100%** mục worklist hôm nay xử lý được trọn trong app, không phải mở Desktop |

### 2.5 Quản lý — persona ít thao tác, nhiều quyết định

| | |
|---|---|
| **Mục tiêu** | Nắm tình hình trong ngày khi không ngồi máy: bao nhiêu lịch, đã đến/chưa đến/huỷ, doanh thu tạm tính (nếu có quyền), khách mới, khiếu nại chưa xử lý |
| **Hành vi** | Mở Dashboard → quét 4–6 thẻ số liệu → pull-to-refresh → bấm thẻ để sang danh sách chi tiết. Xem hoa hồng cá nhân (**Giai đoạn 2, không thuộc đợt này**) |
| **Nỗi đau** | Dashboard Desktop nhiều bảng/cột, không đọc được trên điện thoại; số liệu chậm nên phải gọi điện hỏi lễ tân; không phân biệt được "số tạm tính" và "số đã chốt" |
| **Tiêu chí thành công** | Trả lời được "hôm nay thế nào" trong ≤ 15 giây, không cần mở màn hình khác; mọi con số có nhãn thời điểm cập nhật |
| **⚠️ Phụ thuộc** | Quản lý **có được xem doanh thu trên mobile hay không** chưa có trong BA (brief §12.5) → Dashboard phải thiết kế theo **quyền tối thiểu**, thẻ doanh thu là optional theo phân quyền |

### 2.6 Ghi chú — Dược sỹ phụ trách kho (không phải persona thiết kế)

Dược sỹ **không dùng app để tác nghiệp**: toàn bộ phân hệ Kho thuốc ở Desktop (quét mã vạch, đối chiếu nhiều cột). Trên mobile chỉ **nhận push cảnh báo hết hàng/hết hạn** — không có màn hình thao tác kho, không có luồng nhập/xuất. Yêu cầu thiết kế duy nhất: notification **đọc được ngay trên lock screen**, nêu rõ tên vật tư + mức độ (hết / sắp hết / hết hạn), chạm vào thì mở app ở trạng thái "chỉ xem, hãy xử lý trên Desktop". → Xem mâu thuẫn phạm vi ở câu hỏi mở Q7.

---

## 3. Jobs To Be Done

| # | Job (người dùng muốn xong việc gì) | Vai trò | Bước hiện tại trên Desktop | Rào cản khi chuyển sang mobile |
|---|---|---|---|---|
| J1 | "Biết hôm nay tôi phải làm gì" | Tất cả | Mở phần mềm → menu trái → từng phân hệ | Không có "trang chủ" theo vai trò; nếu bê nguyên menu phân hệ lên mobile sẽ thành cây điều hướng sâu |
| J2 | "Tìm đúng khách trong vài giây" | Lễ tân, CSKH, KTV | Bảng danh sách nhiều cột + ô tìm kiếm | Bảng nhiều cột không đọc được; cần tìm theo **SĐT** (khách đọc số qua điện thoại) chứ không chỉ mã KH |
| J3 | "Đặt một lịch hẹn không bị trùng" | Lễ tân | Form + bảng lịch, kéo thả trên màn hình lớn | Ô giờ nhỏ khó chạm; không thấy ngay khung kín/trùng bác sỹ; sợ lệch với người đang thao tác trên Desktop |
| J4 | "Ghi kết quả khám ngay tại phòng bệnh" | Bác sỹ | Form bệnh án nhiều trường + đính kèm file từ máy tính | Form quá dài cho màn hình nhỏ; gõ nhiều trên điện thoại rất chậm; không có đường đính kèm ảnh từ điện thoại |
| J5 | "Kê đơn trước khi bệnh nhân rời phòng" | Bác sỹ | Chọn thuốc từ danh mục, nhập liều, in đơn | Danh mục thuốc dài, tìm kiếm trên mobile kém; cần chọn nhanh theo tên/hoạt chất |
| J6 | "Xem lại bệnh án cũ / tiền sử dị ứng" | Bác sỹ | Tra cứu trong phân hệ bệnh án điện tử | Bộ lọc nhiều điều kiện; mobile cần 1 ô tìm + vài filter nhanh |
| J7 | "Chăm sóc khách theo danh sách hôm nay" | CSKH | Mở từng phiếu nhắc việc, gọi điện thoại ngoài hệ thống, quay lại ghi kết quả | Ghi kết quả bị "rơi" giữa cuộc gọi và lúc nhập; phải giữ được ngữ cảnh khi chuyển app gọi điện |
| J8 | "Theo dõi tiến trình gói dịch vụ của khách" | KTV, lễ tân, CSKH | Mở hồ sơ → tab dịch vụ & điều trị | Tab/ bảng trong hồ sơ dễ bị chôn quá sâu nếu không gom về 1 màn hình có tab bar |
| J9 | "Trả lời khách về công nợ / đã thanh toán" | Lễ tân, CSKH | Mở lịch sử thanh toán của khách | Chỉ được **xem**; nếu mobile trông giống màn thu tiền sẽ gây hiểu nhầm là đã thu được |
| J10 | "Nắm tình hình trong ngày khi không ở máy" | Quản lý | Dashboard nhiều bảng, biểu đồ lớn | Bảng nhiều cột không dùng được; phải thay bằng thẻ số liệu + bấm sang chi tiết |
| J11 | "Biết ngay khi có việc gấp" (khiếu nại mới, khách không đến, sinh nhật, cảnh báo kho) | CSKH, quản lý, dược sỹ | Không có cơ chế đẩy — phải tự mở phần mềm kiểm tra | Mobile **phải** có push; không có push thì app không giải quyết được job này |

---

## 4. DVF — từng nhóm chức năng MVP Staff App

Thang 1–5. **D** = mong muốn của người dùng (theo vai trò & tần suất trong BA) · **V** = giá trị nghiệp vụ cho phòng khám · **F** = khả thi trong ràng buộc "không tạo nghiệp vụ riêng, không đổi cấu trúc dữ liệu, dùng chung API".

| Nhóm chức năng (theo `plan.md` §2) | D | V | F | Kết luận |
|---|---|---|---|---|
| **A1. Đăng nhập + sinh trắc học + tự khoá phiên** | 5 | 5 | 5 | **Nên làm — Must.** BA ghi "Có"; hạ tầng tài khoản trung tâm sẵn; sinh trắc học là bổ sung đặc thù mobile, rủi ro thấp |
| **A2. Dashboard rút gọn (4–6 thẻ + 1–2 biểu đồ)** | 4 | 4 | 4 | **Nên làm — Must**, nhưng nội dung thẻ phụ thuộc phân quyền chưa chốt (Q5). Không đưa thẻ doanh thu vào bản mặc định |
| **A3. Thông báo (in-app + push)** | 5 | 5 | 4 | **Nên làm — Must.** Là điều kiện để J11 tồn tại; F trừ điểm vì phụ thuộc hạ tầng push |
| **B1. Danh sách khách hàng + tìm kiếm (SĐT/tên/mã)** | 5 | 5 | 5 | **Nên làm — Must.** Là cửa vào của hầu hết job khác |
| **B2. Tạo khách hàng mới** | 5 | 4 | 5 | **Nên làm — Must**, nhưng chỉ trường tối thiểu; trường nghiệp vụ đầy đủ ở Desktop |
| **B3. Chi tiết KH — 8 tab cuộn ngang** | 5 | 4 | 4 | **Nên làm — Must, có điều kiện.** D cao nhưng F/V trung bình: dồn 8 nhóm vào 1 màn hình dễ quá tải. Giữ phần lớn **chỉ xem**, action chỉ ở nơi thật cần |
| **B4. Lịch hẹn hôm nay** | 5 | 5 | 5 | **Nên làm — Must** |
| **B5. Đặt lịch (grid giờ) + sửa/huỷ** | 5 | 5 | 3 | **Nên làm — Must nhưng F thấp nhất nhóm B.** Phụ thuộc API trả **khung giờ trống real-time** và cảnh báo trùng bác sỹ. Nếu API chỉ trả lịch đã đặt (không trả slot trống) → hạ xuống "xem lịch + tạo yêu cầu chờ duyệt", không tự dựng logic slot |
| **C1. CSKH — worklist hôm nay + đánh dấu đã chăm sóc + ghi kết quả** | 5 | 5 | 4 | **Nên làm — Must. Điểm ROI cao nhất trên mobile** vì công việc vốn ở ngoài văn phòng |
| **C2. Khiếu nại (list/detail/xử lý)** | 4 | 4 | 4 | **Nên làm — Must** ở mức xem + cập nhật trạng thái; nội dung xử lý phức tạp để Desktop |
| **D1. Danh sách chờ khám theo bác sỹ** | 5 | 5 | 5 | **Nên làm — Must** |
| **D2. Khám bệnh — form tối giản + lưu nháp + voice-to-text + ảnh cận lâm sàng** | 5 | 5 | 3 | **Nên làm — Must, phạm vi hẹp.** Chỉ 5 trường bắt buộc BA nêu; F thấp vì voice-to-text và đính kèm ảnh là phần dễ trượt kỹ thuật → phải có phương án dự phòng gõ tay/chọn ảnh từ thư viện |
| **D3. Kê đơn trong ngày** | 5 | 5 | 4 | **Nên làm — Must.** Chọn thuốc từ danh mục trung tâm, không tạo danh mục riêng trên mobile |
| **D4. Chỉ định dịch vụ / cận lâm sàng** | 4 | 4 | 3 | **Nên làm — Must dạng "lite"**: chọn từ danh mục + số lượng; không cấu hình giá/khuyến mãi (thuộc Desktop) |
| **E1. Tra cứu bệnh án (mã BN/tên/SĐT/ngày/chẩn đoán)** | 4 | 4 | 4 | **Nên làm — Must**, thu gọn còn 1 ô tìm + filter nhanh |
| **E2. Chi tiết bệnh án + trạng thái ký + tải PDF** | 4 | 5 | 4 | **Nên làm — Must ở mức CHỈ XEM.** Không sửa sau khi ký; không kết xuất XML trên mobile. Trạng thái ký phải là thành phần hạng nhất của màn hình |
| **E3. Lập/sửa bệnh án (FR-01→06), cảnh báo thiếu trường trước "chờ ký"** | 4 | 4 | 3 | **Nên làm — Must dạng Một phần**, gắn chặt với D2; phần trường phức tạp + đính kèm cận lâm sàng hoàn thiện ở Desktop trước khi ký |
| **F1. Danh sách thanh toán — chỉ xem trạng thái** | 2 | 3 | 4 | **Không nên làm ở MVP — Should/Could.** D thấp (không thao tác được gì), rủi ro hiểu nhầm "đã thu tiền trên mobile". Chỉ giữ nếu cần trả lời khách về công nợ (J9) — khi đó đặt trong tab hồ sơ KH, không tách màn hình |
| **F2. Cảnh báo kho (push)** | 3 | 3 | 4 | **Should, chưa phải Must.** ⚠️ Mâu thuẫn nguồn: brief §6.1 ghi "Có (push)" nhưng brief §11 xếp "cảnh báo kho" vào **Giai đoạn 2**; `plan.md` §2 lại có "push + list". Đề xuất: MVP chỉ **push**, không có list → chờ chốt (Q7) |
| **G1. Thu tiền nhanh** | 4 | 4 | 2 | **Không làm đợt này.** Giai đoạn 2 (brief §11, `decisions.md`); rủi ro tài chính + cần biên nhận/đối soát |
| **G2. Hoa hồng cá nhân** | 2 | 3 | 3 | **Không làm đợt này** — Giai đoạn 2 |
| **G3. Ký số từ xa (OTP)** | 3 | 3 | 1 | **Không làm.** Đơn vị CKS hiện chưa hỗ trợ remote signing (Giả định #3 trong brief §10); đề xuất Giai đoạn 2 |
| **G4. Kho thuốc / Kế toán / Báo cáo chi tiết / Quản trị / Đồng bộ HĐĐT** | 1 | 2 | 1 | **Không làm** — BA đánh "Không", ngoài phạm vi mobile |

**Kết luận DVF:** 8/8 nhóm Must đều ≥ 3 ở cả 3 trục, nhưng **3 điểm yếu khả thi cần theo dõi ngay từ wireframe**: (1) B5 đặt lịch phụ thuộc API slot trống real-time; (2) D2 form khám phụ thuộc voice-to-text/ảnh; (3) E3 phụ thuộc quy tắc validate bắt buộc phải lấy từ hệ thống trung tâm, không tự định nghĩa lại.

---

## 5. Product Requirements

> Ngưỡng có ghi `(G)` là **Giả định — ngưỡng đề xuất**, BA không nêu. Ngưỡng không ghi (G) lấy trực tiếp từ brief §9.

### 5.1 Must-have (MVP — phải có để app có nghĩa)

| # | Yêu cầu | Màn hình dự kiến | Tiêu chí thành công đo được |
|---|---|---|---|
| M1 | Đăng nhập bằng tài khoản trung tâm; sinh trắc học cho lần sau; tự khoá phiên sau X phút (cấu hình được); đăng xuất | Đăng nhập · Mở khoá phiên | 100% phiên bị khoá sau X phút không hoạt động; mở lại bằng sinh trắc học ≤ 2 chạm (G) |
| M2 | Quên/đổi mật khẩu theo luồng trung tâm | Quên mật khẩu | Hoàn tất ≤ 4 bước (G); không lộ thông tin tài khoản khi SĐT/email không tồn tại |
| M3 | Dashboard rút gọn: 4–6 thẻ số liệu + 1–2 biểu đồ + pull-to-refresh + bấm thẻ sang chi tiết; thẻ doanh thu chỉ hiện theo phân quyền | Dashboard | Tải lại ≤ 2 giây (G); mỗi thẻ có nhãn thời điểm cập nhật; không có bảng nhiều cột |
| M4 | Danh sách khách hàng + tìm theo SĐT/họ tên/mã KH + trạng thái rỗng/lỗi | Danh sách KH | Tải ≤ 2–3 giây (brief §9); kết quả tìm đúng ngay từ ký tự thứ 3 (G) |
| M5 | Tạo khách hàng mới với trường tối thiểu | Tạo KH mới | Tạo xong ≤ 60 giây (G); không có trường nghiệp vụ chỉ dùng ở Desktop |
| M6 | Chi tiết KH: 8 nhóm thông tin trong tab bar cuộn ngang; gọi/nhắn trực tiếp từ số điện thoại; phần lớn ở chế độ chỉ xem | Chi tiết KH (8 tab) | Mở hồ sơ ≤ 2 giây (G); từ hồ sơ tới cuộc gọi ≤ 2 chạm; 8 tab truy cập được không cần cuộn dọc quá 1 màn hình |
| M7 | Lịch hẹn hôm nay (đã đến / chưa đến / huỷ) + lọc nhanh | Lịch hẹn hôm nay | Đúng số liệu với Desktop tại cùng thời điểm (đối soát 0 lệch); lọc trạng thái 1 chạm |
| M8 | Đặt lịch bằng lưới giờ 3 cột; cảnh báo khung kín/trùng bác sỹ; xác nhận gửi cho khách | Đặt lịch (grid giờ) | Đặt xong ≤ 60 giây / ≤ 5 bước (G); 0 lịch trùng phát sinh trong test; khung không khả dụng hiển thị rõ ràng (không chỉ mờ) |
| M9 | Sửa/huỷ lịch trong ngày, có trạng thái "Chờ xác nhận" theo BA | Sửa/huỷ lịch | Trạng thái hiển thị đúng sau 1 lần refresh; huỷ lịch không xoá dữ liệu khỏi Desktop |
| M10 | Danh sách chờ khám theo bác sỹ đang đăng nhập, sắp theo thứ tự chờ | Danh sách chờ khám | Chỉ hiện bệnh nhân của bác sỹ đó (trừ khi Q5 chốt khác); cập nhật khi có người mới ≤ 30 giây (G) |
| M11 | Form khám tối giản: bệnh sử, khám lâm sàng, chẩn đoán, hướng xử trí, lời dặn; **lưu nháp**; voice-to-text; chụp/chọn ảnh cận lâm sàng | Khám bệnh | Mất mạng giữa lúc nhập → 0 mất dữ liệu, tự đồng bộ khi có mạng (brief §9); mở form ≤ 2 giây (G); lưu nháp ≤ 1 chạm |
| M12 | Kê đơn ngay trong phiên khám, chọn thuốc từ danh mục trung tâm | Kê đơn | Tìm thuốc ≤ 3 giây (G); không cho lưu đơn thiếu liều |
| M13 | Chỉ định dịch vụ/cận lâm sàng dạng đơn giản (chọn + số lượng) | Chỉ định dịch vụ | Không có trường giá/chiết khấu trên mobile; danh mục lấy từ trung tâm |
| M14 | Đơn thuốc đã kê trong ngày (danh sách + chi tiết nhanh) | Đơn thuốc trong ngày | Đếm đúng số đơn trong ngày so với Desktop |
| M15 | CSKH: worklist hôm nay, đánh dấu "đã chăm sóc" ngay trên dòng, ghi kết quả liên hệ, gọi/nhắn Zalo/SMS | Worklist CSKH · Chi tiết công việc · Ghi nhận kết quả | Đánh dấu ≤ 2 chạm; 100% mục hôm nay xử lý trọn trong app; kết quả liên hệ lưu được khi quay lại app sau khi gọi |
| M16 | Khiếu nại: danh sách + chi tiết + cập nhật trạng thái xử lý | Khiếu nại (list/detail) | Khiếu nại mới xuất hiện ≤ 60 giây sau khi khách gửi (G) |
| M17 | Tra cứu bệnh án theo mã BN/tên/SĐT/ngày/chẩn đoán; xem chi tiết theo bố cục mẫu **kèm trạng thái ký**; tải PDF đã ký (chỉ xem) | Tra cứu bệnh án · Chi tiết bệnh án | Trả kết quả ≤ 3 giây (G); trạng thái ký đọc được trong 1 giây đầu; tải PDF thành công ≥ 95% (G); không có nút sửa khi đã ký |
| M18 | Nhập/sửa bệnh án khi **chưa ký**, cảnh báo thiếu trường bắt buộc trước khi chuyển "chờ ký" | Chi tiết bệnh án (chế độ sửa) | 100% trường bắt buộc bị chặn trước khi chuyển trạng thái; quy tắc validate lấy từ trung tâm |
| M19 | Push notification: nhắc việc CSKH, khiếu nại mới, lịch hẹn sắp tới; deep-link đúng màn hình | Thông báo · (deep-link) | Chạm notification mở đúng màn hình ≥ 95% (G) |

### 5.2 Should-have (nên có — tăng chất lượng dùng thật)

| # | Yêu cầu | Màn hình dự kiến | Tiêu chí thành công |
|---|---|---|---|
| S1 | Xem offline dữ liệu đã tải gần nhất (chỉ xem), có banner "dữ liệu lúc HH:mm" | Toàn bộ màn danh sách/chi tiết | Không bao giờ hiển thị dữ liệu cũ mà thiếu nhãn thời gian |
| S2 | Voice-to-text cho ghi chú khám có phương án dự phòng gõ tay | Khám bệnh | Nếu voice lỗi, form vẫn dùng được 100% bằng bàn phím |
| S3 | Shell/tab bar theo vai trò (bác sỹ / lễ tân / CSKH / quản lý thấy tab khác nhau) | Shell · Tab bar | Số tab hiển thị ≤ 5; vai trò không có quyền không thấy mục (không hiện rồi báo lỗi) |
| S4 | Tài khoản/Cài đặt: thông tin cá nhân, chi nhánh đang làm, đăng xuất, thu hồi phiên | Tài khoản/Cài đặt | Đăng xuất ≤ 2 chạm; có hiển thị chi nhánh đang active |
| S5 | Gửi xác nhận lịch cho khách qua Patient App/SMS | Đặt lịch (bước cuối) | Có trạng thái gửi thành công/thất bại rõ ràng, không im lặng |
| S6 | Cảnh báo kho — **chỉ push** (xem Q7) | (không có màn hình) | Notification đọc được trên lock screen, nêu tên vật tư + mức độ |

### 5.3 Could-have (làm nếu còn thời gian — không chặn MVP)

| # | Yêu cầu | Màn hình dự kiến | Ghi chú |
|---|---|---|---|
| C1 | Danh sách thanh toán chỉ xem trạng thái (đặt trong tab hồ sơ KH, không tách màn hình) | Tab Thanh toán (trong Chi tiết KH) | Rủi ro hiểu nhầm — phải ghi rõ "Chỉ xem. Thu tiền tại quầy" |
| C2 | Danh sách cảnh báo kho (chỉ xem) | Cảnh báo kho | Chỉ sau khi Q7 chốt; nếu chưa chốt → bỏ |
| C3 | Filter nâng cao ở danh sách KH/lịch hẹn (khoảng ngày, bác sỹ, trạng thái) | Danh sách KH · Lịch hẹn | Giữ tối đa 2 filter đồng thời để không thành Desktop thu nhỏ |

### 5.4 Không làm (ghi rõ để reviewer chặn)

Thu tiền nhanh / biên nhận điện tử · Hoa hồng cá nhân · Ký số USB Token/HSM và ký số từ xa · Toàn bộ Kho thuốc · Kế toán · Báo cáo chi tiết · Quản trị hệ thống & phân quyền · Đồng bộ Hoá đơn điện tử · audit log bệnh án. Lý do: Giai đoạn 2 hoặc BA đánh "Không" (brief §6.1, §8, §11).

---

## 6. Pattern evidence từ Mobbin (`plan.md` §7)

> Nguồn: 7 reference do orchestrator thu thập trên Mobbin (2026-11-24). Mobbin **không có app quản lý phòng khám nội bộ** → Shopify admin là proxy gần nhất cho app staff-facing; Zocdoc/Fresha chỉ lấy pattern chọn giờ. Đây là **pattern tham khảo**, không phải bằng chứng đối thủ cạnh tranh.

| # | Pattern (reference) | Áp dụng cho màn hình | Điều chỉnh so với reference | Rủi ro nếu copy nguyên |
|---|---|---|---|---|
| 1 | **Thông tin trước, giờ sau** — Zocdoc: gom "Scheduling details" thành các row dropdown (lý do khám, bảo hiểm, địa điểm) **trước** khi chọn giờ; ngày trống ghi rõ "No available appointments" | Đặt lịch (grid giờ) | Giữ thứ tự thông tin→giờ (giảm chọn sai giờ), nhưng **đảo mục tiêu**: lễ tân đặt hộ khách, nên bước 1 là **chọn/tạo khách**, không phải chọn bảo hiểm/địa điểm. Bỏ khái niệm bảo hiểm (không có trong BA). Giữ cách nói rõ "ngày không còn giờ trống" | Copy nguyên luồng bệnh nhân tự đặt → thêm bước không có trong nghiệp vụ BA; lễ tân phải nhập thông tin khách 2 lần |
| 2 | **Dashboard vận hành** — Shopify: 3 KPI inline + chip lọc thời gian + 1 biểu đồ + 1 action card ("1 Order to fulfill") | Dashboard | Giữ 4–6 thẻ + chip thời gian (hôm nay/tuần) + 1 biểu đồ. **Thay action card bằng "việc cần làm"** (lịch sắp tới, nhắc CSKH, khiếu nại chưa xử lý) thay vì đơn hàng. Đổi "Total sales" thành "Doanh thu tạm tính" có nhãn phân quyền | KPI doanh thu hiện cho vai trò không có quyền (Q5) → lộ dữ liệu; "tạm tính" bị đọc thành số chốt |
| 3 | **Form dài chia section + lưu nháp** — Shopify: header Cancel/Save, section có tiêu đề + "View all/Edit", toast "Changes saved" nổi trên tab bar | Khám bệnh · Tạo KH mới | Giữ header Save/Cancel + toast xác nhận. **Giảm mạnh số section** xuống 5 khối theo BA (bệnh sử, lâm sàng, chẩn đoán, hướng xử trí, lời dặn). Thay "View all" bằng thu gọn/mở rộng. Bổ sung trạng thái "Nháp – chưa đồng bộ" | Mật độ field của e-commerce vào form khám → bác sỹ bỏ giữa đường, nhập sót; "Changes saved" gây hiểu nhầm đã lưu lên server khi thực ra chỉ lưu local |
| 4 | **Chọn dịch vụ + thanh toán** — Shopify: item dạng dòng + stepper số lượng + subtotal + CTA "Collect payment" dính đáy | Chỉ định dịch vụ (MVP) · Kê đơn | Giữ dòng item + stepper. **Bỏ subtotal và CTA "Collect payment"** — thu tiền là Giai đoạn 2. CTA dính đáy đổi thành "Xác nhận chỉ định" | Copy CTA thu tiền → hiểu nhầm đã thanh toán, lệch công nợ với Desktop; subtotal trên mobile dễ bị dùng như báo giá chính thức |
| 5 | **Timeline hoạt động / ghi chú** — Shopify: timeline nhóm theo ngày, mỗi mục có action inline, ô comment dính đáy | Chi tiết KH (tab CSKH) · Chi tiết công việc CSKH · Lịch sử khám | Giữ timeline nhóm theo ngày (rất khớp với "ghi nhận kết quả cuộc gọi"). Ô nhập dính đáy giữ, nhưng **thêm nút "Đã chăm sóc"** ngay cạnh ô nhập để hoàn tất trong 1 chạm | Timeline dày đặc log kỹ thuật → nhiễu; nếu sau này tái dùng cho Patient App sẽ lộ ghi chú nội bộ (brief cảnh báo ẩn ghi chú nhạy cảm) |
| 6 | **Chọn nhiều mục có tìm kiếm** — Shopify: search + filter chip + checkbox theo nhóm + "1 selected" | Kê đơn · Chỉ định dịch vụ | Giữ search + nhóm + bộ đếm "đã chọn". **Đổi checkbox vuông nhỏ thành dòng chạm toàn bộ có dấu chọn bên phải**. Giới hạn 1 cấp nhóm để không thành cây danh mục sâu | Checkbox nhỏ khó chạm một tay → chọn nhầm thuốc/dịch vụ; danh mục thuốc dài không có tìm kiếm sẽ không dùng được |
| 7 | **Chọn ngày & khung giờ** — Fresha: date strip cuộn ngang, ngày disabled mờ rõ | Đặt lịch (grid giờ) | Giữ date strip cuộn ngang. **Đổi slot dạng list dọc thành grid 3 cột** theo yêu cầu BA §6.2. Không chỉ làm mờ slot kín — phải kèm nhãn lý do (kín / trùng bác sỹ / ngoài giờ) | Grid 3 cột trên máy nhỏ → ô < 44pt, chạm sai giờ; chỉ "mờ" khiến lễ tân tưởng app lỗi và thử lại nhiều lần |

**Tổng hợp từ pattern:** cả 7 reference đều là app **một người dùng, dữ liệu của chính họ**. Khác biệt căn bản của Staff App: **nhiều vai trò trên cùng dữ liệu, có phân quyền, và mọi thứ phải khớp với một Desktop đang mở song song**. Vì vậy nguyên tắc điều chỉnh chung: *giữ cấu trúc thao tác của reference, thay nội dung bằng nghiệp vụ BA, và luôn thêm dấu hiệu đồng bộ/phân quyền mà reference không có.*

---

## 7. Câu hỏi mở (lọc từ brief §12 — chỉ giữ điểm ảnh hưởng Staff App)

| # | Câu hỏi | Nguồn | Ảnh hưởng tới | Đề xuất xử lý nếu chưa có câu trả lời |
|---|---|---|---|---|
| Q1 | Nhận diện thương hiệu: màu/font/logo/tone; dùng `my-design-system` hay cần DS riêng ngành y tế | brief §12.1 | UI sau này, không chặn UX | Giữ wireframe grayscale; chặn ở bước UI |
| Q2 | Số chi nhánh/cơ sở, có khác giao diện theo chi nhánh không | brief §12.2 | Dashboard, lọc lịch hẹn, tài khoản | Thiết kế có **bộ chọn/ hiển thị chi nhánh** nhưng không giả định số lượng |
| Q3 | Ngưỡng X phút tự khoá phiên; thời gian tải mục tiêu từng màn | brief §12.3 | Đăng nhập, mọi màn danh sách | Dùng placeholder **cấu hình được**, hiển thị "X phút" trong spec |
| Q4 | Quy trình duyệt lịch hẹn của lễ tân: ai duyệt, bao lâu, khách nhận thông báo gì khi bị từ chối | brief §12.4 | Đặt lịch, trạng thái "Chờ xác nhận" | Chỉ dựng đúng trạng thái BA mô tả, **không thêm bước duyệt** |
| Q5 | Phân quyền chi tiết: quản lý có xem doanh thu trên mobile không; bác sỹ có thấy lịch hẹn của bác sỹ khác không; KTV có quyền ghi nhận buổi điều trị không | brief §12.5 | **Tab bar, Dashboard, Danh sách chờ khám** — thay đổi lớn nhất nếu chốt muộn | Thiết kế theo **quyền tối thiểu**; thẻ/tab thiếu quyền thì ẩn, không hiện rồi báo lỗi |
| Q6 | "Ghi nhận buổi điều trị" của KTV có thuộc MVP không? `plan.md` §2 không có màn hình này, brief §5 lại ghi KTV *xem và ghi nhận* | brief §5 vs `plan.md` §2 | Persona KTV, phạm vi lô 2 | Mặc định MVP **chỉ xem** trong tab Dịch vụ & điều trị; nếu cần ghi nhận → phải bổ sung phạm vi trước khi dựng |
| Q7 | Cảnh báo kho: brief §6.1 ghi "Có (push)", brief §11 xếp vào **Giai đoạn 2**, `plan.md` §2 lại có "push + list". Chốt: MVP chỉ push, hay push + list, hay bỏ hẳn sang Giai đoạn 2? | brief §6.1 vs §11 vs `plan.md` §2 | Phạm vi lô 3, persona dược sỹ | Đề xuất **chỉ push ở MVP**, không có màn hình list |
| Q8 | Dữ liệu mẫu để thiết kế: danh mục dịch vụ/gói thật, tên bác sỹ, khung giờ làm việc, danh mục thuốc | brief §12.8 | Độ tin cậy wireframe, mật độ nội dung form | Dùng dữ liệu giả định, ghi rõ "dữ liệu mẫu" trong mọi frame |
| Q9 | Có cần chế độ tablet khác biệt (2 cột: danh sách + chi tiết) hay chỉ phóng to giao diện điện thoại? | brief §3 (responsive phone + tablet) — chưa nêu chi tiết | Wireframe, layout | MVP: 1 cột cho điện thoại; tablet chỉ phóng to, không dựng layout riêng |

*Đã loại khỏi danh sách: brief §12.6 (nội dung ẩn với bệnh nhân) và §12.7 (tên app/bundle id) — thuộc Patient App / vận hành store, không ảnh hưởng UX Staff App.*

---

## Handoff cho UX Architect

1. **Ưu tiên màn hình theo 3 lô:** Lô 1 — Đăng nhập → Dashboard → Danh sách KH → Chi tiết KH (8 tab) → Lịch hẹn hôm nay → Đặt lịch (grid 3 cột). Lô 2 — Worklist CSKH → Danh sách chờ khám → Khám bệnh (form tối giản + lưu nháp) → Kê đơn → Chỉ định dịch vụ. Lô 3 — Tra cứu bệnh án → Chi tiết bệnh án (trạng thái ký) → Tải PDF → Thanh toán chỉ xem.
2. **Rủi ro UX lớn nhất #1 — "Desktop thu nhỏ":** ép 8 nhóm thông tin hồ sơ + 5 trường bệnh án vào mobile sẽ tạo màn hình dày đặc, không thao tác được một tay. Cần cắt theo **chỉ xem là mặc định, chỉ 1–2 action chính mỗi màn**.
3. **Rủi ro #2 — mất dữ liệu khi mất mạng:** form khám và đặt lịch phải có **trạng thái Nháp / Chưa đồng bộ** hiển thị thật rõ, khác hoàn toàn với "Đã lưu". Đây là chỗ dễ gây mất niềm tin nhất.
4. **Rủi ro #3 — trạng thái ký bệnh án bị hiểu sai:** bác sỹ có thể tưởng "đã xong" khi mới chuyển "chờ ký". Trạng thái ký phải là **thành phần hạng nhất**, không phải nhãn phụ.
5. **Rủi ro #4 — lễ tân mất thu tiền nhanh trong MVP:** phải nói rõ giới hạn ("thu tiền tại quầy") để không ai thiết kế lối tắt thanh toán và để người dùng không kỳ vọng sai.
6. **Rủi ro #5 — grid giờ chạm sai:** 3 cột trên máy nhỏ dễ rơi dưới 44pt; mọi slot kín phải có **nhãn lý do**, không chỉ làm mờ.
7. **Phụ thuộc cần chốt trước khi dựng Lô 1:** Q5 (phân quyền → tab bar & Dashboard) và Q4 (trạng thái chờ duyệt). Q6/Q7 ảnh hưởng Lô 2–3, chốt trước khi sang lô tương ứng.
