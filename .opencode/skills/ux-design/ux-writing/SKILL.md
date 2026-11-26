---
name: UX Writing
description: Viết microcopy cho từng trạng thái — CTA, label, helper, error, empty, loading, success, notification, voice & tone, câu hỏi nhạy cảm. Bắt buộc khi wireframe/spec màn có form, danh sách, luồng đặt/huỷ.
---

# UX Writing — chữ cho từng trạng thái

> **Đường dẫn:** `.opencode/skills/ux-design/ux-writing/SKILL.md` · **Nhóm:** UX Design · **Nguồn:** trích lọc từ `hueyexe/frontend-agent-skills · ux-writing-content-design` (MIT), bỏ toàn bộ phần code/ARIA.

## Khi nào dùng

- Wireframe/spec một màn **có chữ do mình viết**: form, danh sách, luồng đặt/huỷ, thông báo, onboarding.
- Review một màn đã có: chữ có nói đúng việc user vừa làm không.
- Chuẩn bị dữ liệu mẫu: mọi state phải là câu thật, không `Label`/`Text`/`Lorem`.

**Không dùng cho:** đặt tên layer (→ `ui-naming`) · cấu trúc màn (→ `ui-wireframe`) · thang chữ, style (→ DS của file).

## 0. Luật

1. **Copy là một phần của state, không phải trang trí.** Mỗi màn có 4 state → 4 bộ chữ, không dùng chung một câu.
2. **CTA gọi kết quả, không gọi thao tác**: `Đặt lịch khám`, `Xác nhận huỷ lịch`, `Lưu hồ sơ` — không `Gửi`, `OK`, `Submit`, `Click here`.
3. **Label luôn hiển thị.** Placeholder chỉ là gợi ý định dạng, **không** thay label.
4. **Error có 2 phần**: *chuyện gì* + *làm gì tiếp*. Không mã lỗi thô, không đổ lỗi cho user.
5. **Không hứa, không đoán.** Thiếu thông tin nghiệp vụ → ghi `[?]` + mã `Q-xx`, không tự viết số hotline, thời gian, chính sách.
6. **Chữ tiếng Việt đủ dấu**, không viết tắt tuỳ tiện; tên riêng/đơn vị giữ nguyên.
7. **Chỉ dùng text style có trong file.** Copy không được sinh ra style mới (→ DS của file).

## 1. Mười nhóm chữ

| Nhóm | Luật chính |
|---|---|
| **Button & link** | Động từ + đối tượng: `Xem kết quả`, `Tải hoá đơn`. Hành động không đảo ngược (xoá, gửi, thanh toán, chia sẻ) → nói rõ hậu quả ngay trong nhãn. Cặp `OK / Cancel` = cấm khi hậu quả khác nhau |
| **Form** | Label cố định; helper text cho ràng buộc lạ, ví dụ định dạng, hoặc **vì sao cần**. Không dùng ví dụ trông như dữ liệu thật đã lưu |
| **Câu hỏi nhạy cảm** | Trước khi hỏi danh tính/sức khoẻ/tài chính/vị trí: **nói lý do** bằng câu thường. Không ép lựa chọn nhị phân không cần thiết. Có `Không muốn nêu` khi hợp lý. Không dùng giọng đùa để làm mềm việc lấy dữ liệu |
| **Error & validation** | **Avoid → Explain → Resolve**: chặn lỗi bằng ràng buộc/ví dụ; nói lỗi bằng lời người; chỉ bước tiếp theo. Lỗi đặt **cạnh field**; tóm tắt đầu form chỉ khi form dài hoặc submit fail |
| **Empty state** | `Title: Chưa có [đối tượng]` · `Description: cái gì sẽ hiện ở đây / vì sao quan trọng` · `Action: việc hữu ích tiếp theo`. Không biến empty state thành quảng cáo. Không có action hữu ích → giải thích + đường quay lại |
| **Loading** | Chờ đủ lâu để user thấy → nói đang làm gì; biết trước thời lượng → nói; có thể fail → chuẩn bị đường phục hồi |
| **Success** | Xác nhận **cụ thể** việc đã xong + hệ quả (đã gửi cho ai, đã trừ tiền, đã đổi quyền). Chỉ thêm bước tiếp theo khi giúp task hiện tại. Việc nhạy cảm → không chúc mừng |
| **Notification** | Ít hơn nhưng đúng: đúng lúc, đúng người, có việc để làm. Không câu dụ tương tác. Cho điều chỉnh tần suất/tắt khi hợp lý |
| **Voice & tone** | Chốt 6 thứ: **concepts** (sản phẩm luôn nhấn gì) · **vocabulary** (dùng/tránh từ nào) · **verbosity** (dài ngắn theo state) · **grammar** (câu, ngôi, thì) · **punctuation** (dấu, viết hoa) · **tone shifts** (lỗi, pháp lý, riêng tư, onboarding, lúc căng thẳng) |
| **Editing** | 4 lượt: **Purposeful → Concise → Conversational → Clear**. Không rút gọn trước khi chắc câu đang giải đúng vấn đề |

