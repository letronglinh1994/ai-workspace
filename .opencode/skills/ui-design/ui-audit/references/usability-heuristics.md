# Usability heuristics — từ vựng để gọi tên lỗi

Dùng kèm `ui-audit` (chế độ A — screen audit). File này **không định nghĩa lại thang điểm**; nó chỉ cấp **tên lỗi** để mỗi điểm trừ trong `audit-rubric.md` có lý do đọc được.

Nguồn: trích lọc từ `hueyexe/frontend-agent-skills · ux-usability-foundations` (MIT).

## 1. Bảy nhóm

| # | Heuristic | Câu hỏi kiểm | Lỗi điển hình |
|---|---|---|---|
| H1 | **Rõ ràng & quét mắt** | Mục đích màn có hiện ra ở heading + primary action không? | 2 khối ngang cấp, không biết bấm đâu; CTA `Gửi` |
| H2 | **Affordance & signifier** | Thứ bấm được có trông bấm được? Distinction link/nút/selected/disabled/cell tĩnh còn giữ? | Dòng lịch hẹn phẳng lì, không chevron; action chính giấu sau long-press |
| H3 | **Lựa chọn & progressive disclosure** | Có bắt quyết định nhiều thứ cùng lúc? | 12 field 1 màn thay vì 2 bước; mặc định không an toàn |
| H4 | **Feedback & state** | Có thấy vừa xảy ra gì, đang chờ gì, đang chọn gì? | Không có loading; không thấy "chưa đồng bộ"; mất trạng thái filter khi back |
| H5 | **Lỗi & phục hồi** | Sai thì có cứu được không? | Xoá input khi lỗi; không undo; bắt làm lại từ đầu |
| H6 | **Điều hướng & định vị** | Đang ở đâu, về đâu, quay lại thế nào? | Tab dùng cho thứ không cùng cấp; giấu tab chính vào "More"; back mất scroll/filter |
| H7 | **Học & ghi nhớ** | Có bắt nhớ thứ máy làm được? | Bắt nhớ mã lịch hẹn; help chỉ có lần đầu, không có empty-state guidance |

Nguyên tắc gốc: **recognition > recall** · **undo cho việc đảo được, confirm cho việc không đảo được** · **native control trước custom** · **không dùng gesture/hover làm đường duy nhất** · **giữ dữ liệu user đã nhập**.

## 2. Map heuristic → nhóm điểm rubric

| Nhóm điểm (`audit-rubric.md`) | Heuristic thường dùng |
|---|---|
| 1. Structure & hierarchy | H1, H3, H6 |
| 2. Layout & spacing | H2 (khoảng cách giữa target), H3 |
| 3. Typography & content | H1, H7 (nhãn dễ hiểu, không bắt nhớ) |
| 4. Component & consistency | H2, H4 |
| 5. Color, contrast, states & a11y | H4, H5 + `a11y-checklist.md` |

Một lỗi có thể chạm 2 nhóm → ghi vào nhóm **nặng hơn**, không trừ 2 lần.

## 3. Mẫu dòng lỗi

```
H5 · errors & recovery · 10167:301 `Row/Screen · B4 Đặt lịch` · major
Huỷ lịch không có confirm và không có undo → user mất lịch do chạm nhầm.
Sửa: dialog xác nhận + `Hoàn tác` trong toast 5s.
```

Bắt buộc: `heuristic · node id + tên layer · severity · mô tả hệ quả · bước sửa tối thiểu`.

## 4. Ngưỡng khi báo cáo

| Số | Ngưỡng |
|---|---|
| Lỗi **không gắn heuristic** | 0 — mỗi lỗi phải có mã `H1…H7` |
| Heuristic dùng 2 lần cho cùng một node | 0 — gộp thành 1 dòng |
| Lỗi có heuristic nhưng không có node id | 0 |
| Đề xuất "redesign lại" | 0 — chỉ bước sửa tối thiểu |

## 5. Không thuộc file này

- Thang điểm, severity, verdict → `ui-audit/references/audit-rubric.md`
- Ngưỡng contrast, 3 nhóm nền → `design-system/references/contrast-adaptive-color.md`
- Touch target, focus, zoom, screen reader → `a11y-checklist.md`
- Chữ cụ thể (CTA, empty, error) → `ux-writing`
