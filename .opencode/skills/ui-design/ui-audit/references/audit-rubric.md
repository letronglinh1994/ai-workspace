# Audit rubric — thang điểm & severity

## 1. Thang điểm (25)

Mỗi nhóm 0–5. Điểm nhóm chỉ được 5 khi **không còn lỗi minor trở lên** trong nhóm đó.

| Nhóm | 5 | 3 | 1 | 0 |
|---|---|---|---|---|
| **1. Structure & hierarchy** | 1 primary action rõ, thứ bậc khối đúng, không frame rỗng, tên layer có nghĩa | thứ bậc ổn nhưng 1–2 khối mờ nhạt | nhiều khối ngang cấp, primary action không rõ | không đọc được cấu trúc |
| **2. Layout & spacing** | 100% padding/gap theo token, không overflow, cột co giãn đúng | lệch ≤ 3 chỗ nhỏ | lệch nhiều chỗ hoặc overflow nhẹ | vỡ layout |
| **3. Typography & content** | 100% text có style, ≤ 5 bậc/khối, ≤ 3 cấp màu chữ, copy thật, tiếng Việt đủ dấu | thiếu 1–2 style, vài chỗ copy yếu | nhiều text không style, placeholder | không có hệ thống chữ |
| **4. Component & consistency** | instance ratio cao, không vẽ lại thứ có sẵn, không override fill | vài chỗ vẽ tay thay component | nhiều khối tự dựng | không dùng DS |
| **5. Color, contrast, states & a11y** | 0 cặp fail, đủ state, light/dark đúng, màu đúng nghĩa (`semantic-color-roles.md`), vùng chạm ≥ 40 (chính: 48) | 1–2 cặp fail minor | nhiều cặp fail hoặc thiếu state | fail contrast hàng loạt |

Điểm tổng = cộng 5 nhóm. Ghi kèm **số lỗi theo severity** — điểm không thay thế severity.

## 2. Severity

| Mức | Định nghĩa | Ví dụ |
|---|---|---|
| **blocker** | Không ship được: sai nghiệp vụ, không đọc được, vi phạm accessibility chặn dùng | chữ trắng trên nền trắng; nút chính không có state disabled khi hành động phá huỷ; sai token thương hiệu |
| **major** | Sai rõ, người dùng thấy ngay, phải sửa trước khi bàn giao | contrast text 4.17:1; spacing lệch 8px so với token; text thiếu style |
| **minor** | Nên sửa, không chặn | 1 khung rỗng; tên layer `Frame 123`; copy chưa tối ưu |
| **nit** | Tuỳ, ghi nhận | lệch 1px do làm tròn; thứ tự property trong panel |

Quy tắc gán: nếu cùng một lỗi xuất hiện ở nhiều node → **1 dòng**, ghi `n node` + đếm, không tạo n dòng.

## 3. Verdict

| Điều kiện | Verdict |
|---|---|
| Có ≥ 1 `blocker` | **FAIL** |
| Không blocker, nhưng có `major` hoặc điểm < 18 | **PASS có điều kiện** |
| Không blocker/major và điểm ≥ 18 | **PASS** |

Điểm cao không cứu được blocker. Điểm thấp nhưng toàn `nit` vẫn có thể PASS có điều kiện — ghi rõ lý do.

## 4. Mẫu dòng lỗi

```
| 3 | major | Contrast | page Button · 8319:321 | chữ trắng trên Brand/Default | 4.17:1 < 4.5 | dùng nền bậc 600 cho CTA chữ nhỏ | ui-design-system |
```

Yêu cầu từng cột: số đo cụ thể · đề xuất tối thiểu · owner xác định. Thiếu 1 trong 3 → chưa được ghi vào báo cáo.

## 5. Ngoài phạm vi

Ghi riêng, **không tính điểm, không tính severity**:

- ảnh/illustration nhiều màu (icon cờ, ảnh chụp)
- chart vẽ tay bằng toạ độ tuyệt đối
- fill nằm **bên trong** instance (thuộc component master, không phải màn hình)
- page tài liệu (audit bằng `ds-component-documentation`, không phải screen audit)
