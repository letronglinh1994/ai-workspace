# Accessibility checklist — mobile app trong Figma

Dùng kèm `ui-audit` (nhóm điểm 5) và làm điều kiện trong spec UI. **Chỉ tiêu chí đo được trên canvas**; phần code web (ARIA, `tabindex`, `<main>`, skip link, live region) đã bị bỏ — không áp cho file thiết kế.

Nguồn: trích lọc từ `hueyexe/frontend-agent-skills · accessibility-inclusive-design` (MIT), giữ phần ngôn ngữ hình ảnh + tương tác, thêm ràng buộc mobile.

## 1. Vùng chạm

| Kiểm | Ngưỡng | Cách đo |
|---|---|---|
| Kích thước target | **≥ 40×40** — bậc `Size=Medium` của `Components/Button` (28 · 32 · **40** · 48). Hành động chính / không đảo ngược → **48** (`Size=Large`). Icon 24 vẫn phải có hit area ≥ 40 | đo frame nút/chip/icon-button, không đo glyph |
| Khoảng cách giữa 2 target | ≥ 8, không chồng vùng chạm | khoảng cách frame, không phải khoảng cách chữ |
| Target nằm trong vùng an toàn | không sát tai thỏ / thanh gesture | xem `safe area` của khung màn |
| Target nhỏ ở chỗ quan trọng | luôn ≥ 40 kể cả trong bảng dày. `Tag` (20/24) và `Table/Cell` (36) là **target nhỏ** → phải bọc vùng chạm ≥ 40 hoặc chỉ để đọc, không để bấm | `Table/Cell` có action phải đủ cao |

> **Ngưỡng lấy từ DS của file, không lấy từ chuẩn ngoài.** `Components/Button` chỉ có 4 bậc cao: **28 · 32 · 40 · 48**, không có 44. Vì thế ngưỡng đo là **40**, và 48 cho hành động chính.
> Tham chiếu ngoài (Apple HIG 44pt · Material 48dp · WCAG 2.2 AA tối thiểu 24) chỉ dùng để **biện luận khi thiết kế mới**, không dùng để nâng số ngoài DS. Muốn có 44 → thêm bậc vào `Components/Button` (Handoff `ui-design-system`), không ghi 44 vào spec.

## 2. Trạng thái không được chỉ dùng màu

- Selected / active / current tab / lỗi / bắt buộc → phải có **thêm** một tín hiệu: chữ, icon, shape, độ đậm, vị trí.
- Badge/notification không được là chấm màu trơn không nhãn.
- Disabled không được là câu trả lời duy nhất cho "vì sao không bấm được" → phải có câu giải thích (→ `ux-writing`).

## 3. Nhãn & nội dung

- Mọi input có **label hiển thị**; placeholder không thay label.
- Icon-only button phải có nhãn đọc được (trong spec ghi `accessibilityLabel`).
- Bắt buộc/không bắt buộc đánh dấu **bằng chữ hoặc ký hiệu + legend**, không chỉ bằng dấu `*` không giải thích.
- Câu ngắn, từ quen; tránh thành ngữ, chơi chữ, viết tắt nội bộ trong chữ chức năng.

## 4. Chữ & phóng to

- Chịu **zoom / text scale 200%** mà không mất chữ, không cắt nút, không chồng.
- Không đặt chữ trong ảnh không có lớp bảo vệ tương phản (panel, scrim có token).
- Line-height thoáng cho body; không căn đều 2 bên (justify) cho đoạn dài.
- Độ dài dòng đọc được; không để chữ sát 2 mép khung.

## 5. Screen reader (VoiceOver / TalkBack)

- **Thứ tự đọc = thứ tự thị giác**. Trong Figma: sắp layer theo thứ tự đọc, không để layer trang trí chen giữa.
- Ảnh trang trí: đánh dấu `decorative` (spec ghi rõ), không đọc.
- Ảnh có nghĩa: mô tả mục đích, không mô tả hình.
- Nhóm nội dung liên quan thành 1 phần tử đọc (card lịch hẹn đọc 1 lần, không 6 lần).
- Thay đổi động (loading, lỗi, thành công) phải được thông báo, không chỉ đổi màu.

## 6. Motion & thời gian

- Có đường không dùng motion cho thông tin quan trọng.
- Animation không chặn phản hồi; không tự chạy vô hạn.
- Nội dung tự ẩn (toast, banner) phải có cách xem lại.

## 7. Tương phản

Không định nghĩa lại ngưỡng ở đây. Dùng `design-system/references/contrast-adaptive-color.md`: **3 nhóm nền × 5 state**, cả Light và Dark.

## 8. Ngưỡng khi báo cáo

| Số | Ngưỡng |
|---|---|
| Target < 40×40 | 0 (trừ khi user chốt ngoại lệ + ghi lý do) |
| State chỉ phân biệt bằng màu | 0 |
| Input không có label hiển thị | 0 |
| Text không chịu được 200% (tràn/cắt) | 0 ở màn có form/danh sách |
| Ảnh có nghĩa không có mô tả trong spec | 0 |

## 9. Không thuộc file này

- Ngưỡng contrast, cặp màu, adaptive → `contrast-adaptive-color.md`
- Severity, thang điểm, verdict → `audit-rubric.md`
- Tên lỗi usability → `usability-heuristics.md`
- Chữ cụ thể → `ux-writing`
