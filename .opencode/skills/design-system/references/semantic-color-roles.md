# Màu ngữ nghĩa — 6 nhóm nghĩa · Soft Tint · 10% accent · 3 cấp chữ

> **Vai trò:** nguồn chuẩn duy nhất cho **ánh xạ nghĩa nghiệp vụ → token màu** và cho **liều lượng màu** trên một màn.
> **Không thay thế:** `contrast-adaptive-color.md` (toán tương phản · 3 nhóm nền · 5 state · adaptive color) và **DS của file** (tên token, giá trị, mode).
> **Được gọi từ:** `design-router` (§Bảng tra) · `figma-designer` (§Color) · `ui-designer` (§Nguyên tắc) · `ui-audit` (nhóm 5) · Gate 4.

**Thứ tự thẩm quyền:** DS của file → file này → skill. File này chỉ nói **nghĩa nào dùng nhóm token nào**, không định nghĩa lại hex.

---

## 0. Luật

1. **Màu là ngữ nghĩa, không phải trang trí.** Mỗi màu trên màn phải trả lời được: "nó đang nói điều gì?" — nếu không trả lời được thì bỏ.
2. **1 nghĩa → 1 nhóm token → 1 nhóm component.** Agent không tự chọn màu theo cảm tính, không tự pha màu mới.
3. **Không dùng màu làm tín hiệu duy nhất** — luôn kèm chữ (`R` / `W` / `RW` / `-`) hoặc hình dạng icon khác nhau.
4. **Thiếu family → Handoff `ui-design-system`.** Không lấy primitive, không lấy `Tag` của màu khác để vá nghĩa.
5. **Nền mờ — chữ đậm.** Nhãn trạng thái nhỏ luôn là tint (nền nhạt + chữ đậm + viền), không phải khối màu đặc.

---

## 1. Sáu nhóm nghĩa

| # | Nghĩa | Dùng cho | Nền / chữ / viền | Component | Cấm |
|---|---|---|---|---|---|
| 1 | **Success · Full access** | quyền đầy đủ `RW` · đã duyệt · hoàn thành · có quyền ghi | `Alert/Success/Background Subtle` + `Alert/Success/Text` + `Alert/Success/Border` (khối) · `Status/Success/*` (chip) | `Tag` `Color=Green` | Không dùng để báo "thành công" cho hành động chưa xảy ra; không thay `Brand` cho CTA |
| 2 | **Info · Primary action** | quyền chỉ xem `R` · điều hướng chính · tab đang chọn · link | `Alert/Info/*` + `Status/Info/*` | `Tag` `Color=Blue` · `Text/*` cho link | Không dùng Info cho "đã duyệt" (đó là Success) |
| 3 | **Write · Create** | quyền ghi / tạo mới `W` | `Tag` `Color=Teal` (Soft/Filled) — **file này không có family semantic cho Teal** | `Tag` `Color=Teal` | Không tái dùng Teal cho "info"; không dùng cho nav |
| 4 | **Warning · Pending** | chờ xử lý · cảnh báo · `Chờ BA chốt` | `Alert/Warning/*` + `Status/Warning/*` | `Tag` `Color=Orange` | **Không dùng `Tag` `Color=Yellow`** (xem §2). Không dùng vàng/cam để trang trí |
| 5 | **Danger · Restricted** | lỗi hệ thống · hành động xoá · cấm truy cập nghiêm trọng | `Alert/Error/*` + `Status/Error/*` | `Tag` `Color=Red` | Không dùng đỏ cho "quá hạn nhẹ" hay nhấn thương hiệu |
| 6 | **Muted · Disabled** | không có quyền · dấu `-` · mã định danh phụ (`S-10`) · đường kẻ cấu trúc | `Text/Tertiary` · `Status/Disabled/*` · `Status/Default/*` · `Border/Subtle` | `Tag` `Color=Default` | **Không dùng `Status/Disabled/Text` cho thông tin phải đọc** (1.87:1 trên trắng) |

**Không có nhóm thứ 7.** Nếu một trạng thái không rơi vào 6 nhóm này → nó là **chữ + bậc chữ**, không phải màu mới.

---

## 2. Bốn bẫy phải biết trước khi bind (đo trên `MoRZoglm5QBEAMhABK607c`, 26/11/2026)

