# Pattern selection — chọn surface & thời điểm validate

Dùng trong `ui-wireframe` khi một hành động cần "hiện ra ở đâu". Mục tiêu: **không mặc định dùng modal**, và **không giấu hành động chính sau gesture**.

Nguồn: trích lọc từ `hueyexe/frontend-agent-skills · interaction-patterns-components` + `forms-inputs-checkout` (MIT), bỏ phần component contract và code.

## 1. Bảng chọn surface

| Surface | Dùng khi | Không dùng khi | Ví dụ GSV |
|---|---|---|---|
| **Inline** (mở ngay trong khối) | 1–3 field, không rời ngữ cảnh, kết quả thấy ngay | cần che nền, cần xác nhận, nội dung dài | sửa ghi chú buổi khám · chọn số lượng |
| **Bottom sheet** | chọn từ danh sách ngắn, giữ ngữ cảnh màn dưới, mobile | cần nhập nhiều field · cần so sánh 2 nguồn | chọn giờ khám · chọn chi nhánh · chọn bác sỹ |
| **Dialog** | chặn bắt buộc, quyết định ngắn, hậu quả rõ | nội dung dài, cần scroll nhiều, cần dữ liệu phía sau | xác nhận huỷ lịch · xác nhận xoá hồ sơ |
| **Full-screen page** | nội dung dài, nhiều bước, cần back rõ ràng | thao tác 1 bước | chi tiết lịch hẹn · form đặt lịch · hồ sơ bệnh án |
| **Menu / popover** | hành động phụ, ít dùng, không phải đường chính | hành động chính hoặc dùng thường xuyên | `⋯` trên dòng lịch: sao chép, báo lỗi |

**Cấm:**
- Dialog cho mọi thứ (kể cả chọn ngày, chọn giờ, lọc).
- Giấu primary action sau long-press, swipe, hover, hoặc menu `⋯` khi không có đường thay thế thấy được.
- Tab cho nội dung không cùng cấp (dùng segmented control / chip lọc thay thế).
- Xác nhận cho việc đảo ngược được (dùng undo) và không xác nhận cho việc không đảo ngược.

## 2. Thời điểm validate

| Loại | Khi nào báo lỗi | Ghi chú |
|---|---|---|
| Field định dạng (email, SĐT, CCCD) | **blur** (rời field), không phải mỗi keystroke | tránh báo lỗi khi user còn đang gõ |
| Field bắt buộc để trống | **submit** | không báo khi vừa focus |
| Ràng buộc chéo (ngày khám < hôm nay) | ngay khi đủ dữ liệu | báo cạnh field liên quan |
| Form dài / submit thất bại | tóm tắt đầu form **+** lỗi cạnh field | tóm tắt phải bấm được tới field |
| Lỗi mạng / server | sau khi submit | giữ nguyên dữ liệu đã nhập, cho thử lại |

**Luôn giữ** dữ liệu user đã nhập khi lỗi. Không reset form. Không bắt nhập lại từ đầu.

## 3. Cấu trúc form

- **Nhóm field theo ý nghĩa**, không theo thứ tự kỹ thuật; mỗi nhóm có tiêu đề nếu > 4 field.
- **Progressive disclosure**: bước 1 = thứ bắt buộc để đi tiếp; thứ nâng cao để gần chỗ dùng.
- **Label cố định** trên field; helper text cho ràng buộc/ví dụ/lý do.
- Chỉ hỏi thông tin cần cho task hiện tại; thông tin nhạy cảm → câu giải thích lý do (→ `ux-writing`).
- Mặc định an toàn, không mặc định gây hại (không tick sẵn "nhận quảng cáo", không chọn sẵn gói đắt nhất).
- Trạng thái phải có trong wireframe: `default · focus · filled · error · disabled · loading(submit)`.

## 4. Trước khi dựng — kiểm master

Surface phải dùng component thật, không dựng tay:

1. Quét master toàn file cho `Components/Overlay/*`, `Dialog`, `Sheet`, `Menu`, `Input`, `Select`, `Button`.
2. Có master → instance + đúng property (`Size`, `State`, `Type`), theo `design-system/references/component-properties.md`.
3. Không có master → frame + token, tên `⚠ NoMaster · <vai trò>`, ghi Handoff `ui-design-system`. Không nhân bản ra nhiều chỗ.

## 5. Ngưỡng khi báo cáo

| Số | Ngưỡng |
|---|---|
| Surface chọn sai bảng §1 | 0 |
| Primary action chỉ tới được bằng gesture | 0 |
| Field báo lỗi mỗi keystroke | 0 |
| Form mất dữ liệu khi lỗi | 0 |
| Surface dựng tay trong khi có master | 0 |

## 6. Không thuộc file này

- Bố cục màn, khung, co giãn → `ui-wireframe/SKILL.md`
- Chữ trong form / lỗi → `ux-writing`
- Anatomy, variant, property của component → `ds-component-builder`
- Bảng dữ liệu → `ui-data-table`
