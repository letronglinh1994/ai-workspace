# Brand Guideline — GSV Mobile App

> Một trang, để duyệt nhận diện trước khi rebrand Design System.
> Nguồn: token thật của file Figma `MoRZoglm5QBEAMhABK607c` (Design System của dự án). Ô nào chưa có → `TBD`.

| Trường | Giá trị |
|---|---|
| Dự án / slug | `gsv-mobile-app` |
| Người lập | Design System Agent |
| Ngày | 2026-11-24 |
| Trạng thái | `Chờ duyệt` |
| Người duyệt | `TBD` |

---

## 1. Brand Header

| Trường | Nội dung | Ghi chú |
|---|---|---|
| Logo chính (file/link) | `TBD` | Logo GSV đã đặt trên page **Brand** của Figma; chưa có file vector |
| Logo đảo sáng / tối | `TBD` | |
| Icon / mark | `TBD` | |
| Tên thương hiệu | GSV Mobile App | |
| Tên viết tắt | GSV | |
| Tagline | `TBD` | |
| Khoảng trống an toàn | `TBD` | |

## 2. Primary Colors

Ramp `Hải Vân Primary/50 → 950` (đổi tên từ `Hải Vân Yellow/*`). **Primary = bậc 500 = `#018F4D`.**

| Bậc | HEX | Vai trò |
|---|---|---|
| 50 | `#EDF7F3` | Brand/Subtle — nền nhấn rất nhạt |
| 100 | `#DBEFE6` | Brand/Muted — nền chip |
| 200 | `#B8E0CD` | Viền/focus ring |
| 300 | `#8DCDAF` | |
| 400 | `#4DB182` | Nền nhấn trên nền tối/sáng |
| **500** | **`#018F4D`** | **Brand/Default · Brand/Primary** |
| 600 | `#017E44` | Brand/Hover · viền Outline focus |
| 700 | `#016A39` | Brand/Pressed |
| 800 | `#01562E` | |
| 900 | `#004525` | |
| 950 | `#00311A` | Chữ trên nền brand-soft |

Màu phụ / nền (giữ nguyên theo DS):

| # | Tên | HEX | Vai trò |
|---|---|---|---|
| 1 | Accent/Orange | `#FBAC4B` | Accent |
| 2 | Background/Page | `#EDEDED` | Nền trang |
| 3 | Background/Surface | `#FFFFFF` | Nền khối |
| 4 | Text/Primary | `#1F1F1D` | Chữ chính |

## 3. Grays / Neutral

| Bậc | HEX | Dùng cho |
|---|---|---|
| 0 | `#FFFFFF` | Nền sáng nhất |
| 50 | `#F5F5F3` | Nền khối phụ |
| 100 | `#F2F2F0` | |
| 150 | `#EDEDED` | Nền trang |
| 200 | `#E8E6E4` | Viền nhẹ |
| 300 | `#D6D6D6` | Viền |
| 400 | `#BFBDBB` | Chữ mờ |
| 500 | `#8C8A88` | Text/Tertiary |
| 600 | `#595755` | Text/Secondary |
| 700 | `#434341` | |
| 800 | `#262624` | |
| 900 | `#1F1F1D` | Text/Primary |

## 4. Semantic Colors

| Trạng thái | Solid | Nền nhạt | Chữ |
|---|---|---|---|
| Success | `#237804` | `#D9F7BE` | `#FFFFFF` |
| Warning | `#AD5500` | `#FFE7BA` | `#FFFFFF` |
| Error | `#CF1322` | `#FFCCC7` | `#FFFFFF` |
| Info | `#0958D9` | `#BAE0FF` | `#FFFFFF` |

## 5. Typography

| Trường | Giá trị |
|---|---|
| Font chính | `Inter` |
| Font phụ | Không dùng (một typeface) |
| Weight | 400 Regular · 500 Medium · 600 Semi Bold |
| License | SIL Open Font License |
| Tiếng Việt | Có đủ dấu ở cả 3 weight |

| Cấp | Token | Size / Line-height |
|---|---|---|
| Display | `Title/display-md` | 36 / 52 |
| Heading | `Title/title-lg` | 22 / 32 |
| Title | `Title/title-md` | 18 / 28 |
| Body | `Body/body-L 400` | 16 / 24 |
| Body nhỏ | `Body/body-M 400` | 14 / 20 |
| Caption | `caption` | 12 / 16 |

## 6. Text Combinations