## 2. Khuôn copy (dùng nguyên, không sáng tác)

```
Empty    Chưa có lịch hẹn.
         Lịch khám sắp tới sẽ hiện ở đây.
         [ Đặt lịch khám ]

Error    Không đặt được lịch.          ← chuyện gì
         Kiểm tra kết nối và thử lại.  ← làm gì tiếp

Success  Đã gửi yêu cầu đặt lịch.
         Phòng khám sẽ xác nhận trong giờ làm việc.

Sensitive  Vì sao cần số CCCD?
           Để đối chiếu hồ sơ bệnh án khi tới khám.
```

## 3. Giọng điệu

- Chốt **voice** từ nguyên tắc sản phẩm, không từ tính từ rời ("thân thiện", "chuyên nghiệp" một mình là vô nghĩa).
- Mặc định khi chưa có brand voice: **điềm tĩnh, trực tiếp, ấm nhưng không thân mật quá**.
- Ngữ cảnh y tế: câu ngắn, một ý; không viết hoa toàn bộ; không emoji trong lỗi/thông báo kết quả; không từ gây hoang mang (`nguy hiểm`, `khẩn cấp`) khi chưa có căn cứ y khoa.
- Đại từ xưng hô (Anh/Chị/Bạn/quý khách) **phải chốt với BA** — ghi `[?]` + `Q-xx` nếu chưa có; không tự chọn.

## 4. Checklist trước khi báo xong

| # | Kiểm |
|---|---|
| 1 | 0 placeholder: không còn `Label`, `Text`, `Lorem`, `Nội dung`, `Mô tả` |
| 2 | Mỗi màn có đủ chữ cho **default / empty / loading / error** (nếu áp dụng) |
| 3 | Mọi CTA là động từ + kết quả; không `OK`/`Gửi`/`Submit` |
| 4 | Mọi thông báo lỗi có 2 phần *chuyện gì + làm gì tiếp* |
| 5 | Empty state có đủ 3 dòng Title/Description/Action |
| 6 | Field nào hỏi dữ liệu nhạy cảm → có câu giải thích lý do |
| 7 | 0 câu tự bịa số liệu, thời gian, chính sách; chỗ thiếu ghi `[?] Q-xx` |
| 8 | Chữ có dấu đầy đủ, thống nhất một cách xưng hô trong cả màn |

## 5. Ranh giới

| Việc | Nơi làm |
|---|---|
| Text style, size, màu chữ | DS của file (`ds-typography` nếu cần bậc mới) |
| Cấu trúc màn, vị trí khối | `ui-wireframe` |
| Chọn surface (sheet/dialog/trang) | `ui-wireframe/references/pattern-selection.md` |
| Chấm điểm màn, severity | `ui-audit` + `references/usability-heuristics.md` |
| Tên layer, tên frame | `ui-naming` |
