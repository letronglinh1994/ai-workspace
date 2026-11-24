# Contrast & Adaptive Color — chuẩn dùng chung

> **Vai trò:** nguồn chuẩn duy nhất cho kiểm tra tương phản và cập nhật màu khi Primary/Brand thay đổi.
> **Áp dụng cho:** mọi Design System trong workspace, cả Light và Dark mode.
> **Không thay thế:** DS của file. Nếu DS đã có ngưỡng/bảng riêng thì DS thắng; file này dùng khi DS thiếu hoặc khi cần quy trình.

**Được gọi từ:** `design-router` (§Ranh giới sở hữu) · `ds-token-builder` (§Variable-first) · `ds-component-builder` (§Token integration) · `ds-rebrand` (§Mapping màu) · `ds-dark-mode` (§Contrast targets) · agent `ui-design-system`.

---

## 1. Ba nhóm nền bắt buộc kiểm

Mọi cặp màu phải được kiểm trên **cả 3 nhóm nền**, không chỉ nền trắng:

| Nhóm | Nền đại diện | Token thường dùng |
|---|---|---|
| **Light background** | White / Surface Light | `Background/Surface`, `Background/Page`, `Neutral/0` |
| **Dark background** | Black / Surface Dark | `Background/Page` (dark), `Neutral/950`, surface nâng 1 bậc |
| **Brand background** | Primary / Primary Solid | `Brand/Default`, `Brand/Hover`, `Brand/Pressed` (500/600/700) |

Quy tắc: một cặp màu "đạt" chỉ khi đạt trên **nền thực tế nó xuất hiện**. Cùng một token chữ có thể đạt trên nền sáng nhưng fail trên nền brand — phải kiểm riêng.

## 2. Thành phần phải kiểm

| Thành phần | Cặp cần kiểm |
|---|---|
| Text | chữ ↔ nền chứa nó (kể cả nền brand-soft) |
| Icon | icon chức năng ↔ nền; icon trang trí không tính |
| Border | viền ↔ nền hai bên (đặc biệt viền input, viền button, viền focus) |
| Button | foreground ↔ background từng state; viền ↔ nền kề |
| Input | chữ nhập, placeholder, label, viền default/focus/error, nền |
| Badge / Tag | chữ ↔ nền badge; viền ↔ nền trang |
| Tabs | chữ active/inactive, indicator ↔ nền, icon |
| Interactive components | checkbox, radio, switch, slider, pagination, stepper — mọi phần mang nghĩa |

## 3. Ngưỡng — WCAG 2.2 AA

| Vai trò | Ngưỡng |
|---|---|
| Normal text (< 24px, hoặc < 18.66px bold) | **≥ 4.5:1** |
| Large text (≥ 24px, hoặc ≥ 18.66px bold) | **≥ 3:1** |
| UI component / viền tương tác (input, button, focus ring) | **≥ 3:1** |
| Meaningful icon | **≥ 3:1** |
| Text trên nền solid | **≥ 4.5:1** — ràng buộc này sửa `Solid`, không phải sửa `Text` |
| Viền trang trí (chip, divider không mang nghĩa) | ≥ 1.8:1 (mức sàn, không phải mục tiêu) |

Kiểm **riêng từng state**: `Default · Hover · Active · Focus · Disabled`. Disabled được miễn ngưỡng chữ theo WCAG nhưng vẫn phải **nhìn thấy được** (không biến mất khỏi nền) và phải khác state enabled.

## 4. Cách tính — bắt buộc

- Tính từ **sRGB**, theo công thức relative luminance chuẩn (WCAG).
- Tính trên **cặp màu đã resolve** (đi hết chuỗi alias tới primitive), không tính trên tên token.
- Nếu có **opacity**: composite trước (nền + alpha) rồi mới tính. Focus ring dạng tint mỏng phải composite với nền bên dưới.
- Gradient: kiểm ở **điểm sáng nhất** của gradient, không phải điểm tối nhất.
- Không dùng mắt thay số. Không kết luận "trông ổn".

```js
// cr() — WCAG contrast ratio từ 2 hex đã resolve
const lum = (hex) => {
  const [r, g, b] = hex.replace('#', '').match(/../g)
    .map(h => parseInt(h, 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const cr = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
```

## 5. Adaptive Color — khi đổi Primary / Brand

Khi Primary hoặc Brand Color thay đổi, agent **phải tự phân tích và cập nhật**, không chờ được nhắc. Danh sách bắt buộc:

| Nhóm variable | Việc phải làm |
|---|---|
| Primary color scale | Dựng/giữ ramp 50→950; xác định bậc 500 là `Brand/Default`; các bậc còn lại suy ra theo cùng họ màu |
| On-primary / Foreground | Tính lại foreground cho nền 500/600/700 |
| Text on brand | Chữ trên nền brand solid + chữ trên nền brand soft |
| Icon on brand | Icon trên nền brand solid; icon trang trí không cần |
| Border on brand | Viền focus/outline trên nền brand, viền button outline |
| Button foreground + background | Cả 5 state, cả Light và Dark |
| Hover / Active / Focus / Disabled | Mỗi state một cặp màu đã kiểm, không tái dùng state khác |
| Semantic liên quan | `Brand/Subtle`, `Brand/Muted`, `Alert/*` nếu brand trùng nghĩa |

