# Flow Analysis — Đặt lịch hẹn (Staff App)

> Thử nghiệm skill `ux-app-audit`. Nguồn: Zocdoc iOS, flow "Making a doctor appointment".

## Flow 1 — Đặt lịch hẹn

| Trường | Nội dung |
| --- | --- |
| Chức năng | Đặt lịch hẹn cho khách tại quầy hoặc ngoài quầy |
| Flow tham khảo | Making a doctor appointment (Zocdoc, iOS) |
| Mô tả | Người dùng chọn hình thức khám và địa điểm, duyệt khung giờ trống theo ngày/tuần, rồi xác nhận đặt. Không có bước nhập thông tin bệnh nhân trong 3 màn đã chọn. |
| Điểm bắt đầu | Hồ sơ bác sỹ / nút đặt lịch |
| Điểm kết thúc | Xác nhận trong bottom sheet ("Book this appointment") |

### Trình tự màn hình

**1. Chọn hình thức + địa điểm + khung giờ** — `screenshots/01-zocdoc-appointment-select-slot.webp`

- Vai trò: gom 3 quyết định vào một màn: hình thức (In person / Video visit), địa điểm, và khung giờ.
- Chi tiết đáng chú ý: segmented control 2 lựa chọn; row địa điểm có phụ đề "1 more location"; slot là chip vàng xếp 4 cột, nhóm theo ngày; checkbox "I'm a new patient".
- Quan sát: mỗi ngày chỉ hiện tối đa 5 slot + nút "View more availability" thay vì cuộn vô hạn.
- Suy luận: giảm số quyết định bằng cách giữ context (bác sỹ, địa điểm) ngay trên đầu màn hình.

**2. Lịch theo tuần** — `screenshots/02-zocdoc-appointment-week.webp`

- Vai trò: mở rộng phạm vi thời gian khi tuần hiện tại không đủ slot.
- Chi tiết: header "8 Feb – 14 Feb" với 2 nút chuyển tuần; ngày không có slot vẫn hiện tên ngày + "No availability" (không ẩn).
- Quan sát: ngày trống chiếm chiều cao lớn, đẩy các ngày có slot xuống dưới.
- Đề xuất cho dự án: giữ cách hiển thị "ngày trống nói rõ trống", nhưng nén chiều cao để 3 ngày có slot nằm trong 1 viewport.

**3. Xác nhận trước khi đặt** — `screenshots/03-zocdoc-appointment-confirm.webp`

- Vai trò: chặn thao tác nhầm khi bác sỹ không đúng chuyên khoa mong đợi.
- Chi tiết: bottom sheet có tiêu đề câu hỏi, giải thích lý do, 1 CTA chính (vàng) + 1 CTA phụ (outline).
- Quan sát: nội dung giải thích dài nhưng vẫn đặt CTA trong tầm ngón tay.
- Suy luận: đây là "soft warning", không phải lỗi — người dùng vẫn có thể tiếp tục.

### Nhận xét UX tổng

- **Giải vấn đề bằng cách giảm bước:** không có màn "chọn ngày" riêng; ngày và giờ nằm cùng một danh sách.
- **Trạng thái trống được thiết kế, không bị bỏ qua:** "No availability" hiển thị rõ thay vì ẩn ngày.
- **Xác nhận chỉ xuất hiện khi có rủi ro** (sai chuyên khoa), không hỏi lại mọi trường hợp.

### Không nên copy

- Slot chip 4 cột với chữ 10:30am — trên màn 360dp sẽ quá nhỏ cho ngón tay; dự án cần lưới 3 cột, nhãn giờ ngắn (10:30).
- Luồng bệnh nhân tự chọn bác sỹ không khớp Staff App: lễ tân thao tác **cho khách**, cần chọn khách/dịch vụ trước và thấy cảnh báo trùng lịch của bác sỹ.
- Không copy màu vàng Zocdoc — dự án dùng brand GSV và DS riêng.

### Khác biệt bối cảnh (bắt buộc ghi)

| Zocdoc | GSV Staff App |
| --- | --- |
| Một người dùng, dữ liệu của chính họ | Nhiều vai trò, phân quyền theo chi nhánh |
| Đặt cho bản thân | Đặt hộ khách, có thể khách chưa có hồ sơ |
| Không cần kiểm soát trùng bác sỹ | Phải chặn trùng lịch bác sỹ/phòng, đồng bộ Desktop real-time |
| Không có bước duyệt | Lịch có trạng thái "Chờ xác nhận" theo BA |
