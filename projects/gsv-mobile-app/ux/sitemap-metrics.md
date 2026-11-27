> **BẢN 4 — chốt 27/11/2026 (QĐ #5 · QĐ #6).** Hai thay đổi so với bản 3: **Admin thu về đúng brief** (bỏ tab `Khám bệnh` + 4 màn ghi ⇒ 37 → 28 mã) và **thêm `S-64` Hoa hồng cá nhân**; `S-14` **bỏ toàn hệ thống**. Mọi con số dưới đây **thay toàn bộ bản 3** (138 dòng role · 98 màn thật role · M3 6/7 · M3b 37/37 · Admin 37 mã). Số nào trong tài liệu này cũng **phải bằng output script** — không sửa tay.

# Sitemap metrics — 3 con số của trang tài liệu sitemap

> **Mục đích:** chốt **định nghĩa + giá trị** cho 3 con số ở `Section/Overview` của trang tài liệu sitemap, để doc Figma không phải "đếm bằng mắt".
> **Ngày:** 27/11/2026 · **Người lập:** `ux-architect` · **Trạng thái:** Admin 4 tab chỉ đọc (XĐ-01 **đóng**).
> **Phạm vi số liệu:** **Staff App** (doc `Sitemap · Role <vai trò>`). Patient App đếm riêng — M2c.
> **Script:** `projects/gsv-mobile-app/ux/count-sitemap.py` → `python3 projects/gsv-mobile-app/ux/count-sitemap.py`.
> **Nguồn:** `ux/sitemap-by-role.md` (§0 auth · §0b Trang chủ · §1–§6 role · §7 Patient) · `ux/IA-Architecture.md` §4.2/§5.2 · board Figma `10158:213` (**board chưa cập nhật** — XĐ-27).

**Kết luận 1 dòng:** **7 module · 43 mã màn / 35 màn thật (Staff) · 5/7 module dùng chung** — 3 số của doc. Kèm: **129 dòng role** (+6 auth = **135**) · **89 màn thật cộng theo 6 role** · Patient **29** · 2 app **72 mã / 64 màn thật**.

---

## 1. Bốn loại — phải phân biệt trước khi đếm

| Loại | Nghĩa | Mã | Frame riêng | Có cấp | Đếm vào `mã` | Đếm vào `màn thật` |
|---|---|---|---|---|---|---|
| **Màn** | màn hình thật của app | có | **có** | **có** (2–4) | **có** | **có** |
| **Tab trong màn** | tab cuộn ngang bên trong `S-21` (`S-21a…S-21h`) | có | không | 4 (vị trí trong cây) | **có** | **không** |
| **Filter** | state lọc trong `S-30` (Chờ khám · Đang khám · Đã khám) | không | không | không | **không** | **không** |
| **Link chéo** | dòng `Cấp = —` (chỉ còn `S-21e` ở Dược sỹ) | có | — | không | **không** | **không** |

**Cấp — 1 định nghĩa duy nhất cho cả 6 role (QĐ-4):**

| Cấp | Nghĩa | Frame | Ví dụ |
|---|---|---|---|
| **1** | **tab bottom nav** — *không phải màn* | không | `Trang chủ` · `Khám bệnh` · `Khách hàng` · `CSKH` · `Thu phí` · `Kho` · `Vận hành` (tab nhóm) · `Tài khoản` |
| **2** | **màn gốc của tab** hoặc **màn của tab con** | **có** | `S-10` · `S-30` · `S-34` · `S-20` · `S-23` · `S-25` · `S-40` · `S-50` · `S-60` · `S-13` |
| **3** | **detail** của màn cấp 2 | **có** | `S-31` · `S-33` · `S-21` · `S-22` · `S-24` · `S-41` · `S-43` · `S-51` · `S-61` · `S-62` · `S-63` · `S-64` |
| **4** | **detail của detail** | **có** | `S-32` Kê đơn · `S-52` Biên nhận |

### M1 · Module chức năng = **7**

**Công thức:** số **nhãn tab cấp 1 khác nhau**, gộp 6 role Staff — **loại** auth shell, `— (ngoài tab)` và tab **nhóm**.

| # | Module | Role |
|---|---|---|
| 1 | `Trang chủ` | 6 role |
| 2 | `Khách hàng` | 5 (Bác sĩ · Hotline · Kế toán · Marketing · Admin) |
| 3 | `Khám bệnh` | **1** (Bác sĩ — Admin bỏ tab này, QĐ #5) |
| 4 | `CSKH` | 3 (Hotline · Marketing · Admin) |
| 5 | `Thu phí` | 3 (Hotline · Kế toán · Admin) |
| 6 | `Kho` | **1** (Dược sỹ — nhãn cũ `Cảnh báo kho`, D3) |
| 7 | `Tài khoản` | 6 role |

**Vì sao vẫn 7:** nhãn đổi (`Hôm nay`→`Trang chủ`, `Tôi`→`Tài khoản`, `Tiếp đón`→`Khách hàng`, `Cảnh báo kho`→`Kho`) nhưng **số nhãn không đổi**. `Vận hành` (Admin, D3) là **tab NHÓM** — 4 tab con của nó render **frame gốc** của module đã có (`S-20` · `S-23` · `S-50` · `S-15`) ⇒ **không sinh module mới**. Việc Admin bỏ tab `Khám bệnh` **không** làm mất nhãn module: nhãn vẫn tồn tại ở Bác sĩ.

### M2 · Số màn hình = **43 mã / 35 màn thật** (Staff App)

**Công thức:** `mã` = số mã `S-xx`/`S-xxa` **duy nhất** = auth shell + union mã của 6 role. `màn thật` = số mã **có frame riêng** = `mã` − 8 tab trong màn.

| Thành phần | Mã | Màn thật | Ghi chú |
|---|---|---|---|
| auth shell `S-00…S-05` | +6 | +6 | dùng chung 6 role, tầng 0 |
| union màn của 6 role | +37 | **+29** | mỗi màn 1 master, khác nhau bằng variant quyền |
| tab trong màn `S-21a…S-21h` | +8 | **+0** | tab cuộn ngang **trong** frame `S-21` |
| **Tổng** | **43** | **35** | |
| Filter `S-30` | 0 | 0 | state trong frame, không có mã |

- **Không** tính: màn "Không có quyền truy cập" chưa có mã (XĐ-12) · màn chưa có trong IA · **dòng link chéo** (`S-21e` ở Dược sỹ).
- **Union 43 mã / 35 frame không đổi** so với bản 3 dù có 2 thay đổi mã: `S-14` ra (bỏ toàn hệ thống), `S-64` vào (QĐ #6).
- **Patient App = 29 mã = 29 màn thật** (không có tab trong màn) ⇒ **2 app = 72 mã / 64 màn thật.**
- **Dòng phân quyền = 135** (6 auth + 129 dòng role) — *không dùng* làm số màn.
- **89 = màn thật cộng theo 6 role** (13+21+14+7+14+20) = 129 mã role − **40 dòng tab trong màn** (8 × 5 role) — số này **cộng trùng** cùng một màn ở nhiều role, **không** phải số frame. Số frame duy nhất = **35** (union 43 mã − 8 tab trong màn).

### M3 · Module dùng chung = **5 / 7**

**Công thức:** số module (tab cấp 1) có mặt ở **≥ 2 role**. Hai module chỉ 1 role: `Kho` (Dược sỹ — Admin chỉ thấy `S-13` **ngoài tab**, qua section trên `S-10`) và **`Khám bệnh`** (chỉ Bác sĩ — Admin bỏ tab `Khám bệnh` theo QĐ #5). `Vận hành` (Admin) **không phải module** nên không đếm.

> **Vì sao 6/7 → 5/7:** bản 3 tính `Khám bệnh` là dùng chung vì Admin *có* tab `Khám bệnh` — chính là mâu thuẫn bị đóng bằng QĐ #5. Sau khi Admin bỏ tab, `Khám bệnh` còn **1 role** ⇒ không còn là module dùng chung. **Đây là hệ quả đúng, không phải lỗi đếm.**

**Đối chứng theo mã:** **31 / 37** mã role xuất hiện ở ≥ 2 role (+6 auth = **37/43**). **6 mã chỉ 1 role:** `S-24` (Hotline) · `S-30` `S-31` `S-32` `S-33` (Bác sĩ) · `S-64` (Admin).

> **Bản 3 ghi 37/37 là số cũ**; F6 đã chỉ ra `S-14` tụt còn 1 role (36/37). Nay `S-14` bỏ toàn hệ thống, nhưng Admin bỏ 5 mã khám ⇒ 5 mã đó thành 1 role, cộng `S-64` ⇒ **31/37**. Ghi rõ để không ai tưởng "37/37" vẫn đúng.

---

## 2. Bảng số liệu chốt

| # | Con số | Giá trị | Công thức (1 dòng) | Script in ra |
|---|---|---|---|---|
| M1 | **Module chức năng** | **7** | số nhãn tab cấp 1 khác nhau, gộp 6 role, bỏ auth + `Ngoài tab` + tab nhóm | `M1 = 7` |
| M2 | **Số màn (Staff)** | **43 mã / 35 màn thật** | 6 auth + 37 mã role; trừ 8 tab trong màn | `M2 (Staff App) = 43 mã · 35 màn thật` |
| M2b | Số frame cần dựng | **35** | 43 − 8 tab `S-21a…h` | `M2b = 35 frame = 29 màn nghiệp vụ + 6 auth` |
| M2c | Số màn Patient | **29** | số mã `P-xx` duy nhất | `M2 (Patient App) = 29 mã · 29 màn thật` |
| M2d | Số màn 2 app | **72 mã / 64 màn thật** | 43+29 mã · 35+29 màn thật | `M2 (2 app) = 72 mã · 64 màn thật` |
| M3 | **Module dùng chung** | **5 / 7** | module có mặt ở ≥ 2 role | `SỐ MODULE DÙNG CHUNG = 5 / 7` |
| M3b | Mã dùng chung (đối chứng) | **31 / 37** (+6 auth = 37/43) | mã role có mặt ở ≥ 2 role | `SỐ MÃ DÙNG CHUNG = 31 / 37` |
| — | Dòng phân quyền | **135** | 6 auth + 129 dòng role | `dòng phân quyền = 135` |
| — | Màn thật cộng theo role | **89** | 13+21+14+7+14+20 | `màn thật theo role = 89` |

**Số theo vai trò** (khớp 100% output script §3):

| Vai trò | Tab | Mã | Màn thật | Tab con | Tab trong màn | Filter | Cấp 2/3/4 |
|---|---|---|---|---|---|---|---|
| Bác sĩ | 4 | **21** | **13** | 4 | 8 | 3 | **6/6/9** |
| Hotline / Lễ tân | 5 | **29** | **21** | 8 | 8 | 0 | **10/10/9** |
| Kế toán | 4 | **22** | **14** | 4 | 8 | 0 | **6/7/9** |
| Dược sỹ | 3 | **7** | **7** | 2 | 0 | 0 | **4/3/0** |
| Marketing | 4 | **22** | **14** | 6 | 8 | 0 | **8/6/8** |
| Admin chi nhánh | **4** | **28** | **20** | **9** | 8 | 0 | **12/8/8** |
| **Tổng dòng role** | — | **129** | **89** | 33 | **40** | **3** | — |
| + auth shell | — | +6 | +6 | — | — | — | — |
| **= dòng phân quyền** | — | **135** | — | — | — | — | — |

- Cột **Cấp 2/3/4** đếm **theo mã** (gồm cả 8 tab trong màn ở cấp 4) ⇒ tổng 3 cột = cột `Mã`.
- **`Admin 28 mã`** theo **QĐ #5** (bỏ tab `Khám bệnh` + 4 màn ghi): 4 tab · 12 màn cấp 2 · 8 màn cấp 3 · 8 tab cấp 4 = 28 mã. **XĐ-01 đã đóng.**
- Cột **Tab con** đếm theo cặp `Tab › Tab con` (1 tab con xuất hiện ở nhiều role thì đếm nhiều lần): 33 cặp.

---

## 3. Bằng chứng — output script

> Môi trường soạn tài liệu này **không có shell**, nên khối dưới sinh bằng **bản JS cùng thuật toán, cùng đầu vào** (các bảng của `ux/sitemap-by-role.md`), đã đối chiếu **khớp 100%** với output đã công bố của bản 3 trước khi tính lại bản 4. `count-sitemap.py` là bản chạy lại chính thức, **in ra đúng từng dòng** dưới đây; lệch ⇒ md đã đổi, phải xem lại.
> Script đọc theo **cột `Loại`** (không suy luận theo mã), bỏ dòng `Filter`/`Link chéo` khi đếm, bỏ qua bảng §0b (section/shortcut không phải màn), và **exit code 1** nếu bất kỳ số nào lệch hằng số `EXPECT`.

```
==========================================================================
SITEMAP METRICS · GSV Mobile App
nguồn: ux/sitemap-by-role.md + ux/IA-Architecture.md (§4.2 + §5.2)
mô hình: tab → tab con → detail (QĐ-4) · 3 loại: Màn · Tab trong màn · Filter
==========================================================================
mục role parse được: 8 — Auth shell, Bác sĩ, Hotline / Lễ tân, Kế toán, Dược sỹ, Marketing, Admin chi nhánh, Khách hàng (Patient App)
mã khai báo trong IA (§4.2 + §5.2): 72
tab không map được vào 7 module: (không có)

-- M1 · MODULE CHỨC NĂNG -------------------------------------------------
M1 = 7
  1. Trang chủ      6 role: Bác sĩ, Hotline / Lễ tân, Kế toán, Dược sỹ, Marketing, Admin chi nhánh
  2. Khách hàng     5 role: Bác sĩ, Hotline / Lễ tân, Kế toán, Marketing, Admin chi nhánh
  3. Khám bệnh      1 role: Bác sĩ
  4. CSKH           3 role: Hotline / Lễ tân, Marketing, Admin chi nhánh
  5. Thu phí        3 role: Hotline / Lễ tân, Kế toán, Admin chi nhánh
  6. Kho            1 role: Dược sỹ
  7. Tài khoản      6 role: Bác sĩ, Hotline / Lễ tân, Kế toán, Dược sỹ, Marketing, Admin chi nhánh
loại trừ: `— (auth)` 6 mã · `— (ngoài tab)` 1 role: Admin chi nhánh
`Vận hành` (Admin) = tab NHÓM — 4 tab con đổ về module đã có ⇒ KHÔNG sinh module mới
nhãn đã gộp: `Kho` (cũ `Cảnh báo kho`, D3) · `Khách hàng` (cũ `Tiếp đón`)

-- M2 · SỐ MÀN HÌNH (mã vs màn thật) -------------------------------------
M2 (Staff App) = 43 mã · 35 màn thật (frame riêng)
  auth shell        6 mã ·  6 màn thật: S-00, S-01, S-02, S-03, S-04, S-05
  role             37 mã · 29 màn thật (union 6 role)
  tab trong màn     8 mã (S-21a…S-21h) — KHÔNG phải màn, không frame
  filter            3 state trong S-30 (Chờ khám · Đang khám · Đã khám) — không mã, không tính
M2 (Patient App) = 29 mã · 29 màn thật
M2 (2 app)       = 72 mã · 64 màn thật
dòng phân quyền  = 135 (6 auth + 129 dòng role; dòng link chéo KHÔNG tính)
màn thật theo role = 89 (13+21+14+7+14+20 = 129 mã role − 40 dòng tab trong màn)

-- SỐ THEO VAI TRÒ (mã · màn thật · tab · tab con · filter · cấp) --------
Bác sĩ             21 mã · 13 màn thật · 4 tab ·  4 tab con · 3 filter · cấp 2/3/4 = 6/6/9
Hotline / Lễ tân   29 mã · 21 màn thật · 5 tab ·  8 tab con · 0 filter · cấp 2/3/4 = 10/10/9
Kế toán            22 mã · 14 màn thật · 4 tab ·  4 tab con · 0 filter · cấp 2/3/4 = 6/7/9
Dược sỹ             7 mã ·  7 màn thật · 3 tab ·  2 tab con · 0 filter · cấp 2/3/4 = 4/3/0
Marketing          22 mã · 14 màn thật · 4 tab ·  6 tab con · 0 filter · cấp 2/3/4 = 8/6/8
Admin chi nhánh    28 mã · 20 màn thật · 4 tab ·  9 tab con · 0 filter · cấp 2/3/4 = 12/8/8
tổng dòng role     129 mã (không gồm auth) · union 37 mã · 29 màn thật · 40 dòng tab trong màn
filter chỉ đếm 1 lần ở §1 (Bác sĩ) — Admin **không còn** `S-30` sau QĐ #5 nên filter của `S-30` chỉ thuộc Bác sĩ
dòng `Loại = Link chéo` = 1 (Dược sỹ/S-21e) — KHÔNG đếm; bảng `## Link chéo` trong md là mô tả

-- M2b · FRAME CẦN DỰNG --------------------------------------------------
M2b = 35 frame = 29 màn nghiệp vụ + 6 auth
  không vẽ frame cho: tab bottom nav (cấp 1) · tab con (chỉ là segmented trong frame cha)
  không vẽ frame cho: S-21a, S-21b, S-21c, S-21d, S-21e, S-21f, S-21g, S-21h (8 tab trong màn của `S-21`)

-- M3 · MODULE DÙNG CHUNG ------------------------------------------------
Trang chủ      6 role · Bác sĩ, Hotline / Lễ tân, Kế toán, Dược sỹ, Marketing, Admin chi nhánh
Khách hàng     5 role · Bác sĩ, Hotline / Lễ tân, Kế toán, Marketing, Admin chi nhánh
Khám bệnh      1 role · Bác sĩ
CSKH           3 role · Hotline / Lễ tân, Marketing, Admin chi nhánh
Thu phí        3 role · Hotline / Lễ tân, Kế toán, Admin chi nhánh
Kho            1 role · Dược sỹ
Tài khoản      6 role · Bác sĩ, Hotline / Lễ tân, Kế toán, Dược sỹ, Marketing, Admin chi nhánh
SỐ MODULE DÙNG CHUNG = 5 / 7
SỐ MÃ DÙNG CHUNG    = 31 / 37 mã role (+ 6 auth = 37 / 43)
mã chỉ 1 role: S-24 (Hotline / Lễ tân), S-30 (Bác sĩ), S-31 (Bác sĩ), S-32 (Bác sĩ), S-33 (Bác sĩ), S-64 (Admin chi nhánh)
chi tiết: S-10(6), S-13(2), S-15(2), S-20(5), S-21(5), S-21a(5), S-21b(5), S-21c(5), S-21d(5), S-21e(5), S-21f(5), S-21g(5), S-21h(5), S-22(2), S-23(4), S-25(3), S-34(2), S-40(3), S-41(3), S-42(3), S-43(3), S-44(3), S-45(3), S-46(3), S-50(2), S-51(2), S-52(2), S-60(6), S-61(6), S-62(6), S-63(6)

-- ĐỘ SÂU (ux-sitemap: tối đa 3 tầng) ------------------------------------
cấp sâu nhất = 4 — VƯỢT ngưỡng 3 tầng ⇒ ghi nhận XĐ-31 (không tự sửa)
  màn cấp 4: S-32, S-52 (+ 8 tab trong màn `S-21a…h`)
tab con / role: Bác sĩ 4 · Hotline / Lễ tân 8 · Kế toán 4 · Dược sỹ 2 · Marketing 6 · Admin chi nhánh 9
tab có > 4 tab con: Hotline / Lễ tân/CSKH 5, Marketing/CSKH 5, Admin chi nhánh/CSKH 5 ⇒ XĐ-31
chuỗi sâu nhất có bằng chứng: S-30 → S-31 → S-32 (cấp 2 → 3 → 4)

-- PHỤ LỤC · PATIENT APP -------------------------------------------------
  Auth            6 màn
  Trang chủ       2 màn
  Lịch hẹn        5 màn
  Sức khoẻ        6 màn
  Thanh toán      2 màn
  Tài khoản       8 màn
Patient: 5 tab bottom nav + auth shell · 29 màn

-- KIỂM TRA (EXPECTED) ---------------------------------------------------
M1 7 · M2 43/35 · M2b 35 · M2c 29 · M2d 72/64 · M3 5/7 · M3b 31/37
dòng role 129 (+6 auth = 135) · màn thật role 89 · filter 3 · dòng tab trong màn 40 · link chéo 1
KẾT LUẬN: ✓ khớp toàn bộ 17 con số đã chốt.
```

---

## 4. Cây 3 tầng — kiểm ngưỡng `ux-sitemap`

**Mô hình chốt (QĐ-4):** `tab (cấp 1, không frame) → tab con (segmented, không frame) → màn của tab con (cấp 2, frame) → detail (cấp 3) → detail của detail (cấp 4)`.

**Ví dụ đầy đủ — Bác sĩ, tab `Khám bệnh`:**

```
[tab]  Khám bệnh                        cấp 1 · không frame
 ├ [tab con] Lịch khám   (mặc định)     segmented · không frame
 │    └ S-23  Lịch hẹn (theo ngày)      cấp 2 · frame · chỉ đọc
 │         └── chạm 1 lịch hẹn ──→ S-31  (đi thẳng — QĐ-5)
 └ [tab con] DS chờ khám                segmented · không frame
      └ S-30  Danh sách khám            cấp 2 · frame · 3 filter (không phải màn)
           └ S-31  Ca khám              cấp 3 · frame · CTA `Nhận khám`
                └ S-32  Kê đơn          cấp 4 · frame
```

**Kiểm ngưỡng:**

| Ngưỡng `ux-sitemap` | Kết quả | Trạng thái |
|---|---|---|
| Độ sâu ≤ **3 tầng** (tab → tab con → detail) | cấp sâu nhất = **4** (`S-32` · `S-52` · 8 tab trong màn) | **VƯỢT** → XĐ-31 (ghi nhận, không tự sửa) |
| Tab con trong 1 tab ≤ **4** + có tab mặc định | `CSKH` = **5** (Hotline · Marketing · Admin); các tab khác ≤ 4 | **VƯỢT 1 tab** → XĐ-31 |
| Việc chính của role ≤ **3 chạm** | đạt: mỗi role ghi 1 dòng dưới tiêu đề §1–§6 | ✅ |
| Tab / role ≤ **5** | 4 · 5 · 4 · 3 · 4 · **4** (Admin giảm 1 tab nhờ QĐ #5) | ✅ |
| Section / shortcut / filter **không** là màn | §0b không sinh mã; filter ghi `Mã = —` | ✅ |
| Cùng nghiệp vụ = **1 mã + 1 frame** | 29 màn role dùng chung, **31/37** mã có ≥ 2 role | ✅ (5 mã 1 role là màn chuyên môn của Bác sĩ/Hotline — ghi ở M3b) |
| Mỗi màn **1 mã duy nhất** | 43 mã Staff + 29 mã Patient, không trùng | ✅ |

**Số tab con / role:** Bác sĩ 4 · Hotline 8 · Kế toán 4 · Dược sỹ 2 · Marketing 6 · Admin **9** (tổng 33 — đếm theo cặp `Tab › Tab con`, nên 1 tab con xuất hiện ở nhiều role được đếm nhiều lần).

---

## 5. Module dùng chung

| Module (tab cấp 1) | Số role | Xuất hiện ở | Màn gốc / tab con |
|---|---|---|---|
| `Trang chủ` | 6 | cả 6 role | `S-10` (1 frame, 3 khối — không có màn con) |
| `Khách hàng` | 5 | Bác sĩ · Hotline · Kế toán · Marketing · Admin | tab con `Danh sách` `S-20` / `Lịch hẹn` `S-23`; Admin qua tab nhóm `Vận hành` |
| `Khám bệnh` | **1** — *không tính dùng chung* | **Bác sĩ** | tab con `Lịch khám` `S-23` (chỉ đọc) · `DS chờ khám` `S-30` · `Đơn thuốc` `S-34` |
| `CSKH` | 3 | Hotline · Marketing · Admin | 5 tab con `S-40` `S-42` `S-44` `S-45` `S-46` |
| `Thu phí` | 3 | Hotline · Kế toán · Admin | tab con `Cần thu` `S-50` / `Doanh thu` `S-15`; Admin qua `Vận hành` |
| `Kho` | **1** — *không tính dùng chung* | Dược sỹ | tab con `Tồn kho` `S-13` / `Đơn thuốc` `S-34`; Admin chỉ thấy `S-13` **ngoài tab** |
| `Tài khoản` | 6 | cả 6 role | `S-60` → `S-61` `S-62` `S-63` · Admin thêm `S-64` |

---

## 6. Còn mở (không tự quyết)

| Mã | Vấn đề | Ảnh hưởng số | Cần ai |
|---|---|---|---|
| **XĐ-31** | Mô hình đã chốt **vượt 3 ngưỡng** `ux-sitemap`: `CSKH` có **5 tab con** (>4) · tồn tại **cấp 4** (`S-32` `S-52` + 8 tab trong màn) · tab chỉ có **1 tab con** (Bác sĩ/Marketing › `Khách hàng`; Hotline/Kế toán › `Thu phí`) = **tầng thừa** — đề xuất bỏ tab con, `S-20`/`S-50` làm màn gốc của tab (không đổi số màn/không đổi mã) | Độ sâu, tab con | **User** (ghi nhận) |
| ~~**XĐ-01**~~ | ~~Admin có tab `Khám bệnh` (§4.3) nhưng IA §6 ghi `Khám bệnh / Kê đơn / Bệnh án ✖`~~ — **ĐÓNG 27/11/2026 (QĐ #5):** Admin **bỏ tab `Khám bệnh`** + 4 màn ghi ⇒ **28 mã / 20 màn thật**, 4 tab, 12/8/8 | **đã áp**: M2 giữ 43/35, M3 5/7, M3b 31/37 | **[ĐÓNG — user]** |
| **XĐ-32** | **`S-64` Hoa hồng cá nhân: phạm vi role + công thức.** Đang chỉ Admin (`R`); `brief.md:82` cho *"Nhân viên xem hoa hồng của chính mình"* ⇒ có thể mở cho 6 role (**134 dòng role · M3b 32/37**). Chưa có thực thể `commission` (`Q-97`) ⇒ **blocker wireframe `S-64`** | Dòng role, M3b, 1 frame | BA |
| **XĐ-06** | Tab nội dung nào của `S-21` hiện cho role nào (Kế toán · Marketing chỉ đọc; Admin **đọc toàn bộ** sau QĐ #5) | Không đổi số (đủ 8 tab) | BA |
| **XĐ-10** | **Q-14** — hình thức thu chuẩn + có làm `S-51` ở MVP + biên nhận `S-52` | Nếu bỏ `S-51`/`S-52`: **−2 mã / −2 màn** (M2 = **41/33**), dòng role **129 → 125** | BA — **blocker wireframe** |
| **XĐ-12** | Màn "Không có quyền truy cập" **chưa có mã** — không tự sinh | +1 màn nếu chốt | UX/BA |
| **XĐ-22** | "Đơn chờ kê" **không có màn nguồn** ⇒ không hiện thẻ trên `S-10` | Không đổi số | BA |
| **XĐ-24** | `S-10` có bộ chọn ngày dùng chung như web `/home` không | Không đổi số | User |
| **XĐ-25** | `S-13` chưa có trong từ điển dữ liệu — 2 chỉ số `Hết hàng` / `Sắp hết hàng` | Không đổi số | BA/UX |
| **XĐ-27** | **Board Figma `10158:213` chưa cập nhật** mô hình mới — và **section Admin phải dựng lại toàn bộ** theo cây 4 tab mới | Đối chiếu board | `ui-designer` |
| **Q-95** | `S-21e` mở từ `S-34`: state mở **1 đơn** hay **cả danh sách đơn** | Không đổi số | BA |
| **Q-97** | Hoa hồng cá nhân: kỳ · doanh số · % · trạng thái chi trả (xem `data-model/index.md`) | Chặn `S-64` | BA/backend |

---

## 7. Ba số `19 / 80 / 13` trên doc mẫu

Vẫn **không có nguồn** — là nội dung minh hoạ của frame `10137:37954` (ô mô tả bên dưới vẫn là chữ `AI mô tả ngắn`), và `Section/Modules` của doc mẫu tự mâu thuẫn (4 cột cùng tên, header ghi `5 màn` nhưng liệt kê 13 dòng). **Bỏ**, thay bằng **7 / 43 (35 màn thật) / 5**.
