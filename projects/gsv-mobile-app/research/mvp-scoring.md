# MVP Scoring — Đặt lịch hẹn

> Thử nghiệm skill `ux-app-audit`. Điểm kỹ thuật là **ước lượng sơ bộ**: chưa có tài liệu API/kiến trúc của hệ thống phòng khám.

| Flow | User | Business | Technical | MVP | Khuyến nghị | Màn hình đặt | Lý do ngắn |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Đặt lịch hẹn | 5 | 5 | 3 | **4.3** | Nên có trong MVP | B4 Lịch hẹn hôm nay → B5 Đặt lịch | Lễ tân dùng liên tục; giảm tải hotline; cần API slot trống real-time |

## A. Mong muốn của User — 5/5

- Lễ tân là vai trò có tần suất thao tác cao nhất trong ngày (brief §5, §6.1).
- Trên Desktop hiện tại, đặt lịch gắn với quầy; mobile giải đúng pain "đặt lịch khi đang ngoài quầy".
- Đường thay thế (gọi điện, về quầy) đang là nguồn tải chính cho hotline → nhu cầu thật, không phải suy diễn.

## B. Hiệu quả với doanh nghiệp — 5/5

- Tác động trực tiếp: giảm cuộc gọi đặt lịch, tăng tỉ lệ lấp khung giờ, giảm no-show nhờ xác nhận.
- Là điều kiện để các flow sau chạy (tiếp đón → khám → thu tiền).

## C. Đáp ứng kỹ thuật — 3/5 (ước lượng sơ bộ)

- Cần API đọc khung giờ trống theo bác sỹ/chi nhánh + chống trùng real-time với Desktop.
- Có ràng buộc BA: không đổi cấu trúc dữ liệu, không tạo luồng nghiệp vụ riêng cho mobile → phụ thuộc API hiện có.
- Chưa xác nhận: API slot có sẵn hay phải bổ sung; độ trễ đồng bộ. Vì vậy **không** chấm 4–5.

## Tổng điểm & quyết định

- MVP = (5 + 5 + 3) / 3 = **4.3** → thoả ngưỡng "≥ 4.0 và không tiêu chí nào ≤ 3".
- **Nên có trong MVP.**
- **Đặt tại:** B4 Lịch hẹn hôm nay → B5 Đặt lịch.
- **Phạm vi tối thiểu:** chọn khách + dịch vụ + bác sỹ → lưới giờ 3 cột theo ngày → xác nhận; hiển thị cảnh báo kín/trùng. Đổi/huỷ lịch có thể ở bước sau nếu API chưa sẵn.

## MoSCoW (chỉ flow này)

| Mức | Nội dung |
| --- | --- |
| Must | Đặt lịch mới, chọn khách/dịch vụ/bác sỹ, lưới giờ, xác nhận, trạng thái chờ duyệt |
| Should | Sửa giờ, huỷ lịch, gửi xác nhận cho khách |
| Could | Đặt tái khám 1 chạm từ lần khám gần nhất |
| Won't (lần này) | Thanh toán khi đặt, xếp hàng chờ tự động, gợi ý bác sỹ theo AI |

## Điều chưa đủ dữ liệu

- Thời lượng mặc định của một slot và khung giờ làm việc thật.
- Quy trình duyệt lịch của lễ tân (ai duyệt, bao lâu) — brief §12.4.
- Có cho phép đặt ngoài giờ làm việc / quá tải slot không.
