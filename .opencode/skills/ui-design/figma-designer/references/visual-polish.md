# Visual polish — làm đẹp trong hệ, không thêm token

Dùng sau khi bố cục đã đúng và đã chạy các audit. File này **chỉ chứa sửa quang học + tiết chế**, không tạo giá trị thiết kế mới.

Nguồn: trích §*Finishing details* + bài test grayscale từ `hueyexe/frontend-agent-skills · ui-visual-composition` (MIT). **Không** lấy các phần surface/shadow/gradient/shade của skill đó — xem §4.

## 0. Luật

1. **Đẹp đến từ bậc, nhịp, tương phản, tiết chế** — không từ thêm màu, thêm nền, thêm shadow.
2. **Test grayscale trước khi bật màu**: chụp màn ở grayscale, nếu thứ bậc vẫn đọc được thì màu chỉ đang *nhấn*, không đang *gánh*. Ngược lại = sửa hierarchy, không thêm màu.
3. Mọi giá trị lấy từ token/style **có sẵn** trong file. Thiếu → Handoff `ui-design-system`, không tự đặt số.
4. Không dùng file này để biện minh cho trang trí. Không cải thiện hierarchy / đọc / tương phản / đúng ngữ cảnh → bỏ.

## 1. Tám sửa quang học (làm sau cùng, từng cái một)

| # | Sửa | Cách làm | Token được phép |
|---|---|---|---|
| 1 | **Heading quá thoáng** | giảm line-height của title lớn (title nhiều dòng nhìn rời rạc) | text style có sẵn; không set tay |
| 2 | **Icon lệch trục chữ** | icon phải thẳng tâm quang học với dòng chữ đầu, không theo hộp text | parent `counterAxisAlignItems`; không dịch tay từng icon |
| 3 | **Selected/current chưa rõ** | thêm tín hiệu thứ 2 (đậm, thanh chỉ báo, icon) chứ không tăng màu | `Text/*`, `Border/*` có sẵn |
| 4 | **Radius lệch nhau** | cùng cấp bậc → cùng radius; card ≠ chip ≠ input là do vai trò, không do cảm tính | `Radius/*` |
| 5 | **Tương phản surface chưa đủ** | đổi sang bậc surface khác có sẵn, không tự tạo màu | `Background/*` |
| 6 | **Nhiễu viền** | bỏ viền nếu khoảng trắng/nền đã tách được khối | — (xoá, không thêm) |
| 7 | **Focus ring thiếu** | 2px ngoài, đủ 3:1 với nền kề | effect style `*/focus*` có sẵn |
| 8 | **Empty state vô hồn** | thêm câu giải thích + 1 action (→ `ux-writing`) | chữ, không hình mới |

Mỗi lần chỉ sửa **một** nhóm, chụp lại, rồi sang nhóm sau. Sửa 8 thứ cùng lúc = không biết cái nào có tác dụng.

## 2. Năm đòn bẩy đẹp trong hệ (đo được)

| Đòn | Ngưỡng nội bộ | Vì sao |
|---|---|---|
| **Bậc chữ mỗi khối** | ≤ 5 bậc | nhiều bậc = mắt không biết đâu là chính |
| **Cấp màu chữ** | ≤ 3 (`Text/Primary` · `Secondary` · `Tertiary`) | cấp 3 chỉ cho thông tin không bắt buộc đọc — `semantic-color-roles.md` §5 |
| **Bậc spacing mỗi khối** | ≤ 3 bậc | nhịp đều đọc sạch hơn nhịp ngẫu nhiên |
| **Màu nhấn (Brand)** | ≤ 10% diện tích khối · ≤ 3 bậc `Brand/*` · 1 điểm/khối | màu thương hiệu là *nhấn*, không phải nền. Màu **ngữ nghĩa** (`Alert/*`, `Status/*`, `Tag/*`) không tính vào hạn mức này — xem `design-system/references/semantic-color-roles.md` §4 |
| **Gap phân cấp** | gap giữa section = 2× gap trong card | khoảng trắng là công cụ nhóm, rẻ hơn viền |
| **Đồng nhất quang học** | 1 weight icon · 1 radius/cấp · 1 độ dày viền | lệch nhỏ bị mắt đọc là lỗi |

Ngưỡng này là **quy ước nội bộ**, không phải chuẩn DS. Vượt ngưỡng phải ghi lý do trong báo cáo.

## 3. Test trước khi báo xong

| Test | Đạt khi |
|---|---|
| Grayscale | nhìn bản xám vẫn biết: đâu là tiêu đề, đâu là nội dung, đâu bấm được |
| Nhắm mắt 3 giây | mở màn, nhìn 3 giây, kể được màn này để làm gì |
| Bỏ 1 thứ | bỏ từng viền/nền/màu trang trí — nếu không mất thông tin thì bỏ luôn |
| 200% text | phóng to chữ không tràn, không cắt nút |

## 4. Cấm (đây là phần đã bị bác)

| Cấm | Vì sao |
|---|---|
| Thêm shadow/elevation ngoài effect style có sẵn | sinh giá trị thô, lệch DS |
| Gradient nền, scrim gradient tuỳ ý | `figma-designer` cấm background gradient; scrim phải là token overlay |
| Thêm bậc màu ("cần thêm shade") | hệ token thứ hai; thiếu → Handoff `ui-design-system` |
| Nền lồng trong nền để "tạo depth" | vi phạm `background-and-clipping.md` (`maxBgDepth ≤ 1`) |
| Bật `clipsContent` để "cho gọn" | cắt component `strokeAlign = OUTSIDE` |
| Đổi style/token trên instance để chữa màn | sửa ở master (`fix-at-source.md`) |

## 5. Mẫu báo cáo (5 dòng)

```
Observation:  tiêu đề card và meta cùng cỡ, cùng đậm.
Effect:       mắt không phân được cấp; user quét chậm, không thấy tên vai trò.
Recommendation: title dùng `Title/title-md`, meta xuống `Body/body-S`.
Reason:       hierarchy bằng bậc có sẵn, không thêm màu.
Tradeoff:     nếu card hẹp < 320, title-md xuống title-sm để không xuống 3 dòng.
```

## 6. Không thuộc file này

- Nền, clip, `maxBgDepth` → `design-system/references/background-and-clipping.md`
- Màu ngữ nghĩa, Soft Tint, 10% accent, 3 cấp chữ → `design-system/references/semantic-color-roles.md`
- Property icon/variant → `design-system/references/component-properties.md`
- Thang chữ, line-height, tracking → `ds-typography` hoặc text style của file
- Chấm điểm, severity → `ui-audit`
- Chữ cụ thể → `ux-writing`