### 5.1 Không mặc định chữ trắng

Không được gán `#FFFFFF` cho mọi nền Primary. Phải chọn foreground theo **màu nền thực tế**:

1. Tính `cr(#FFFFFF, background)` và `cr(shade tối nhất của ramp, background)`.
2. Chọn ứng viên **đạt ngưỡng cao hơn** cho vai trò đó (text 4.5, icon/viền 3.0).
3. Nếu cả hai không đạt → tìm shade khác trong scale hiện có (bước ramp gần nhất đạt ngưỡng).
4. Nếu scale không có shade đạt → **bổ sung variable trong đúng collection** (không tạo collection mới, không hex trực tiếp vào component).
5. Giữ nguyên màu Brand gốc nếu có thể; **không đổi màu nhận diện chỉ để đạt contrast** — đổi bậc ramp dùng cho vai trò đó trước.

Ghi lại quyết định: `background · foreground · ratio · vai trò`, để lần sau không phải suy lại.

### 5.2 Thứ tự cập nhật

```
Brand gốc (không đổi)
  → ramp 50–950 (Primitive/Colors)
  → Brand/* semantic (Default, Hover, Pressed, Subtle, On Brand)
  → Button/* và component token phụ thuộc
  → kiểm Light → kiểm Dark
  → kiểm component instance bị ảnh hưởng
```

## 6. Variable-first Correction — bắt buộc

Khi phát hiện lỗi tương phản, **tìm nguyên nhân ở variable trước**. Không sửa node bằng màu hardcode để che lỗi.

1. Xác định variable đang được dùng (resolve alias tới primitive).
2. Kiểm semantic mapping: token này có đúng vai trò không, có bị bind nhầm lớp (primitive thay semantic) không.
3. Tính màu thay thế (theo §5.1).
4. Cập nhật variable hoặc alias — **không tạo variable trùng chức năng**.
5. Kiểm lại component instance bị ảnh hưởng.
6. Kiểm **cả Light và Dark**.

Nếu lỗi nằm ở instance override chứ không ở token: ghi rõ là override, sửa ở component master, không sửa lẻ từng instance.

## 7. Báo cáo — mẫu bắt buộc

Mọi lần sửa màu phải kèm bảng:

| Background | Foreground | Contrast Ratio | Expected Ratio | Result |
|---|---|---|---|---|
| `Brand/Default` #018F4D | `Brand/On Brand` #FFFFFF | 4.17:1 | ≥ 4.5:1 (normal text) | ✗ dùng bậc 600 cho CTA chữ nhỏ |
| `Brand/600` #017E44 | `Brand/On Brand` #FFFFFF | 5.16:1 | ≥ 4.5:1 | ✓ |
| `Background/Surface` #FFFFFF | `Text/Primary` #1F1F1D | 15.4:1 | ≥ 4.5:1 | ✓ |

Kèm: danh sách token đã đổi (tên · mode · trước → sau · lý do) và số liệu verify (số variant đã quét, số cặp fail còn lại).

## 8. Checklist trước khi báo xong

- [ ] Đã kiểm đủ 3 nhóm nền: Light · Dark · Brand.
- [ ] Đã kiểm đủ thành phần: text, icon, border, button, input, badge, tabs, interactive.
- [ ] Đã kiểm đủ 5 state: Default, Hover, Active, Focus, Disabled.
- [ ] Mọi con số tính trên cặp đã resolve, có composite opacity.
- [ ] Foreground không mặc định trắng — có bảng chọn màu kèm ratio.
- [ ] Sửa ở variable/alias, không hardcode node, không tạo variable trùng.
- [ ] Không đổi màu nhận diện thương hiệu chỉ để đạt contrast.
- [ ] Đã kiểm lại component instance bị ảnh hưởng ở cả 2 mode.
- [ ] Báo cáo có bảng Background · Foreground · Ratio · Expected · Result.

## 9. Chống trùng lặp với skill khác

| Nội dung | Chủ sở hữu |
|---|---|
| Ngưỡng chi tiết cho dark mode + audit script | `ds-dark-mode` §5–6 |
| Tên/biến/alias/mode, rebind | `ds-token-builder` |
| Value dark của từng token, cách suy | `ds-dark-mode` |
| Chọn màu cho 1 component, state màu semantic | `ds-component-builder` |
| Cách audit màn hình + DS, thang điểm, severity | `ui-audit` |
| Mapping brand → semantic khi rebrand | `ds-rebrand` |
| **Ma trận 3 nền + adaptive color + variable-first** | **file này** |

Skill khác **trỏ về đây**, không chép lại ma trận 3 nền, danh sách 8 nhóm variable hay thuật toán chọn foreground.
Được phép giữ **một dòng/dòng bảng tóm tắt ngưỡng** ngay nơi dùng (agent luôn-load, checklist component) — nhưng phải khớp đúng §3; lệch số là lỗi, sửa theo file này.