| Cấp | Style token | Nội dung mẫu |
|---|---|---|
| Heading | `Title/title-lg` | Đặt lịch khám trong ba bước |
| Subheading | `Title/title-sm` | Chọn cơ sở, bác sỹ và khung giờ còn trống |
| Body | `Body/body-L 400` | Hồ sơ, đơn thuốc và lịch hẹn của bạn nằm trong cùng một ứng dụng, đồng bộ với hệ thống của phòng khám. |
| Caption | `caption` | Cập nhật 2 giờ trước · 24 buổi còn lại |

## 7. UI Style

### 7.1 Button

| Loại | Nền | Chữ | Viền | Cao | Radius |
|---|---|---|---|---|---|
| Primary · Default | `#018F4D` | `#FFFFFF` | — | 40 | 8 |
| Primary · Hover | `#017E44` | `#FFFFFF` | — | 40 | 8 |
| Primary · Active | `#016A39` | `#FFFFFF` | — | 40 | 8 |
| Secondary | `#1F1F1D` | `#FFFFFF` | — | 40 | 8 |
| Outline | `#DBEFE6` | `#00311A` | `#018F4D` | 40 | 8 |
| Ghost | trong suốt | `#1F1F1D` | — | 40 | 8 |
| Destructive | `#CF1322` | `#FFFFFF` | — | 40 | 8 |

Quy tắc: **chữ và icon trên nền brand solid (500/600/700) luôn là trắng** (`Brand/On Brand`). Chữ trên nền brand soft (50/100) dùng `#00311A`.

Kích thước có sẵn trong set: 48 / 40 / 32 / 28. Padding: `TBD`.

### 7.2 Input

| Trường | Giá trị |
|---|---|
| Cao | 40 (có 32 / 28) |
| Radius | 8 |
| Viền default / focus / error | `#EBEBEB` / `#018F4D` / `#CF1322` |
| Nền | `#FFFFFF` |

### 7.3 Card

| Trường | Giá trị |
|---|---|
| Nền | `#FFFFFF` |
| Viền | `#EDEDED` |
| Radius | 12 |
| Padding | 16 |
| Shadow | `elevation/soft-card` |

### 7.4 Radius scale

| Token | Giá trị |
|---|---|
| `Radius/xs` | 4 |
| `Radius/sm` | 6 |
| `Radius/md` | 8 |
| `Radius/lg` | 12 |
| `Radius/xl` | 16 |
| `Radius/pill` | 999 |

### 7.5 Shadow / Elevation

| Token | Dùng cho |
|---|---|
| `elevation/subtle-shadow` | Card nổi nhẹ |
| `elevation/soft-card` | Card, dropdown |
| `Shadow modal` | Dialog |

### 7.6 Spacing

`Scale/xxs 4` · `xs 8` · `sm 12` · `md 16` · `lg 24` · `xl 32` · `xxl 48` · `section 96`.

---

## Duyệt

- [x] Logo và tên thương hiệu đúng.
- [x] Primary Colors đủ HEX (ramp 50–950, 500 = `#018F4D`).
- [x] Font có license và đủ dấu tiếng Việt.
- [x] Thang chữ và 4 cấp text combinations.
- [x] UI Style đủ Button · Input · Card · Radius.
- [ ] Ô `TBD` còn lại: file logo vector, tagline, padding button, shadow giá trị cụ thể.

| Kết luận | Người duyệt | Ngày |
|---|---|---|
| `Chờ duyệt` | `TBD` | `TBD` |

> Ghi chú kỹ thuật: ramp primitive đặt tên `Brand Primary/50 → 950`; mọi alias (`Brand/*`, `Components/Button/*`, `Components/Tag/*`, `Border/Focus`, `Components/Slider/*`, `Components/DatePicker/*`) tự cập nhật. Chữ/icon trên nền brand solid đã rebind về `Brand/On Brand` (trắng). Contrast: trắng trên 500 = **4.2:1** (đạt 3:1 cho UI/chữ lớn, chưa đạt 4.5:1 cho chữ nhỏ), trắng trên 600 = **5.4:1**, trắng trên 700 = **6.9:1**. Vì vậy hover/active dùng 600/700; nếu cần CTA đạt 4.5:1 cho chữ nhỏ → dùng nền 600. `#018F4D` trên trắng = **4.2:1**, đạt cho chữ ≥ 18.66px bold hoặc ≥ 24px.
