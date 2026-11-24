# Brand Guideline — <Tên dự án>

> **Một trang, để duyệt.** Tài liệu trực quan xem nhận diện thương hiệu trước khi rebrand Design System.
> Không phải Brand Strategy, không phải tài liệu phân tích. Không có số liệu thì để trống hoặc `TBD`.

| Trường | Giá trị |
|---|---|
| Dự án / slug | `TBD` |
| Người lập | `TBD` |
| Ngày | `TBD` |
| Trạng thái | `Draft` / `Chờ duyệt` / `Đã duyệt` |
| Người duyệt | `TBD` |

**Quy ước**

- Mã màu phải là HEX chính xác; không ghi "xanh lá", "đỏ đô".
- Thiếu dữ liệu → để trống hoặc `TBD`. **Không** tự tạo màu, font, logo, thông số.
- Agent được **đề xuất** nhưng phải ghi rõ `[Đề xuất]` và chờ người dùng xác nhận.
- Mọi giá trị dưới đây sau khi duyệt là căn cứ mapping token cho Project Design System.

---

## 0. Bố cục một trang (tham chiếu)

Khi dựng bản trực quan (Figma/PDF), xếp theo lưới dưới đây — mật độ dày, đọc theo cột:

```
┌──────────────────────────────────────────────────────────────────────┐
│  LOGO        Tên thương hiệu                        Nhóm / phiên bản │
├───────────────────────────────────┬──────────────────────────────────┤
│  2. Primary colors                │  5. Typography                   │
│     ▢ ▢ ▢   (tên + HEX)           │     Font family · weights        │
│                                   │     Display / Heading / Title    │
│  3. Grays / Neutral               │     Body / Caption               │
│     ▢▢▢▢▢  (00 → 1000)            │                                  │
│                                   │  6. Text combinations            │
│  4. Semantic colors               │     Heading + Subheading         │
│     Success · Warning             │     Body + Caption               │
│     Error · Info                  │                                  │
├───────────────────────────────────┴──────────────────────────────────┤
│  7. UI Style: Button · Input · Card · Radius · Shadow · Spacing      │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 1. Brand Header

| Trường | Nội dung | Ghi chú |
|---|---|---|
| Logo chính (file/link) | `TBD` | Vector, nền trong suốt |
| Logo đảo sáng / tối | `TBD` | Bản dùng trên nền tối nếu có |
| Icon / mark | `TBD` | |
| Tên thương hiệu | `TBD` | Viết đúng như trên logo |
| Tên viết tắt | `TBD` | |
| Tagline | `TBD` | Để trống nếu không dùng |
| Khoảng trống an toàn | `TBD` | Tính theo chiều cao chữ cái logo |

## 2. Primary Colors

> 3–5 màu chủ đạo. Mỗi màu nên có ramp riêng khi triển khai token.

| # | Tên màu | HEX | Vai trò | Dùng cho | Chữ trên nền |
|---|---|---|---|---|---|
| 1 | `TBD` | `#RRGGBB` | Primary | Nút chính, liên kết, nhấn | Trắng / Đen |
| 2 | `TBD` | `#RRGGBB` | Secondary | Hỗ trợ, nền phụ | |
| 3 | `TBD` | `#RRGGBB` | Accent | Điểm nhấn nhỏ, badge | |
| 4 | `TBD` | `#RRGGBB` | Background | Nền trang | |
| 5 | `TBD` | `#RRGGBB` | Surface | Nền card, khối | |

## 3. Grays / Neutral

> Dải trung tính dùng cho chữ, viền, nền. Giữ thứ tự từ sáng đến tối.

| Bậc | Tên | HEX | Dùng cho |
|---|---|---|---|
| 00 | `TBD` | `#RRGGBB` | Nền sáng nhất |
| 50 | `TBD` | `#RRGGBB` | Nền trang |
| 100 | `TBD` | `#RRGGBB` | Nền khối |
| 200 | `TBD` | `#RRGGBB` | Viền nhẹ |
| 300 | `TBD` | `#RRGGBB` | Viền |
| 500 | `TBD` | `#RRGGBB` | Chữ phụ |
| 700 | `TBD` | `#RRGGBB` | Chữ chính |
| 900 | `TBD` | `#RRGGBB` | Tiêu đề |
| 1000 | `TBD` | `#RRGGBB` | Đen nhất |

## 4. Semantic Colors

| Trạng thái | Solid | Nền nhạt (subtle) | Chữ trên nền | Ghi chú |
|---|---|---|---|---|
| Success | `#RRGGBB` | `#RRGGBB` | | Hoàn tất, hợp lệ |
| Warning | `#RRGGBB` | `#RRGGBB` | | Cảnh báo, sắp hết |
| Error | `#RRGGBB` | `#RRGGBB` | | Lỗi, không hợp lệ |
| Info | `#RRGGBB` | `#RRGGBB` | | Thông tin, hướng dẫn |

## 5. Typography

