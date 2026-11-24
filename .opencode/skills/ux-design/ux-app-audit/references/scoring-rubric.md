# MVP Scoring Rubric

Ba tiêu chí, mỗi tiêu chí 1–5. Điểm phải kèm lý do; không chấm "cho đẹp".

## A. Mong muốn của User (User Value)

| Điểm | Neo |
| --- | --- |
| 5 | Dùng hằng ngày, thay thế thao tác tốn thời gian/đi lại; thiếu nó thì app gần như vô dụng |
| 4 | Dùng vài lần/ngày hoặc mỗi ca; giảm rõ một pain point đã được nêu |
| 3 | Dùng vài lần/tuần; có đường thay thế (Desktop, điện thoại) nhưng bất tiện |
| 2 | Dùng hiếm; người dùng không chủ động tìm |
| 1 | Không thuộc công việc của vai trò; hoặc chỉ để "cho đủ bộ" |

Câu hỏi phụ: *Ai dùng? Bao lâu một lần? Đang giải bằng cách nào? Đau ở đâu?*

## B. Hiệu quả với doanh nghiệp (Business Value)

| Điểm | Neo |
| --- | --- |
| 5 | Tác động trực tiếp doanh thu/chi phí/rủi ro pháp lý; đo được (giảm cuộc gọi, giảm thất thoát, tăng tỉ lệ đến) |
| 4 | Hỗ trợ vận hành rõ rệt, gián tiếp tăng doanh thu/giảm tải |
| 3 | Cải thiện trải nghiệm nhân viên, chưa nối trực tiếp KPI |
| 2 | Lợi ích mơ hồ, khó đo |
| 1 | Không có lợi ích nghiệp vụ rõ |

## C. Đáp ứng kỹ thuật (Technical Feasibility)

Điểm cao = **dễ làm**. Nếu chưa có thông tin kiến trúc/API, ghi `ước lượng sơ bộ`.

| Điểm | Neo |
| --- | --- |
| 5 | Dùng API/dữ liệu sẵn có, UI đơn giản, không phụ thuộc thiết bị ngoài |
| 4 | Cần thêm 1 API đọc hoặc vài component mới; rủi ro thấp |
| 3 | Cần API mới/đồng bộ real-time; phụ thuộc hệ thống trung tâm |
| 2 | Phụ thuộc bên thứ ba, dữ liệu chưa sẵn, hoặc nhiều ràng buộc bảo mật |
| 1 | Không khả thi trên nền tảng (ký số USB, in ấn, phần cứng chuyên dụng) |

## Tổng điểm

`MVP = (User + Business + Technical) / 3`, làm tròn 1 chữ số thập phân.

## Quy tắc quyết định

| Điều kiện | Khuyến nghị |
| --- | --- |
| MVP ≥ 4.0 và không tiêu chí nào ≤ 3 | **Nên có trong MVP** |
| 3.2 ≤ MVP < 4.0, User ≥ 4, Technical ≥ 3 | **Nên có**, nhưng giới hạn phạm vi tối thiểu |
| 3.2 ≤ MVP < 4.0, còn lại | **Có thể triển khai sau** |
| MVP < 3.2 | **Có thể triển khai sau** hoặc **Không nên** tuỳ Business |

### Override (bắt buộc nêu lý do)

- User ≤ 2 → **Không nên đưa vào MVP**, dù tổng cao.
- Technical ≤ 2 → **Sau**, trừ khi Business = 5 và không có cách thay thế → ghi rõ rủi ro.
- Business ≤ 2 và User ≤ 3 → **Không nên**, kể cả dễ làm.

## MoSCoW

- **Must:** điểm MVP ≥ 4.0 hoặc là điều kiện để flow khác chạy (auth, dữ liệu nền).
- **Should:** 3.2–3.9, có giá trị nhưng chưa chặn.
- **Could:** 3.2–3.5 và phụ thuộc hạ tầng/phiên bản.
- **Won't (lần này):** < 3.2 hoặc Technical ≤ 2 hoặc ngoài phạm vi nghiệp vụ.

MoSCoW **không thay** ba tiêu chí; nó chỉ là cách nhóm kết quả.

## Mẫu bảng trong `mvp-scoring.md`

| Flow | User | Business | Technical | MVP | Khuyến nghị | Màn hình đặt | Lý do ngắn |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Đặt lịch hẹn | 5 | 5 | 3 | 4.3 | Nên có | Lịch hẹn hôm nay → Đặt lịch | Lễ tân dùng liên tục; cần API slot trống |