| Bẫy | Bằng chứng | Luật |
|---|---|---|
| **`Status/Pending/*` và `Status/Active/*` bind vào Brand (xanh lá)** | `Status/Pending/Background` Light #edf7f3 / Dark #004525 ← `Brand Primary/50` · `900`; `Status/Pending/Text` #016a39 / #8dcdaf ← `Brand Primary/700` / `300` | Token **tên đúng nhưng nghĩa sai** → cấm dùng `Pending` cho "chờ chốt". Dùng `Status/Warning/*` hoặc `Accent/Orange Subtle` |
| **`Status/Active/*` không có mode Dark** | Background #edf7f3 · Border #b8e0cd · Text #017e44 — **giống hệt Light và Dark** | Cấm làm nền chip ở Dark (khối sáng trên nền tối) |
| **`Tag` `Color=Yellow` render ra xanh lá** | `Tag/Yellow/Background` #edf7f3 (L) ← `Status/Pending/Background`; `Tag/Yellow/Text` #016a39 (L) — chính là màu brand | **Cấm tuyệt đối** `Color=Yellow` cho cảnh báo/chờ. Chỉ `Color=Orange` |
| **`Tag` `Color=Brown` lệch mode** | Light #edf7f3 (xanh lá) nhưng Dark #341a0a (nâu) ← `Brown/900` | Cấm dùng `Color=Brown` cho nghĩa |
| **`Brand/Subtle` · `Brand/Muted` · `Accent/Orange` thiếu mode Dark** | `Brand/Subtle` = #edf7f3 ở **cả hai mode**; `Brand/Muted` = #dbefe6 cả hai; `Accent/Orange` = #fbac4b cả hai | Cấm dùng làm **nền chip** ở Dark. Nền tint phải lấy `Alert/*/Background Subtle` hoặc `Status/*/Background` (có cặp 50/900). `Brand/Subtle` chỉ dùng ở Light hoặc làm nền khối có chữ brand đậm (`Brand/Pressed` #00562E → 6.15:1) |

**Hệ quả cho chữ trên nền brand-soft (Dark):** `Brand/Subtle` #edf7f3 + `Text/Primary` Dark (= `Neutral/0` @95%) ≈ **1.0:1** → không đọc được. Đã dùng `Brand/Pressed` thay thế.

---

## 3. Soft Tint Rule — nhãn trạng thái

| Kiểu `Tag` | Nền | Chữ | Cho phép |
|---|---|---|---|
| **Soft** | `Components/Tag/<Color>/Background` (tint + viền 1px) | `Components/Tag/<Color>/Text` | ✅ mặc định |
| **Filled** | cùng tint, **không viền** | cùng chữ | ✅ khi đã có khung viền bao ngoài (tránh viền lồng viền) |
| **Solid** | `Components/Tag/<Color>/Solid` (màu đặc) | `Components/Tag/OnSolid` (trắng) | ❌ **cấm** khi `Tag` mang nghĩa (Green/Blue/Teal/Orange/Red) · ✅ chỉ cho chrome không nghĩa (`Color=Default`, tab đang chọn) |

- Solid là 36/108 variant của `Tag` (`2062:96`). Đổi hết Solid **mang nghĩa** sang `Soft` (hoặc `Filled` nếu đã có viền ngoài).
- Cần 1 nhãn nổi bật → **tăng size / weight**, không tăng độ đặc của màu.
- Mỗi danh sách chỉ dùng **một kiểu** (Soft hoặc Filled) — không trộn.
- **Lằn ranh:** `Solid` + `Color=Default` (xám đậm) cho tab/mode đang chọn = chrome, không mang nghĩa → được. `Solid` + bất kỳ màu nghĩa nào = khối màu rực → cấm. Đo trên board mẫu: 12 Solid = `Legend RW`/Teal 1 · `Mode`/Teal 7 · `Tab`/Default 4 → **8 cái phải đổi** (Teal), 4 cái Tab giữ.

### 3.1 Tương phản của cặp Soft trong file — chưa đạt AA

Đo trên cặp đã resolve (Light):

| Màu | Chữ trên nền tint | Ratio | AA 4.5 (chữ 12px) |
|---|---|---|---|
| Green | `Status/Success/Text` #389e0d trên #f6ffed | **3.37** | ✗ |
| Orange | `Status/Warning/Text` #d46b08 trên #fff7e6 | **3.34** | ✗ |
| Red | `Status/Error/Text` #f5222d trên #fff1f0 | **3.71** | ✗ |
| Teal | `Components/Tag/Teal/Text` #08979c trên #e6fffb | **3.39** | ✗ |
| Blue | #0958d9 trên #e6f4ff | 5.50 | ✓ |
| Purple | #531dab trên #f9f0ff | 8.88 | ✓ |
| Default | #434341 trên #f2f2f0 | 8.85 | ✓ |