### 5.1 Font family

| Vai trò | Font | Nguồn / license | Fallback |
|---|---|---|---|
| Chính | `TBD` | `TBD` | `TBD` |
| Phụ (nếu có) | `TBD` | `TBD` | `TBD` |

### 5.2 Weight sử dụng

`TBD` — ví dụ: 400 · 500 · 600 · 700 (chỉ liệt kê weight thực có).

### 5.3 Thang chữ

| Cấp | Token | Size | Line-height | Letter-spacing | Weight | Dùng cho |
|---|---|---|---|---|---|---|
| Display | `Title/display-xl` | `TBD` | `TBD` | `TBD` | `TBD` | Hero, số liệu lớn |
| Heading | `Title/title-lg` | `TBD` | `TBD` | `TBD` | `TBD` | Tiêu đề trang |
| Title | `Title/title-md` | `TBD` | `TBD` | `TBD` | `TBD` | Tiêu đề khối |
| Body | `Body/body-M 400` | `TBD` | `TBD` | `TBD` | `TBD` | Nội dung chính |
| Body nhỏ | `Body/body-S 400` | `TBD` | `TBD` | `TBD` | `TBD` | Nội dung phụ |
| Caption | `caption` | `TBD` | `TBD` | `TBD` | `TBD` | Nhãn, metadata |

> Tên token ở cột 2 là **gợi ý** của My Design System; nếu thương hiệu cần bậc khác thì ghi bậc mới + lý do, không tự đổi tên bậc cũ.

## 6. Text Combinations

> Mẫu hiển thị để duyệt phân cấp. Thay nội dung mẫu bằng câu thật của sản phẩm.

```
Heading        — <Tên thương hiệu> mang đến <giá trị> cho <khách hàng>
Subheading     — <Một câu mô tả ngắn, 1 dòng>
Body           — <2–3 câu nội dung thật, không dùng Lorem ipsum>
Caption        — <Nhãn nhỏ: cập nhật 2 giờ trước · 24 buổi còn lại>
```

| Cấp | Style token | Nội dung mẫu | Ghi chú |
|---|---|---|---|
| Heading | `TBD` | `TBD` | Tối đa 1 dòng trên mobile |
| Subheading | `TBD` | `TBD` | |
| Body | `TBD` | `TBD` | |
| Caption | `TBD` | `TBD` | |

## 7. UI Style

### 7.1 Button

| Loại | Fill | Chữ | Viền | Cao | Padding-x | Radius |
|---|---|---|---|---|---|---|
| Primary | `TBD` | `TBD` | — | `TBD` | `TBD` | `TBD` |
| Secondary | `TBD` | `TBD` | `TBD` | `TBD` | `TBD` | `TBD` |
| Ghost | trong suốt | `TBD` | — | `TBD` | `TBD` | `TBD` |
| Destructive | `TBD` | `TBD` | — | `TBD` | `TBD` | `TBD` |

### 7.2 Input

| Trường | Giá trị |
|---|---|
| Cao | `TBD` |
| Padding | `TBD` |
| Radius | `TBD` |
| Viền default / focus / error | `TBD` |
| Nền | `TBD` |

### 7.3 Card

| Trường | Giá trị |
|---|---|
| Nền | `TBD` |
| Viền | `TBD` |
| Radius | `TBD` |
| Padding | `TBD` |
| Shadow | `TBD` hoặc "không dùng" |

### 7.4 Radius scale

| Token | Giá trị | Dùng cho |
|---|---|---|
| `radius/sm` | `TBD` | Input, badge |
| `radius/md` | `TBD` | Button, card nhỏ |
| `radius/lg` | `TBD` | Card, dialog |
| `radius/full` | `9999` | Avatar, pill |

### 7.5 Shadow / Elevation

| Token | Giá trị | Dùng cho |
|---|---|---|
| `shadow/sm` | `TBD` | Card nổi nhẹ |
| `shadow/md` | `TBD` | Dropdown, popover |
| `shadow/lg` | `TBD` | Dialog |

### 7.6 Spacing (nếu có)

`TBD` — thang dùng thực tế: 0 · 2 · 4 · 8 · 12 · 16 · 24 · 32 · 40 · 48 · 64.

---

## Duyệt

- [ ] Logo và tên thương hiệu đúng.
- [ ] Mọi mã màu là HEX, không có ô trống ở Primary Colors.
- [ ] Font có license và đủ dấu tiếng Việt.
- [ ] Thang chữ và 4 cấp text combinations đã duyệt.
- [ ] UI Style đủ Button · Input · Card · Radius.
- [ ] Ô `TBD` đã được chấp nhận hoặc bổ sung.

| Kết luận | Người duyệt | Ngày |
|---|---|---|
| `Chờ duyệt` / `Đã duyệt` / `Cần sửa` | `TBD` | `TBD` |

> Chưa `Đã duyệt` → **không** bắt đầu mapping token hoặc sửa Figma.
