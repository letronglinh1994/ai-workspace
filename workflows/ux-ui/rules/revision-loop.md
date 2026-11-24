# Revision Loop

## 1. Khi nào tạo Revision Task

- Gate trả REVISE; hoặc
- Agent báo xong nhưng thiếu output bắt buộc của node.

Revision Task ghi bằng `templates/revision-task.md`, lưu tại `projects/<slug>/review/revisions/<date>-<node>.md`.

## 2. Nội dung bắt buộc

- Node trả về + agent nhận.
- Danh sách lỗi: `id · mức · file/node · mô tả · cách sửa tối thiểu`.
- Tiêu chí đạt lại (đúng bằng `success_criteria` của node).
- Lượt hiện tại / tối đa.

## 3. Giới hạn

| Gate | Tối đa | Hết lượt |
|---|---|---|
| P01-04 | 2 | ESCALATE → Human Approval |
| P02-07 | 2 | ESCALATE |
| P03-10 | 2 | ESCALATE |
| P04-14 | 2 | ESCALATE |
| P05-16 | 1 | báo user, không tự lặp |
| P05-18 | 3 | dừng, báo user |

Bộ đếm lưu trong run state. Không reset bộ đếm khi đổi agent; chỉ reset khi user yêu cầu rõ.

## 4. Chống lặp vô hạn

- Mỗi revision phải **giảm** số lỗi; nếu sau 1 lượt số lỗi không đổi → ESCALATE ngay, không chờ hết cap.
- Không revision một node bằng cách mở rộng phạm vi (thêm màn/token mới) khi lỗi gốc chưa sửa.
- Revision không được tạo output mới ngoài `node.output`.

## 5. Sau khi sửa

1. Agent trả: đã sửa gì · trước → sau · bằng chứng.
2. Orchestrator chấm lại **chỉ tiêu chí fail**, không chấm lại toàn bộ nếu không liên quan.
3. PASS → đi `pass`; còn lỗi → tăng bộ đếm, lặp hoặc ESCALATE.