**Sửa bằng alias, không sửa component:** `Components/Tag/<Color>/Text` đang trỏ `Status/*/Text` (bậc 600/700). Trỏ sang `Alert/<Color>/Text` (bậc 700/800) là đạt:

| Nhóm | `Alert/*/Text` trên `Alert/*/Background Subtle` | Ratio |
|---|---|---|
| Success | #237804 trên #f6ffed | **5.44** |
| Warning | #ad5500 trên #fff7e6 | **4.83** |
| Error | #a8071a trên #fff1f0 | **7.04** |
| Info | #003eb3 trên #e6f4ff | **8.01** |
| Neutral | #434341 trên #f5f5f3 | **9.08** |

→ 4 alias + 1 (`Teal`, cần thêm `Alert/Teal/*` hoặc bậc `Teal/700`). **Handoff `ui-design-system`**, không override text trong instance (`fix-at-source.md`).

---

## 4. 10% Accent Rule — liều lượng màu thương hiệu

**Accent = chỉ `Brand/*`.** Màu ngữ nghĩa (`Alert/*` · `Status/*` · `Tag/*`) **không tính** vào hạn mức này — chúng đang mang thông tin, không phải trang trí.

| Ngưỡng | Cách đo |
|---|---|
| Diện tích `Brand/*` (fill + stroke) **≤ 10%** diện tích khối/màn | cộng diện tích node có paint bound `Brand/*`, chia cho `w×h` của frame |
| Số **bậc** `Brand/*` trên một màn ≤ 3 | `Brand/Default` · `Brand/Pressed` · `Brand/Subtle` — không dùng cả 6 |
| Chỉ **1** điểm accent/khối | CTA chính · tab active · role card đang chọn |

Cấm: tô `Brand` lên tiêu đề của mọi card; dùng `Brand` cho border trang trí; dùng `Brand` để đánh dấu "đã duyệt" (đó là Success).

> Khác với `visual-polish.md` §2 ("≤ 2 màu nhấn") và `figma-designer` ("one accent color"): hai câu đó nói về **màu nhấn thị giác** khi dựng từ đầu. Với màn có trạng thái nghiệp vụ, hạn mức áp cho **Brand** (≤10% diện tích), còn 6 nhóm nghĩa là **ngôn ngữ**, không phải trang trí. Ba câu này thống nhất ở chỗ: **không thêm màu thứ bảy**.

---

## 5. Ba cấp chữ

| Cấp | Token | Dùng cho | Ngưỡng |
|---|---|---|---|
| **1 — mạnh nhất** | `Text/Primary` (#1f1f1d L · `Neutral/0`@95% D) | tên màn · tiêu đề khu vực · dữ liệu chính · tên vai trò | ≥ 4.5:1 trên nền chứa nó |
| **2 — trung tính** | `Text/Secondary` (#595755 L · 70% D) | header cột bảng · nhãn nhóm · mô tả ngắn · legend | ≥ 4.5:1 (7.19 trên Surface) |
| **3 — nhạt nhất** | `Text/Tertiary` (#8c8a88 L · 50% D) | mã màn `S-xx` · chú thích phụ · mục vô hiệu hoá | **chỉ thông tin không bắt buộc đọc** |

**Ngưỡng cho cấp 3:** 3.44:1 trên `Background/Surface`, nhưng **2.94:1 trên `Background/Page`** → cấp 3 phải nằm trên Surface, hoặc đổi sang cấp 2. Cấm dùng cấp 3 cho dữ liệu phải đọc (mã lỗi, hạn dùng, số tiền).

- Dark dùng đúng 3 bậc opacity 95 / 70 / 50 của `Neutral/0`, không tự đặt opacity khác.
- Ba cấp này **không thay** bậc chữ (`Title/*` · `Body/*`) — cấp màu và bậc cỡ là hai trục độc lập, xem `ui/type-roles.md`.

---

## 6. Tương phản & không màu-only

Toán, 3 nhóm nền, 5 state, composite opacity, adaptive color → `contrast-adaptive-color.md`. File này chỉ thêm 3 luật:

1. **Cặp phải tính trên nền thực tế.** `Tag` Soft nằm trong `Card` (Surface) ≠ nằm trên `Background/Page` — tính riêng.
2. **Chữ trên nền solid thì sửa Solid, không sửa Text.** Muốn nhãn đọc được trên nền đặc → đổi bậc của Solid (600/700/800), không đổi sang chữ trắng mặc định.
3. **Không màu-only** — mỗi ô/badge trạng thái phải có:
   - ký tự nghĩa: `R` · `W` · `RW` · `-` · `?`;
   - hoặc hình dạng icon khác nhau (CheckCircle ≠ Minus ≠ Question) **và** legend ghi rõ nghĩa.

---

## 7. Áp cho board sitemap (7 vai trò)

| Phần tử | Nghĩa | Token / component |
|---|---|---|
| Ô ma trận `RW` | Full access | `Tag` Soft · `Color=Green` · text `RW` |
| Ô ma trận `R` | Chỉ xem | `Tag` Soft · `Color=Blue` · text `R` |
| Ô ma trận `W` | Ghi / tạo mới | `Tag` Soft · `Color=Teal` · text `W` |
| Ô ma trận `-` | Không có quyền | `Tag` Soft · `Color=Default` · text `-` (hoặc `Text/Tertiary`, chỉ đọc) |
| Chip `Chờ BA chốt` | Pending | `Tag` Soft · **`Color=Orange`** · icon Question — **không `Yellow`** |
| Chip đã duyệt | Approved | `Tag` Soft · `Color=Green` · icon CheckCircle |
| Mã `S-xx` cạnh tên màn | Định danh phụ | `Text/Tertiary` (trên Surface) |
| Role card đang chọn | Active | `Brand/Default` cho **1 tín hiệu** (viền trái/thanh chỉ báo), không tô nền cả card |
| Tên vai trò | Cấp 1 | `Text/Primary` |
| Tiêu đề card / section | Cấp 1 | `Text/Primary` |
| Legend | Cấp 2 | `Text/Secondary` |

### 7.1 Trạng thái board mẫu `10167:301` so với 4 luật

| Luật | Hiện tại | Kết luận |
|---|---|---|
| Soft Tint | `Soft` 54 · `Solid` 12 (Teal 8 · Default 4) | ✗ 8 chip Teal phải đổi `Soft`; 4 `Tab/Default` giữ |
| 10% accent | `Brand/*` = **0 node** (`accentAreaPct 0`, `brandStepsUsed 0`) | ✓ ngưỡng, nhưng **thiếu tín hiệu "role card đang chọn"** → thêm 1 thanh/viền `Brand/Default` |
| 3 cấp chữ | `Text/Primary` 3 · `Secondary` **26** · `Tertiary` 4 | ✗ **26 tên màn đang ở cấp 2** → đổi `Text/Primary`; 4 meta ở cấp 3 đúng |
| Màu ngữ nghĩa | `Teal` dùng cho `Mode` (7 chip) và `Legend RW` | ✗ Teal = Write/W, không phải "mode"; đổi `Mode` sang `Default`, `Legend RW` sang `Green` Soft |
| Không màu-only | ký tự `R`/`W`/`RW` + icon CheckCircle/Minus/Question | ✓ |

---

## 8. Ngưỡng kiểm (Gate 4)

| Chỉ số | Ngưỡng | Script |
|---|---|---|
| `solidSemanticTagCount` | **0** (Solid chỉ cho `Color=Default`) | `audit-semantic-colors.js` |
| `bannedColorCount` (`Yellow` · `Brown`) | **0** | cùng file |
| `rawPaintCount` trên frame màn | **0** | cùng file |
| `accentAreaPct` (`Brand/*`) | **≤ 10** | cùng file |
| `brandStepsUsed` | **≤ 3** | cùng file |
| `textLevels` (Primary/Secondary/Tertiary) | **≤ 3**, 0 text có fill thô | cùng file |
| `colorOnlyStateCount` | **0** | cùng file |
| Cặp màu đã kiểm | 3 nhóm nền × 5 state | `contrast-adaptive-color.md` §8 |

---

## 9. Handoff DS mở (kèm bằng chứng)

| # | Vấn đề | Sửa |
|---|---|---|
| 1 | `Tag/<Green\|Orange\|Red\|Teal>/Text` fail AA (3.34–3.71) | trỏ sang `Alert/<Color>/Text` → 4.83–7.04 (Teal cần thêm bậc) |
| 2 | `Status/Pending/*`, `Status/Active/*` bind `Brand Primary` | tách khỏi brand; Pending phải là Orange family |
| 3 | `Tag/Yellow/*` và `Tag/Brown/Light` render xanh lá | rebind đúng primitive, hoặc bỏ 2 màu khỏi set |
| 4 | `Brand/Subtle` · `Brand/Muted` · `Accent/Orange` thiếu value Dark | thêm mode Dark (nền tint phải đảo như `Status/*/Background`) |
| 5 | Không có family semantic cho `Teal` (Write) | thêm `Alert/Teal/*` hoặc chốt "Write chỉ dùng `Tag`" |
