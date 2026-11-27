# Sitemap theo vai trò — GSV Mobile App

> **Mục đích:** trả lời "vai trò nào thấy tab nào, bấm vào đâu để làm việc, màn nào là frame riêng" — đầu vào để dựng doc sitemap + wireframe và để UI Designer biết màn nào dùng chung.
> **Ngày:** 27/11/2026 (bản 4) · **Người lập:** `ux-architect` · **Trạng thái:** **Admin thu về đúng brief (QĐ #5) + thêm `S-64` (QĐ #6)** — XĐ-21 · XĐ-29 · **XĐ-01** · F6 đóng.
> **Số liệu chốt:** **129 dòng role** (+6 auth = **135 dòng phân quyền**) · **89 màn thật cộng theo role** (có trùng lặp giữa role) · **35 frame duy nhất** · M1 = **7** · M2 = **43 mã / 35 màn thật (frame)** · M2c Patient = **29** · M2d 2 app = **72 mã / 64 màn** · M3 = **5/7** · M3b = **31/37** mã role dùng chung (+6 auth = 37/43).
> Bằng chứng số: `ux/sitemap-metrics.md` + `python3 projects/gsv-mobile-app/ux/count-sitemap.py` (số trong tài liệu **phải bằng** output script).

## Mô hình đã chốt (áp cho cả 6 role)

| Khái niệm | Định nghĩa | Có mã | Frame riêng | Có cấp | Đếm là "màn thật" |
|---|---|---|---|---|---|
| **Tab bottom nav** | **cấp 1** — thanh điều hướng dưới; **không phải màn** | không | không | 1 (vị trí) | **không** |
| **Màn gốc của tab / màn của tab con** | **cấp 2** — màn mở ra khi bấm tab hoặc tab con | có | **có** | 2 | **có** |
| **Detail** | **cấp 3** — chi tiết của màn cấp 2 | có | **có** | 3 | **có** |
| **Detail của detail** | **cấp 4** — chỉ còn 2 form (`S-32` Kê đơn · `S-52` Biên nhận) | có | **có** | 4 | **có** |
| **Tab trong màn** | `S-21a…S-21h` nằm trong **1 frame** `S-21` | có | **không** | 4 (vị trí trong cây) | **không** |
| **Filter / state** | `Chờ khám` · `Đang khám` · `Đã khám` trong `S-30` | **không** | không | — | **không** |
| **Section / shortcut trên Trang chủ** | 3 khối của `S-10` | **không** | không | — | **không** |

- **Một tab = một việc.** Nhãn tab là **danh từ người dùng nói**: `Trang chủ` · `Khách hàng` · `Khám bệnh` · `CSKH` · `Thu phí` · `Kho` · `Vận hành` (tab nhóm, chỉ Admin) · `Tài khoản`.
- **Tab con ≤ 4** và **mỗi tab có tab con phải ghi tab mặc định**. Tab con **không có mã riêng** — mã thuộc về màn của tab con.
- **Việc chính của mỗi vai trò ≤ 3 chạm** từ lúc mở app (mỗi role ghi 1 dòng ngay dưới tiêu đề mục).
- **`S-10` Trang chủ = chỉ 1 màn, không có màn con**: 3 khối cố định ① thống kê ② shortcut ③ section; khối không có quyền thì **ẩn**; ô `[?]` thì **không hiện thẻ**.
- **Cùng nghiệp vụ = 1 mã + 1 frame** dùng chung cho nhiều role, khác nhau bằng **quyền/variant** — không nhân bản frame.
- **Tab cuối luôn `Tài khoản`.**

**Changelog bản 4 (đổi so với bản 3):**

| # | Đổi gì | Vì sao |
|---|---|---|
| 1 | **Admin bỏ tab `Khám bệnh`** (`S-14` `S-30` `S-31` `S-32` `S-33` `S-34`) và **bỏ mọi màn ghi** (`S-22` tạo khách · `S-24` đặt lịch · `S-51` thu nhanh · `S-52` biên nhận): **37 mã → 28 mã** · **5 tab → 4 tab** · cấp 2/3/4 **15/12/10 → 12/8/8** · 12 tab con → 9 | **QĐ #5** — `brief.md:57` (`Quản lý` = "Dashboard rút gọn, hoa hồng cá nhân"), `brief.md:85` (quản trị/phân quyền/danh mục = **Không**), `roles-permissions.md:44` (Admin CN "xem tất cả, **không thao tác chuyên môn**"). Đóng **XĐ-01** |
| 2 | **`S-14` Ca khám hôm nay bỏ toàn hệ thống** — Admin là role cuối còn giữ | đóng **F6**: mã không còn role nào ⇒ bỏ, không giữ màn chết |
| 3 | **Thêm `S-64` Hoa hồng cá nhân** — cấp 3 · cha `S-60` · tab `Tài khoản` · `R` · Giai đoạn 2 | **QĐ #6** — việc chính duy nhất của role `Quản lý` trong `brief.md:57` mà sitemap chưa có mã; `brief.md:82` cho nhân viên xem hoa hồng của chính mình |
| 4 | Số role **138 → 129** · dòng phân quyền **144 → 135** · màn thật cộng theo role **98 → 89** · M3 **6/7 → 5/7** · M3b **37/37 → 31/37**; union **43 mã / 35 frame giữ nguyên** (mất `S-14`, thêm `S-64`) | tính lại theo Quy ước đếm |
| 5 | Bảng `Link chéo`: **bỏ Admin** ở 2 dòng (`S-34 → S-21e`, `S-21b → S-24`); **giữ Admin** ở dòng `S-44` · `S-45` · `S-46` → `S-21` | Admin không còn `S-34` và `S-24` nên 2 đường đó không áp dụng |

**Changelog bản 3 (đổi so với bản 2):**

| # | Đổi gì | Vì sao |
|---|---|---|
| 1 | **`S-11` Lịch hẹn hôm nay** và **`S-12` Nhắc hẹn hôm nay` ĐÃ BỎ toàn hệ thống** (D1) — thay bằng `S-23` (lọc ngày) và `S-40` (nhóm "hôm nay") | trùng chức năng, user chốt D1 |
| 2 | Bỏ mô hình "cây cấp màn 1–3" của bản 2 → **`tab → tab con → detail`** (XĐ-21 đóng) | user chốt QĐ-4 |
| 3 | Bác sĩ **bỏ `S-22` · `S-24` · `S-25`**; tab `Lịch khám` dùng **`S-23`** (chỉ đọc) thay `S-14`; **`S-23 → S-31` thẳng** (QĐ-5) | giảm 1 chạm · tab `Lịch khám` = lịch hẹn khách đã đặt, khác `S-30` (list task theo ngày) |
| 4 | Số role: Bác sĩ 21 · Hotline 29 · Kế toán 22 · Dược sỹ 7 · Marketing 22 · Admin 37 = **138** | tính lại theo mô hình mới |

**Quy ước quyền**

| Ký hiệu | Nghĩa |
|---|---|
| `R` | Chỉ xem |
| `W` | Ghi (tạo/sửa/gửi) |
| `RW` | Xem + ghi |
| `[?]` | Chưa có bằng chứng — phải chốt trước khi vẽ (kèm mã `XĐ-xx` / `Q-xx`) |
| `—` | Không có quyền (màn không xuất hiện với vai trò đó) |

- Cột `Tab` ghi **tab + tab con** dạng `Tab › Tab con`; dòng không thuộc tab nào ghi `— (ngoài tab)`.
- Mỗi màn của một role xuất hiện **đúng 1 dòng** trong mục của role đó. Dòng **link chéo** ghi `Loại = Link chéo`, `Cấp = —` và **không đếm**.
- Xưng `XĐ-xx` = mã dòng trong bảng **Cần chốt trước khi vẽ** (cuối file); `Q-xx` = câu hỏi gốc trong `ux/IA-Architecture.md` §9.

---

## 0. Auth shell dùng chung (6 màn · tầng trước phiên)

Áp dụng cho **cả 6 vai trò Staff**, không phụ thuộc quyền. **Không có cấp/cha** trong cây tab và **không tính** vào số màn của role nào: 6 auth + 129 dòng role = **135 dòng phân quyền**.

| Tab | Mã | Tên | Loại | Cấp | Cha | Quyền | Mục đích · Ghi chú |
|---|---|---|---|---|---|---|---|
| — (auth) | S-00 | Splash / kiểm tra phiên | Màn | — | — | R | mở app, kiểm tra phiên còn hạn → `S-01` hoặc `S-04` |
| — (auth) | S-01 | Đăng nhập | Màn | — | — | W | đăng nhập bằng username + mật khẩu |
| — (auth) | S-02 | Chọn chi nhánh | Màn | — | — | RW | chỉ hiện khi tài khoản >1 chi nhánh; nhớ lựa chọn |
| — (auth) | S-03 | Quên mật khẩu | Màn | — | — | W | khôi phục mật khẩu; luồng chi tiết `[?]` Q-01 |
| — (auth) | S-04 | Khoá phiên | Màn | — | — | RW | mở bằng sinh trắc học, fallback mật khẩu |
| — (auth) | S-05 | Cài đặt bảo mật | Màn | — | — | RW | bật sinh trắc học, thời gian tự khoá; vào từ `S-04` và `S-62` |

> **Đếm:** 6 mã = 6 màn thật · không có tab, không có cấp.

---

## 0b. Trang chủ (`S-10`) — 1 màn · 3 khối × 6 vai trò

> **`S-10` = màn gốc của tab `Trang chủ` (cấp 2)** — **1 frame dùng chung cho cả 6 role**, khác nhau **chỉ ở nội dung 3 khối** và khối bị ẩn theo quyền. Thứ tự khối **cố định ① thống kê → ② shortcut → ③ section**.
> **`S-10` không có màn con.** Mọi đích bấm đều trỏ vào màn **đã có** ở §1–§6 (hoặc `S-13` của Admin, §6).
> **Không đặt ngưỡng, %, benchmark.** Mọi chỉ số là **số đếm** lấy từ màn nguồn; ô chưa chứng minh được ghi `[?]` + `XĐ-xx`.

### 0b.1 Khối 1 — Thống kê của chính vai trò

| Vai trò | Chỉ số (số đếm) | Nguồn (màn) | Ghi chú |
|---|---|---|---|
| Bác sĩ | Ca **chờ khám** · **đang khám** · **đã khám** | `S-30` Danh sách khám — 3 filter trong màn | đếm theo `status` + `doctor_id`; `S-30` đã định nghĩa "chỉ ca của bác sĩ đăng nhập" |
| Bác sĩ | **Lịch hẹn hôm nay** | `S-23` Lịch hẹn (theo ngày) — lọc bác sĩ đăng nhập + ngày = hôm nay | lịch hẹn **khách đã đặt** (nguồn: khách tự đặt / Hotline), bác sĩ **chỉ đọc**; đếm **ca khám** vẫn lấy `S-30` / `S-31` (khác `S-23`) |
| Bác sĩ | **Đơn đã kê hôm nay** | `S-34` Đơn đã kê | đếm số đơn trong ngày; chi tiết 1 đơn → `S-21e` (link chéo, state `[?]` Q-95) |
| Hotline / Lễ tân | Lịch hẹn **hôm nay** | `S-23` Lịch hẹn (theo ngày) — bộ lọc ngày = hôm nay | nguồn duy nhất là `S-23` (màn lịch hẹn hôm nay đã bỏ — D1); `S-20` không có trường "ngày tiếp đón" nên không dùng |
| Hotline / Lễ tân | Việc CSKH **quá hạn** | `S-40` Worklist CSKH — nhóm "hôm nay / quá hạn" | danh mục 5 loại việc có sẵn |
| Hotline / Lễ tân | **Chờ thu** · đã thu · còn lại | `S-50` Cần thu (`due_amount` · `paid_amount` · `remaining_amount`) | tổng theo chi nhánh đang chọn |
| Kế toán | **Doanh thu tạm tính** | `S-15` Doanh thu tạm tính | `[?]` Q-21 — nhãn thời điểm chưa chốt, `/report/fin` chưa khảo sát ⇒ chỉ hiện `[?]`, không bịa số |
| Kế toán | **Chờ thu** · đã thu · còn lại | `S-50` Cần thu | như dòng Hotline |
| Dược sỹ | **Hết hàng** · **Sắp hết hàng** | `S-13` Cảnh báo tồn kho | `[?]` XĐ-25 — `S-13` chưa có field-level ⇒ chỉ nên hiện 2 số đếm |
| Marketing | **Khiếu nại chưa xử lý** | `S-42` Khiếu nại — `status = Chưa xử lý` | enum có thật: `Chưa xử lý` · `Đang xử lý` · `Đã xử lý` |
| Marketing | Sinh nhật **hôm nay** | `S-45` Sinh nhật khách hàng | lọc theo ngày/tháng của `customer.dob`; **nhắc hẹn đọc ở `S-40`** (màn nhắc hẹn hôm nay đã bỏ — D1) |
| Admin chi nhánh | **Tổng hợp** mỗi chỉ số trên, mỗi dòng 1 màn nguồn | `S-13` · `S-15` · `S-23` · `S-40` · `S-42` · `S-45` · `S-50` | **không** cộng dồn thành 1 số; mỗi chỉ số giữ đúng màn nguồn; **tất cả chỉ đọc** — Admin **không** còn tab `Khám bệnh` (QĐ #5) |

### 0b.2 Khối 2 — Shortcut đến module (tối đa 4 / vai trò)

Đích **bắt buộc** là màn đã có trong bảng của **chính vai trò đó** (§1–§6).

| Vai trò | Shortcut | Đích (cấp) | Ghi chú |
|---|---|---|---|
| Bác sĩ | `Lịch hẹn hôm nay` · `DS chờ khám` · `Tra khách` · `Đơn đã kê` | `S-23` (2) · `S-30` (2) · `S-20` (2) · `S-34` (2) | nhãn = tên màn đích |
| Hotline / Lễ tân | `Tạo khách` · `Đặt lịch` · `Việc CSKH` · `Thu nhanh` | `S-22` (3) · `S-24` (3) · `S-40` (2) · `S-51` (3) | `S-51` còn `[?]` GĐ2 (**XĐ-10**) — chốt XĐ-10 trước khi bật shortcut |
| Kế toán | `Cần thu` · `Tra khách` · `Lịch hẹn theo ngày` | `S-50` (2) · `S-20` (2) · `S-23` (2) | `S-52` không dùng làm shortcut (còn `[?]` Q-14) |
| Dược sỹ | `Tồn kho` · `Đơn thuốc` | `S-13` (2) · `S-34` (2) | 2 tab con của tab `Kho`; `S-21e` chỉ là link chéo, không phải đích shortcut |
| Marketing | `Việc CSKH` · `Khiếu nại` · `Sinh nhật` · `Khách không đến` | `S-40` · `S-42` · `S-45` · `S-46` (đều cấp 2) | 4 tab con của tab `CSKH` |
| Admin chi nhánh | `Khách hàng` · `Lịch hẹn` · `Việc CSKH` · `Cần thu` | `S-20` (2) · `S-23` (2) · `S-40` (2) · `S-50` (2) | cả 4 đích nằm trong tab nhóm `Vận hành` / `CSKH`; **không** shortcut tới màn ghi `S-30` · `S-51` (Admin không có — QĐ #5) |

### 0b.3 Khối 3 — Section theo tính năng

| Vai trò | Khối nội dung | Màn nguồn | Ghi chú |
|---|---|---|---|
| Bác sĩ | Ca chờ khám | `S-30` — filter `Chờ khám` | cùng frame, mở sẵn filter |
| Bác sĩ | Lịch hẹn hôm nay | `S-23` | lịch hẹn khách đã đặt, lọc bác sĩ + ngày = hôm nay; chạm 1 lịch hẹn → `S-31` |
| Bác sĩ | Đơn đã kê | `S-34` | chi tiết → `S-21e` (link chéo) |
| Bác sĩ | **Đơn chờ kê** | `[?]` | **XĐ-22** — chưa có màn nguồn ⇒ **không hiện thẻ** |
| Hotline / Lễ tân | Lịch hẹn sắp tới | `S-23` | 2 chế độ danh sách / lưới giờ |
| Hotline / Lễ tân | Việc CSKH hôm nay | `S-40` | nhóm "hôm nay" |
| Hotline / Lễ tân | Khiếu nại | `S-42` | chạm 1 dòng → `S-43` |
| Hotline / Lễ tân | Khoản chờ thu | `S-50` | thu tiền thực hiện ở `S-51` |
| Kế toán | Chờ thu phí | `S-50` | |
| Kế toán | Doanh thu tạm tính | `S-15` | `[?]` Q-21 |
| Kế toán | Lịch hẹn hôm nay | `S-23` | bộ lọc ngày = hôm nay |
| Dược sỹ | Cảnh báo tồn kho | `S-13` | badge `Hết hàng` / `Sắp hết hàng`; `[?]` XĐ-25 |
| Marketing | Khiếu nại chưa xử lý | `S-42` | lọc `status = Chưa xử lý` |
| Marketing | Sinh nhật khách hàng | `S-45` | |
| Marketing | Khách hẹn không đến | `S-46` | nguồn "không đến" còn `[?]` Q-49 |
| Admin chi nhánh | Lịch hẹn hôm nay · Việc CSKH hôm nay · Cảnh báo tồn kho · Doanh thu tạm tính | `S-23` · `S-40` · `S-13` · `S-15` | **chỉ đọc**; `S-13` **ngoài tab** (mở từ section, dùng chung màn với Dược sỹ); **không có** section ca khám (QĐ #5 — Admin không có tab `Khám bệnh`) |

### 0b.4 Quy tắc hiển thị

| # | Quy tắc |
|---|---|
| 1 | Khối **không có quyền thì ẩn** (ẩn cả tiêu đề), không disable, không để khối rỗng |
| 2 | Thứ tự cố định **① thống kê → ② shortcut → ③ section**; không đảo theo vai trò |
| 3 | Thống kê bấm được ⇒ drill xuống **đúng màn ở cột Nguồn**, dạng danh sách đã lọc sẵn; **không tạo màn mới**, không thêm bộ lọc ngoài bộ lọc sẵn có |
| 4 | Ô `[?]` thì **không hiện thẻ** — không hiện `0` giả. `0` chỉ hiện khi màn nguồn trả rỗng thật |
| 5 | Shortcut (khối 2) và section (khối 3) **được trùng đích** (2 cách vào khác nhau: 1 nút vs 1 khối có preview). Trong **cùng một khối** thì không lặp đích |
| 6 | **Section/shortcut không có ID, không phải màn, không đếm** vào số màn của role. "Xem tất cả" mở đúng màn nguồn |

---

## 1. Bác sĩ — 4 tab · 21 mã · 13 màn thật

> **Việc chính (≤ 3 chạm):** mở app → tab `Khám bệnh` → tab con `DS chờ khám` → chạm 1 ca = `S-31` (CTA **`Nhận khám`**). Hoặc: tab con `Lịch khám` (`S-23`, **mặc định**) → chạm 1 lịch hẹn → **`S-31` thẳng** (QĐ-5, không qua danh sách trung gian).
> Bác sĩ **không có** `S-22` · `S-24` · `S-25`.
> Bác sĩ **có** `S-23` ở dạng **chỉ đọc** (lịch hẹn của chính mình) — màn dùng chung với Hotline / Kế toán / Admin, khác nhau bằng quyền (Bác sĩ = `R`).

```
[Bác sĩ] 4 tab · 21 mã · 13 màn thật (+8 tab trong màn) · cấp 2/3/4 = 6/6/9

1 · Trang chủ — 1 màn · KHÔNG có màn con
    └─ S-10  Trang chủ                        (cấp 2) — 3 khối §0b; section không có mã

2 · Khám bệnh — 6 mã · 3 tab con (mặc định: Lịch khám)
    ├─ [tab con] Lịch khám    · S-23  Lịch hẹn (theo ngày)  (cấp 2 · mặc định · chỉ đọc)
    │        └── chạm 1 lịch hẹn ──→ S-31  (ĐI THẲNG — QĐ-5)
    ├─ [tab con] DS chờ khám  · S-30  Danh sách khám         (cấp 2) ⟨3 filter: Chờ khám · Đang khám · Đã khám⟩
    │        ├─ S-31  Ca khám                  (cấp 3 · CTA Nhận khám · entry từ S-30 và S-23)
    │        │     └─ S-32  Kê đơn             (cấp 4)
    │        └─ S-33  Bệnh án (tra cứu & xem)  (cấp 3)
    └─ [tab con] Đơn thuốc    · S-34  Đơn đã kê              (cấp 2) ─↗ S-21e (link chéo)

3 · Khách hàng — 10 mã · 1 tab con (mặc định: Danh sách)
    └─ [tab con] Danh sách · S-20  Danh sách khách hàng      (cấp 2 · mặc định)
          └─ S-21  Hồ sơ khách hàng                          (cấp 3)
                └─ S-21a … S-21h  8 TAB TRONG MÀN — cấp 4, KHÔNG phải màn thật

4 · Tài khoản — 4 màn
    └─ S-60  Tài khoản                       (cấp 2)
          ├─ S-61  Đổi mật khẩu               (cấp 3)
          ├─ S-62  Cài đặt                    (cấp 3) — link → S-05
          └─ S-63  Trợ giúp / phiên bản       (cấp 3)
```

| Tab | Mã | Tên | Loại | Cấp | Cha | Quyền | Mục đích · Ghi chú |
|---|---|---|---|---|---|---|---|
| Trang chủ | S-10 | Trang chủ | Màn | 2 | — (tab Trang chủ) | R | xem việc của mình hôm nay; 3 khối §0b; 1 frame dùng chung 6 role |
| Khám bệnh › Lịch khám | S-23 | Lịch hẹn (theo ngày) | Màn | 2 | — (tab con Lịch khám) | R | tab con **mặc định**; lịch hẹn khách đã đặt (nguồn: khách tự đặt / Hotline), lọc theo bác sĩ đăng nhập + ngày, mặc định hôm nay; chạm 1 lịch hẹn → S-31 (nhận khám) — QĐ-5. **Khác `S-30`**: S-30 là list task theo ngày của bác sĩ |
| Khám bệnh › DS chờ khám | S-30 | Danh sách khám | Màn | 2 | — (tab con DS chờ khám) | R | xem hàng chờ của mình; **1 màn + 3 filter** (Chờ khám · Đang khám · Đã khám); chạm 1 ca → `S-31` |
| Khám bệnh › DS chờ khám | S-31 | Ca khám | Màn | 3 | S-30 | RW | khám + ghi kết luận; **CTA `Nhận khám`**; 2 entry: `S-23` (thẳng) + `S-30`; xong → về danh sách đã mở, giữ vị trí cuộn |
| Khám bệnh › DS chờ khám | S-32 | Kê đơn | Màn | 4 | S-31 | W | kê đơn sau khi khám; 2 entry: `S-31` + nút `Kê đơn` ở `S-21e` |
| Khám bệnh › DS chờ khám | S-33 | Bệnh án (tra cứu & xem) | Màn | 3 | S-30 | R | tra cứu & xem bệnh án của bệnh nhân |
| Khám bệnh › Đơn thuốc | S-34 | Đơn đã kê | Màn | 2 | — (tab con Đơn thuốc) | R | xem đơn **đã** kê trong ngày; chi tiết 1 đơn → `S-21e` (link chéo, không có màn chi tiết riêng) |
| Khách hàng › Danh sách | S-20 | Danh sách khách hàng | Màn | 2 | — (tab con Danh sách) | R | **tab con mặc định**; tìm khách theo SĐT / tên / mã, sort; chạm → `S-21` |
| Khách hàng › Danh sách | S-21 | Hồ sơ khách hàng | Màn | 3 | S-20 | RW | xem/sửa hồ sơ 1 khách; màn **duy nhất**, không có bản sao theo ngữ cảnh (IA §4.4); chứa 8 tab trong màn |
| Khách hàng › Danh sách | S-21a | Tab Thông tin | Tab trong màn | 4 | S-21 | RW | xem/sửa thông tin cơ bản của khách |
| Khách hàng › Danh sách | S-21b | Tab Lịch hẹn | Tab trong màn | 4 | S-21 | RW | xem lịch sử lịch hẹn; **không có nút `Đặt lịch`** (Bác sĩ không có `S-24` — QĐ-5) |
| Khách hàng › Danh sách | S-21c | Tab Dịch vụ & điều trị | Tab trong màn | 4 | S-21 | R | xem gói / tiến trình điều trị; dữ liệu `[?]` (IA §9 #6) |
| Khách hàng › Danh sách | S-21d | Tab Khám bệnh | Tab trong màn | 4 | S-21 | RW | xem lịch sử ca khám của khách |
| Khách hàng › Danh sách | S-21e | Tab Đơn thuốc | Tab trong màn | 4 | S-21 | RW | xem đơn của khách + nút `Kê đơn` → `S-32`; là đích của chi tiết `S-34` (link chéo) |
| Khách hàng › Danh sách | S-21f | Tab Thanh toán | Tab trong màn | 4 | S-21 | R | xem công nợ của khách; bác sĩ không thu tiền |
| Khách hàng › Danh sách | S-21g | Tab Tiền sử | Tab trong màn | 4 | S-21 | R | xem dị ứng / bệnh nền (cảnh báo nổi bật); dữ liệu `[?]` (IA §9 #5) |
| Khách hàng › Danh sách | S-21h | Tab CSKH & khiếu nại | Tab trong màn | 4 | S-21 | R | xem lịch sử chăm sóc / khiếu nại; không ghi kết quả CSKH |
| Tài khoản | S-60 | Tài khoản | Màn | 2 | — (tab Tài khoản) | R | xem tên, vai trò, chi nhánh; vào cài đặt / đổi mật khẩu / trợ giúp |
| Tài khoản | S-61 | Đổi mật khẩu | Màn | 3 | S-60 | W | đổi mật khẩu tài khoản |
| Tài khoản | S-62 | Cài đặt | Màn | 3 | S-60 | RW | bật/tắt thông báo, bảo mật (link `S-05`), ngôn ngữ |
| Tài khoản | S-63 | Trợ giúp / phiên bản | Màn | 3 | S-60 | R | xem hotline hỗ trợ + phiên bản app |

**Filter trong màn `S-30`** (state, **không phải màn**, không có mã, không có frame):

| Tab | Mã | Tên | Loại | Cấp | Cha | Quyền | Mục đích · Ghi chú |
|---|---|---|---|---|---|---|---|
| Khám bệnh › DS chờ khám | — | Chờ khám | Filter | — | S-30 | R | state mặc định khi mở `S-30` |
| Khám bệnh › DS chờ khám | — | Đang khám | Filter | — | S-30 | R | state lọc trong màn |
| Khám bệnh › DS chờ khám | — | Đã khám | Filter | — | S-30 | R | state lọc trong màn |

**Đếm:** **21 mã · 13 màn thật** · cấp 2/3/4 = **6/6/9** · **4 tab** · **4 tab con** (2 tab có tab con, đều có mặc định) · **8 tab trong màn** · **3 filter** · 3 link chéo (`S-23 → S-31` · `S-34 → S-21e` · `S-21e → S-32`, không đếm).
**Không có quyền:** `S-13` · `S-15` · `S-22` · `S-24` · `S-25` · `S-40`…`S-46` · `S-50` · `S-51` · `S-52`.

---

## 2. Hotline / Lễ tân — 5 tab · 29 mã · 21 màn thật

> **Việc chính (≤ 3 chạm):** mở app → tab `Khách hàng` → tab con `Danh sách` (`S-20`, **mặc định**) → chạm khách = `S-21`. Hoặc: tab `CSKH` → tab con `Việc` (`S-40`) → chạm việc = `S-41`.
> Vai trò **duy nhất** có đủ 5 tab nghiệp vụ.

```
[Hotline / Lễ tân] 5 tab · 29 mã · 21 màn thật (+8 tab trong màn) · cấp 2/3/4 = 10/10/9

1 · Trang chủ — 1 màn · KHÔNG có màn con
    └─ S-10  Trang chủ                       (cấp 2) — 3 khối §0b

2 · Khách hàng — 14 mã · 2 tab con (mặc định: Danh sách)
    ├─ [tab con] Danh sách · S-20  Danh sách khách hàng     (cấp 2 · mặc định)
    │     ├─ S-21  Hồ sơ khách hàng                          (cấp 3)
    │     │     └─ S-21a … S-21h  8 TAB TRONG MÀN — cấp 4, KHÔNG phải màn thật
    │     └─ S-22  Tạo khách hàng                            (cấp 3)
    └─ [tab con] Lịch hẹn   · S-23  Lịch hẹn (theo ngày)     (cấp 2)
          ├─ S-24  Đặt lịch hẹn                              (cấp 3)
          └─ S-25  Chi tiết lịch hẹn                         (cấp 3)

3 · CSKH — 7 mã · 5 tab con (mặc định: Việc)
    ├─ [tab con] Việc            · S-40  Worklist CSKH       (cấp 2 · mặc định)
    │     └─ S-41  Chi tiết việc chăm sóc                    (cấp 3)
    ├─ [tab con] Khiếu nại       · S-42  Khiếu nại (danh sách) (cấp 2)
    │     └─ S-43  Chi tiết khiếu nại                        (cấp 3)
    ├─ [tab con] Sau điều trị    · S-44  Chăm sóc sau điều trị (cấp 2) ─↗ S-21
    ├─ [tab con] Sinh nhật       · S-45  Sinh nhật khách hàng  (cấp 2) ─↗ S-21
    └─ [tab con] Khách không đến · S-46  Khách hẹn không đến    (cấp 2) ─↗ S-21

4 · Thu phí — 3 mã · 1 tab con (mặc định: Cần thu)
    └─ [tab con] Cần thu · S-50  Cần thu                     (cấp 2 · mặc định)
          ├─ S-51  Thu nhanh                                 (cấp 3)
          └─ S-52  Biên nhận điện tử                         (cấp 4)

5 · Tài khoản — 4 màn
    └─ S-60  Tài khoản (cấp 2) → S-61 · S-62 · S-63          (cấp 3)
```

| Tab | Mã | Tên | Loại | Cấp | Cha | Quyền | Mục đích · Ghi chú |
|---|---|---|---|---|---|---|---|
| Trang chủ | S-10 | Trang chủ | Màn | 2 | — (tab Trang chủ) | R | xem việc trong ngày; 3 khối §0b |
| Khách hàng › Danh sách | S-20 | Danh sách khách hàng | Màn | 2 | — (tab con Danh sách) | R | **tab con mặc định**; tìm khách để tiếp đón / tra cứu; chạm → `S-21` |
| Khách hàng › Danh sách | S-21 | Hồ sơ khách hàng | Màn | 3 | S-20 | RW | xem/sửa hồ sơ khách; chứa 8 tab trong màn; **màn duy nhất** dùng chung mọi role |
| Khách hàng › Danh sách | S-21a | Tab Thông tin | Tab trong màn | 4 | S-21 | RW | xem/sửa thông tin cơ bản của khách |
| Khách hàng › Danh sách | S-21b | Tab Lịch hẹn | Tab trong màn | 4 | S-21 | RW | xem lịch sử lịch hẹn; nút `Đặt lịch` → `S-24` (quyền ghi còn `[?]` XĐ-11) |
| Khách hàng › Danh sách | S-21c | Tab Dịch vụ & điều trị | Tab trong màn | 4 | S-21 | R | xem gói / tiến trình điều trị; dữ liệu `[?]` |
| Khách hàng › Danh sách | S-21d | Tab Khám bệnh | Tab trong màn | 4 | S-21 | R | xem lịch sử ca khám của khách |
| Khách hàng › Danh sách | S-21e | Tab Đơn thuốc | Tab trong màn | 4 | S-21 | R | xem đơn thuốc; **không có nút kê đơn** (Kê đơn ✖) |
| Khách hàng › Danh sách | S-21f | Tab Thanh toán | Tab trong màn | 4 | S-21 | RW | xem công nợ của khách; thu tiền thực hiện ở `S-50` / `S-51` |
| Khách hàng › Danh sách | S-21g | Tab Tiền sử | Tab trong màn | 4 | S-21 | R | xem dị ứng / bệnh nền; dữ liệu `[?]` |
| Khách hàng › Danh sách | S-21h | Tab CSKH & khiếu nại | Tab trong màn | 4 | S-21 | RW | xem lịch sử chăm sóc; ghi kết quả CSKH |
| Khách hàng › Danh sách | S-22 | Tạo khách hàng | Màn | 3 | S-20 | W | tạo khách mới tại quầy (9 field, 2 bắt buộc) |
| Khách hàng › Lịch hẹn | S-23 | Lịch hẹn (theo ngày) | Màn | 2 | — (tab con Lịch hẹn) | RW | xem lịch hẹn theo ngày (danh sách / lưới giờ); **thay** màn lịch hẹn hôm nay (D1) |
| Khách hàng › Lịch hẹn | S-24 | Đặt lịch hẹn | Màn | 3 | S-23 | W | tạo lịch hẹn (wizard 4 bước); 2 entry: nút tạo ở `S-23` + nút `Đặt lịch` ở `S-21b` (XĐ-11) |
| Khách hàng › Lịch hẹn | S-25 | Chi tiết lịch hẹn | Màn | 3 | S-23 | RW | xem/sửa/huỷ 1 lịch + gửi xác nhận |
| CSKH › Việc | S-40 | Worklist CSKH | Màn | 2 | — (tab con Việc) | R | **tab con mặc định**; xem 5 loại việc, nhóm hôm nay / quá hạn; đánh dấu xong ngay trên dòng |
| CSKH › Việc | S-41 | Chi tiết việc chăm sóc | Màn | 3 | S-40 | RW | gọi/nhắn + ghi kết quả chăm sóc; danh mục kết quả `[?]` |
| CSKH › Khiếu nại | S-42 | Khiếu nại (danh sách) | Màn | 2 | — (tab con Khiếu nại) | R | xem khiếu nại theo trạng thái + loại; chạm → `S-43` |
| CSKH › Khiếu nại | S-43 | Chi tiết khiếu nại | Màn | 3 | S-42 | RW | xử lý khiếu nại: đổi trạng thái + ghi nội dung xử lý |
| CSKH › Sau điều trị | S-44 | Chăm sóc sau điều trị | Màn | 2 | — (tab con Sau điều trị) | R | xem danh sách khách cần chăm sóc sau điều trị; chạm khách → `S-21` |
| CSKH › Sinh nhật | S-45 | Sinh nhật khách hàng | Màn | 2 | — (tab con Sinh nhật) | R | xem khách có sinh nhật theo khoảng ngày; chạm khách → `S-21` |
| CSKH › Khách không đến | S-46 | Khách hẹn không đến | Màn | 2 | — (tab con Khách không đến) | R | xem khách hẹn không đến; chạm khách → `S-21` |
| Thu phí › Cần thu | S-50 | Cần thu | Màn | 2 | — (tab con Cần thu) | R | **tab con mặc định**; xem khoản phải thu / đã thu / còn lại; thu tiền ở `S-51` |
| Thu phí › Cần thu | S-51 | Thu nhanh | Màn | 3 | S-50 | W | thu tiền 1 khoản tại quầy; `[?]` GĐ2 — có làm ở MVP không (XĐ-10) |
| Thu phí › Cần thu | S-52 | Biên nhận điện tử | Màn | 4 | S-51 | R | xem/chia sẻ biên nhận sau khi thu xong; `[?]` Q-14 |
| Tài khoản | S-60 | Tài khoản | Màn | 2 | — (tab Tài khoản) | R | xem tên, vai trò, chi nhánh |
| Tài khoản | S-61 | Đổi mật khẩu | Màn | 3 | S-60 | W | đổi mật khẩu tài khoản |
| Tài khoản | S-62 | Cài đặt | Màn | 3 | S-60 | RW | thông báo, bảo mật (link `S-05`), ngôn ngữ |
| Tài khoản | S-63 | Trợ giúp / phiên bản | Màn | 3 | S-60 | R | xem hotline + phiên bản app |

**Đếm:** **29 mã · 21 màn thật** · cấp 2/3/4 = **10/10/9** · **5 tab** · **8 tab con** · **8 tab trong màn** · 0 filter riêng (3 filter thuộc `S-30`, không thuộc role này) · 3 link chéo (`S-44` · `S-45` · `S-46` → `S-21`, không đếm).
**Không có quyền:** `S-13` · `S-15` · `S-30` · `S-31` · `S-32` · `S-33` · `S-34`.

---

## 3. Kế toán — 4 tab · 22 mã · 14 màn thật

> **Việc chính (≤ 3 chạm):** mở app → tab `Thu phí` → tab con `Cần thu` (`S-50`, **mặc định**) → chạm khoản = `S-51`.
> Kế toán **không có** `S-24` (không đặt lịch) và không có tab `Khám bệnh` / `CSKH`.

```
[Kế toán] 4 tab · 22 mã · 14 màn thật (+8 tab trong màn) · cấp 2/3/4 = 6/7/9

1 · Trang chủ — 1 màn · KHÔNG có màn con
    └─ S-10  Trang chủ                       (cấp 2) — 3 khối §0b

2 · Thu phí — 4 mã · 2 tab con (mặc định: Cần thu)
    ├─ [tab con] Cần thu   · S-50  Cần thu                 (cấp 2 · mặc định)
    │     ├─ S-51  Thu nhanh                               (cấp 3)
    │     └─ S-52  Biên nhận điện tử                       (cấp 4)
    └─ [tab con] Doanh thu · S-15  Doanh thu tạm tính      (cấp 2) — [?] Q-21

3 · Khách hàng — 13 mã · 2 tab con (mặc định: Danh sách)
    ├─ [tab con] Danh sách · S-20  Danh sách khách hàng    (cấp 2 · mặc định)
    │     ├─ S-21  Hồ sơ khách hàng (chỉ đọc)              (cấp 3)
    │     │     └─ S-21a … S-21h  8 TAB TRONG MÀN — cấp 4, KHÔNG phải màn thật
    │     └─ S-22  Tạo khách hàng                          (cấp 3) — [?] XĐ-03
    └─ [tab con] Lịch hẹn   · S-23  Lịch hẹn (theo ngày)   (cấp 2)
          └─ S-25  Chi tiết lịch hẹn                       (cấp 3) — KHÔNG có S-24

4 · Tài khoản — 4 màn
    └─ S-60  Tài khoản (cấp 2) → S-61 · S-62 · S-63        (cấp 3)
```

| Tab | Mã | Tên | Loại | Cấp | Cha | Quyền | Mục đích · Ghi chú |
|---|---|---|---|---|---|---|---|
| Trang chủ | S-10 | Trang chủ | Màn | 2 | — (tab Trang chủ) | R | xem doanh thu tạm tính + chờ thu; thẻ doanh thu **chỉ** Kế toán/Admin |
| Thu phí › Cần thu | S-50 | Cần thu | Màn | 2 | — (tab con Cần thu) | R | **tab con mặc định**; xem khoản phải thu / đã thu / còn lại |
| Thu phí › Cần thu | S-51 | Thu nhanh | Màn | 3 | S-50 | W | thu tiền tại quầy; `[?]` GĐ2 (XĐ-10) |
| Thu phí › Cần thu | S-52 | Biên nhận điện tử | Màn | 4 | S-51 | R | xem/chia sẻ biên nhận; `[?]` Q-14 |
| Thu phí › Doanh thu | S-15 | Doanh thu tạm tính | Màn | 2 | — (tab con Doanh thu) | R | xem số doanh thu tạm tính + nhãn thời điểm; `[?]` Q-21 (nguồn `/report/fin` chưa khảo sát) |
| Khách hàng › Danh sách | S-20 | Danh sách khách hàng | Màn | 2 | — (tab con Danh sách) | R | **tab con mặc định**; tìm khách để đối chiếu công nợ |
| Khách hàng › Danh sách | S-21 | Hồ sơ khách hàng | Màn | 3 | S-20 | R | xem hồ sơ **chỉ đọc** (IA §6); tab nội dung hiện cho Kế toán: **XĐ-06** |
| Khách hàng › Danh sách | S-21a | Tab Thông tin | Tab trong màn | 4 | S-21 | R | xem thông tin cơ bản của khách |
| Khách hàng › Danh sách | S-21b | Tab Lịch hẹn | Tab trong màn | 4 | S-21 | R | xem lịch sử lịch hẹn |
| Khách hàng › Danh sách | S-21c | Tab Dịch vụ & điều trị | Tab trong màn | 4 | S-21 | R | xem gói / tiến trình; dữ liệu `[?]` |
| Khách hàng › Danh sách | S-21d | Tab Khám bệnh | Tab trong màn | 4 | S-21 | R | xem lịch sử ca khám |
| Khách hàng › Danh sách | S-21e | Tab Đơn thuốc | Tab trong màn | 4 | S-21 | R | xem đơn thuốc (chỉ đọc) |
| Khách hàng › Danh sách | S-21f | Tab Thanh toán | Tab trong màn | 4 | S-21 | R | **tab trọng tâm**: xem công nợ; chưa rõ có được thu từ đây không (XĐ-10) |
| Khách hàng › Danh sách | S-21g | Tab Tiền sử | Tab trong màn | 4 | S-21 | R | lý do xem `[?]` — nghiệp vụ y không thuộc Kế toán (XĐ-06) |
| Khách hàng › Danh sách | S-21h | Tab CSKH & khiếu nại | Tab trong màn | 4 | S-21 | R | xem lịch sử CSKH / khiếu nại (XĐ-06) |
| Khách hàng › Danh sách | S-22 | Tạo khách hàng | Màn | 3 | S-20 | [?] | tạo khách mới; web cho 23/24 quyền nhưng IA §6 không nói → **XĐ-03** |
| Khách hàng › Lịch hẹn | S-23 | Lịch hẹn (theo ngày) | Màn | 2 | — (tab con Lịch hẹn) | R | xem lịch hẹn theo ngày (chỉ đọc) |
| Khách hàng › Lịch hẹn | S-25 | Chi tiết lịch hẹn | Màn | 3 | S-23 | R | xem chi tiết 1 lịch (chỉ đọc, không sửa/huỷ) |
| Tài khoản | S-60 | Tài khoản | Màn | 2 | — (tab Tài khoản) | R | xem tên, vai trò, chi nhánh |
| Tài khoản | S-61 | Đổi mật khẩu | Màn | 3 | S-60 | W | đổi mật khẩu tài khoản |
| Tài khoản | S-62 | Cài đặt | Màn | 3 | S-60 | RW | thông báo, bảo mật (link `S-05`), ngôn ngữ |
| Tài khoản | S-63 | Trợ giúp / phiên bản | Màn | 3 | S-60 | R | xem hotline + phiên bản app |

**Đếm:** **22 mã · 14 màn thật** · cấp 2/3/4 = **6/7/9** · **4 tab** · **4 tab con** · **8 tab trong màn** · 0 filter · 0 link chéo.
**Không có quyền:** `S-13` · `S-24` · `S-30` · `S-31` · `S-32` · `S-33` · `S-34` · `S-40`…`S-46`.

---

## 4. Dược sỹ — 3 tab · 7 mã · 7 màn thật

> **Việc chính (≤ 3 chạm):** mở app → tab `Kho` → tab con `Tồn kho` (`S-13`, **mặc định**) → xem danh sách hết hàng / sắp hết. Hoặc tab con `Đơn thuốc` (`S-34`) → chạm 1 đơn → `S-21e` (chỉ đọc).
> Phạm vi hẹp nhất (11 quyền — `roles-permissions.md` §1). **Toàn bộ chỉ đọc.**

```
[Dược sỹ] 3 tab · 7 mã · 7 màn thật · cấp 2/3/4 = 4/3/0

1 · Trang chủ — 1 màn · KHÔNG có màn con
    └─ S-10  Trang chủ    (cấp 2) — CHỈ khối cảnh báo tồn kho; ẩn mọi khối khác

2 · Kho — 2 mã · 2 tab con (mặc định: Tồn kho)
    ├─ [tab con] Tồn kho   · S-13  Cảnh báo tồn kho   (cấp 2 · mặc định · chỉ đọc)
    └─ [tab con] Đơn thuốc · S-34  Đơn đã kê          (cấp 2 · chỉ đọc) ─↗ S-21e (link chéo)

3 · Tài khoản — 4 mã
    └─ S-60  Tài khoản (cấp 2) → S-61 · S-62 · S-63   (cấp 3)
```

| Tab | Mã | Tên | Loại | Cấp | Cha | Quyền | Mục đích · Ghi chú |
|---|---|---|---|---|---|---|---|
| Trang chủ | S-10 | Trang chủ | Màn | 2 | — (tab Trang chủ) | R | chỉ xem cảnh báo tồn kho (hết hàng / sắp hết); **ẩn mọi khối khác** (IA §6) |
| Kho › Tồn kho | S-13 | Cảnh báo tồn kho | Màn | 2 | — (tab con Tồn kho) | R | **tab con mặc định**; xem danh sách hết hàng / sắp hết — **chỉ đọc**; `[?]` XĐ-25 |
| Kho › Đơn thuốc | S-34 | Đơn đã kê | Màn | 2 | — (tab con Đơn thuốc) | R | xem đơn đã kê để chuẩn bị thuốc — **chỉ đọc**; chi tiết → `S-21e` |
| Kho › Đơn thuốc | S-21e | Tab Đơn thuốc (của frame `S-21`) | Link chéo | — | S-34 | R | **link chéo — KHÔNG đếm**: mở frame `S-21` ở tab Đơn thuốc, chế độ **chỉ đọc** (Q-95) |
| Tài khoản | S-60 | Tài khoản | Màn | 2 | — (tab Tài khoản) | R | xem tên, vai trò, chi nhánh |
| Tài khoản | S-61 | Đổi mật khẩu | Màn | 3 | S-60 | W | đổi mật khẩu tài khoản |
| Tài khoản | S-62 | Cài đặt | Màn | 3 | S-60 | RW | thông báo, bảo mật (link `S-05`), ngôn ngữ |
| Tài khoản | S-63 | Trợ giúp / phiên bản | Màn | 3 | S-60 | R | xem hotline + phiên bản app |

**Đếm:** **7 mã · 7 màn thật** · cấp 2/3/4 = **4/3/0** · **3 tab** · **2 tab con** · 0 tab trong màn · 0 filter · 1 link chéo (`S-21e`, không đếm).
**Không có quyền:** `S-15` · `S-20` · `S-21` · `S-21a`–`S-21d` · `S-21f`–`S-21h` · `S-22` · `S-23` · `S-24` · `S-25` · `S-30` · `S-31` · `S-32` · `S-33` · `S-40`…`S-46` · `S-50` · `S-51` · `S-52`.

---

## 5. Marketing — 4 tab · 22 mã · 14 màn thật

> **Việc chính (≤ 3 chạm):** mở app → tab `CSKH` → tab con `Việc` (`S-40`, **mặc định**) → chạm việc = `S-41`.
> Tab `Khách hàng` **chỉ đọc** (D2), không có `S-22` · `S-23` · `S-24` · `S-25`.

```
[Marketing] 4 tab · 22 mã · 14 màn thật (+8 tab trong màn) · cấp 2/3/4 = 8/6/8

1 · Trang chủ — 1 màn · KHÔNG có màn con
    └─ S-10  Trang chủ   (cấp 2) — 3 khối §0b

2 · CSKH — 7 mã · 5 tab con (mặc định: Việc)
    ├─ [tab con] Việc            · S-40  Worklist CSKH          (cấp 2 · mặc định)
    │     └─ S-41  Chi tiết việc chăm sóc                       (cấp 3)
    ├─ [tab con] Khiếu nại       · S-42  Khiếu nại (danh sách)   (cấp 2)
    │     └─ S-43  Chi tiết khiếu nại                           (cấp 3)
    ├─ [tab con] Sau điều trị    · S-44  Chăm sóc sau điều trị   (cấp 2) ─↗ S-21
    ├─ [tab con] Sinh nhật       · S-45  Sinh nhật khách hàng     (cấp 2) ─↗ S-21
    └─ [tab con] Khách không đến · S-46  Khách hẹn không đến       (cấp 2) ─↗ S-21

3 · Khách hàng — 10 mã · 1 tab con (mặc định: Danh sách) — CHỈ ĐỌC
    └─ [tab con] Danh sách · S-20  Danh sách khách hàng          (cấp 2 · mặc định)
          └─ S-21  Hồ sơ khách hàng (chỉ đọc)                    (cấp 3)
                └─ S-21a … S-21h  8 TAB TRONG MÀN — cấp 4, KHÔNG phải màn thật
    KHÔNG có S-22 · S-23 · S-24 · S-25

4 · Tài khoản — 4 màn
    └─ S-60  Tài khoản (cấp 2) → S-61 · S-62 · S-63               (cấp 3)
```

| Tab | Mã | Tên | Loại | Cấp | Cha | Quyền | Mục đích · Ghi chú |
|---|---|---|---|---|---|---|---|
| Trang chủ | S-10 | Trang chủ | Màn | 2 | — (tab Trang chủ) | R | xem khiếu nại chưa xử lý + sinh nhật hôm nay + việc CSKH |
| CSKH › Việc | S-40 | Worklist CSKH | Màn | 2 | — (tab con Việc) | R | **tab con mặc định**; xem 5 loại việc cần chăm sóc |
| CSKH › Việc | S-41 | Chi tiết việc chăm sóc | Màn | 3 | S-40 | RW | gọi/nhắn + ghi kết quả chăm sóc; danh mục kết quả `[?]` |
| CSKH › Khiếu nại | S-42 | Khiếu nại (danh sách) | Màn | 2 | — (tab con Khiếu nại) | R | xem khiếu nại theo trạng thái + loại |
| CSKH › Khiếu nại | S-43 | Chi tiết khiếu nại | Màn | 3 | S-42 | RW | xử lý khiếu nại: đổi trạng thái + ghi nội dung |
| CSKH › Sau điều trị | S-44 | Chăm sóc sau điều trị | Màn | 2 | — (tab con Sau điều trị) | R | xem khách cần chăm sóc sau điều trị; chạm khách → `S-21` |
| CSKH › Sinh nhật | S-45 | Sinh nhật khách hàng | Màn | 2 | — (tab con Sinh nhật) | R | xem khách có sinh nhật theo khoảng ngày; chạm khách → `S-21` |
| CSKH › Khách không đến | S-46 | Khách hẹn không đến | Màn | 2 | — (tab con Khách không đến) | R | xem khách hẹn không đến; chạm khách → `S-21` |
| Khách hàng › Danh sách | S-20 | Danh sách khách hàng | Màn | 2 | — (tab con Danh sách) | R | **tab con mặc định**; tra khách để chăm sóc (chỉ đọc) |
| Khách hàng › Danh sách | S-21 | Hồ sơ khách hàng | Màn | 3 | S-20 | R | xem hồ sơ **chỉ đọc**, hết deep link (D2 — đóng XĐ-05); tab hiện: XĐ-06 |
| Khách hàng › Danh sách | S-21a | Tab Thông tin | Tab trong màn | 4 | S-21 | R | xem thông tin cơ bản (XĐ-06) |
| Khách hàng › Danh sách | S-21b | Tab Lịch hẹn | Tab trong màn | 4 | S-21 | R | xem lịch sử lịch hẹn (XĐ-06); không có nút `Đặt lịch` |
| Khách hàng › Danh sách | S-21c | Tab Dịch vụ & điều trị | Tab trong màn | 4 | S-21 | R | xem gói / tiến trình (XĐ-06) |
| Khách hàng › Danh sách | S-21d | Tab Khám bệnh | Tab trong màn | 4 | S-21 | R | xem lịch sử ca khám (XĐ-06) |
| Khách hàng › Danh sách | S-21e | Tab Đơn thuốc | Tab trong màn | 4 | S-21 | R | xem đơn thuốc (XĐ-06 — cân nhắc ẩn) |
| Khách hàng › Danh sách | S-21f | Tab Thanh toán | Tab trong màn | 4 | S-21 | R | xem công nợ (XĐ-06 — cân nhắc ẩn, thu phí ✖) |
| Khách hàng › Danh sách | S-21g | Tab Tiền sử | Tab trong màn | 4 | S-21 | R | xem dị ứng / bệnh nền (XĐ-06 — cân nhắc ẩn, dữ liệu y) |
| Khách hàng › Danh sách | S-21h | Tab CSKH & khiếu nại | Tab trong màn | 4 | S-21 | R | **tab trọng tâm**: xem lịch sử chăm sóc / khiếu nại |
| Tài khoản | S-60 | Tài khoản | Màn | 2 | — (tab Tài khoản) | R | xem tên, vai trò, chi nhánh |
| Tài khoản | S-61 | Đổi mật khẩu | Màn | 3 | S-60 | W | đổi mật khẩu tài khoản |
| Tài khoản | S-62 | Cài đặt | Màn | 3 | S-60 | RW | thông báo, bảo mật (link `S-05`), ngôn ngữ |
| Tài khoản | S-63 | Trợ giúp / phiên bản | Màn | 3 | S-60 | R | xem hotline + phiên bản app |

**Đếm:** **22 mã · 14 màn thật** · cấp 2/3/4 = **8/6/8** · **4 tab** · **6 tab con** · **8 tab trong màn** · 0 filter · 3 link chéo (`S-44` · `S-45` · `S-46` → `S-21`, không đếm).
**Không có quyền:** `S-13` · `S-15` · `S-22` · `S-23` · `S-24` · `S-25` · `S-30` · `S-31` · `S-32` · `S-33` · `S-34` · `S-50` · `S-51` · `S-52`.

---

## 6. Admin chi nhánh — 4 tab · 28 mã · 20 màn thật

> **Việc chính (≤ 3 chạm):** mở app → tab `Vận hành` → tab con `Khách hàng` (`S-20`, **mặc định**) → chạm khách = `S-21`. Hoặc: tab `Vận hành` → tab con `Cần thu` (`S-50`) — **chỉ xem**, không thu tiền tại chỗ.
> **Toàn bộ nghiệp vụ ở dạng CHỈ ĐỌC** (QĐ #5): `roles-permissions.md:44` — Admin CN *"xem tất cả, **không thao tác chuyên môn**"*; `brief.md:57` — role `Quản lý` chỉ cần *"Dashboard rút gọn, hoa hồng cá nhân"*; `brief.md:85` — quản trị/phân quyền/danh mục = **Không**. ⇒ **không** tab `Khám bệnh`; **không** màn ghi nghiệp vụ. Ngoại lệ duy nhất là tự phục vụ tài khoản: `S-61` `S-62` (như mọi role).
> Tab 2 **`Vận hành` là tab NHÓM** (không phải module) chứa 4 tab con trỏ vào module đã có.
> **Bỏ so với bản 3:** `S-14` `S-30` `S-31` `S-32` `S-33` `S-34` (tab `Khám bệnh`) · `S-22` `S-24` `S-51` `S-52` (màn ghi). Không màn nào thành mồ côi — cả 10 mã vẫn thuộc role khác.

```
[Admin chi nhánh] 4 tab · 28 mã · 20 màn thật (+8 tab trong màn) · cấp 2/3/4 = 12/8/8

1 · Trang chủ — 1 màn · KHÔNG có màn con
    └─ S-10  Trang chủ   (cấp 2) — 3 khối §0b (tổng hợp theo quyền, chỉ đọc)

2 · Vận hành (TAB NHÓM, không phải module) — 14 mã · 4 tab con (mặc định: Khách hàng) · CHỈ ĐỌC
    ├─ [tab con] Khách hàng · S-20  Danh sách khách hàng        (cấp 2 · mặc định)
    │     └─ S-21  Hồ sơ khách hàng                             (cấp 3)
    │           └─ S-21a … S-21h  8 TAB TRONG MÀN — cấp 4, KHÔNG phải màn thật
    ├─ [tab con] Lịch hẹn   · S-23  Lịch hẹn (theo ngày)        (cấp 2)
    │     └─ S-25  Chi tiết lịch hẹn                            (cấp 3)
    ├─ [tab con] Cần thu    · S-50  Cần thu                     (cấp 2)
    └─ [tab con] Doanh thu  · S-15  Doanh thu tạm tính          (cấp 2) — [?] Q-21

3 · CSKH — 7 mã · 5 tab con (mặc định: Việc) · CHỈ ĐỌC
    ├─ [tab con] Việc            · S-40  Worklist CSKH           (cấp 2 · mặc định) → S-41
    ├─ [tab con] Khiếu nại       · S-42  Khiếu nại (danh sách)   (cấp 2) → S-43
    ├─ [tab con] Sau điều trị    · S-44  Chăm sóc sau điều trị   (cấp 2) ─↗ S-21
    ├─ [tab con] Sinh nhật       · S-45  Sinh nhật khách hàng     (cấp 2) ─↗ S-21
    └─ [tab con] Khách không đến · S-46  Khách hẹn không đến      (cấp 2) ─↗ S-21

4 · Tài khoản — 5 màn
    └─ S-60  Tài khoản (cấp 2) → S-61 · S-62 · S-63 · S-64       (cấp 3)

— (ngoài tab) — 1 mã
    └─ S-13  Cảnh báo tồn kho   (cấp 2) — vào từ section trên S-10; dùng chung màn với Dược sỹ
```

| Tab | Mã | Tên | Loại | Cấp | Cha | Quyền | Mục đích · Ghi chú |
|---|---|---|---|---|---|---|---|
| Trang chủ | S-10 | Trang chủ | Màn | 2 | — (tab Trang chủ) | R | xem tổng hợp chỉ số theo quyền (3 khối §0b) |
| Vận hành › Khách hàng | S-20 | Danh sách khách hàng | Màn | 2 | — (tab con Khách hàng) | R | **tab con mặc định** của `Vận hành`; tra khách của chi nhánh |
| Vận hành › Khách hàng | S-21 | Hồ sơ khách hàng | Màn | 3 | S-20 | R | xem hồ sơ khách; chứa 8 tab trong màn; **không sửa** (QĐ #5) |
| Vận hành › Khách hàng | S-21a | Tab Thông tin | Tab trong màn | 4 | S-21 | R | xem thông tin cơ bản của khách |
| Vận hành › Khách hàng | S-21b | Tab Lịch hẹn | Tab trong màn | 4 | S-21 | R | xem lịch sử lịch hẹn; **không có** nút `Đặt lịch` (Admin không có `S-24` — QĐ #5) |
| Vận hành › Khách hàng | S-21c | Tab Dịch vụ & điều trị | Tab trong màn | 4 | S-21 | R | xem gói / tiến trình; dữ liệu `[?]` |
| Vận hành › Khách hàng | S-21d | Tab Khám bệnh | Tab trong màn | 4 | S-21 | R | xem lịch sử ca khám của khách (chỉ đọc — khác tab `Khám bệnh` đã bỏ) |
| Vận hành › Khách hàng | S-21e | Tab Đơn thuốc | Tab trong màn | 4 | S-21 | R | xem đơn thuốc; **không** kê đơn |
| Vận hành › Khách hàng | S-21f | Tab Thanh toán | Tab trong màn | 4 | S-21 | R | xem công nợ; **không thu tiền** (Admin không có `S-51`) |
| Vận hành › Khách hàng | S-21g | Tab Tiền sử | Tab trong màn | 4 | S-21 | R | xem dị ứng / bệnh nền; dữ liệu `[?]` |
| Vận hành › Khách hàng | S-21h | Tab CSKH & khiếu nại | Tab trong màn | 4 | S-21 | R | xem lịch sử chăm sóc / khiếu nại; **không ghi kết quả** |
| Vận hành › Lịch hẹn | S-23 | Lịch hẹn (theo ngày) | Màn | 2 | — (tab con Lịch hẹn) | R | xem lịch hẹn theo ngày; **cùng frame** với Bác sĩ / Hotline / Kế toán, khác quyền |
| Vận hành › Lịch hẹn | S-25 | Chi tiết lịch hẹn | Màn | 3 | S-23 | R | xem 1 lịch hẹn; **không** sửa / huỷ / gửi xác nhận |
| Vận hành › Cần thu | S-50 | Cần thu | Màn | 2 | — (tab con Cần thu) | R | xem khoản phải thu / đã thu / còn lại của chi nhánh; **không thu tiền** (Admin không có `S-51`) |
| Vận hành › Doanh thu | S-15 | Doanh thu tạm tính | Màn | 2 | — (tab con Doanh thu) | R | xem doanh thu tạm tính của chi nhánh; `[?]` Q-21 |
| CSKH › Việc | S-40 | Worklist CSKH | Màn | 2 | — (tab con Việc) | R | **tab con mặc định** của `CSKH`; xem 5 loại việc |
| CSKH › Việc | S-41 | Chi tiết việc chăm sóc | Màn | 3 | S-40 | R | xem việc + kết quả chăm sóc đã ghi; **không gọi/nhắn/ghi kết quả** |
| CSKH › Khiếu nại | S-42 | Khiếu nại (danh sách) | Màn | 2 | — (tab con Khiếu nại) | R | xem khiếu nại theo trạng thái + loại |
| CSKH › Khiếu nại | S-43 | Chi tiết khiếu nại | Màn | 3 | S-42 | R | xem nội dung xử lý; **không đổi trạng thái** |
| CSKH › Sau điều trị | S-44 | Chăm sóc sau điều trị | Màn | 2 | — (tab con Sau điều trị) | R | xem khách cần chăm sóc; chạm khách → `S-21` (link chéo) |
| CSKH › Sinh nhật | S-45 | Sinh nhật khách hàng | Màn | 2 | — (tab con Sinh nhật) | R | xem khách có sinh nhật; chạm khách → `S-21` (link chéo) |
| CSKH › Khách không đến | S-46 | Khách hẹn không đến | Màn | 2 | — (tab con Khách không đến) | R | xem khách hẹn không đến; chạm khách → `S-21` (link chéo) |
| Tài khoản | S-60 | Tài khoản | Màn | 2 | — (tab Tài khoản) | R | xem tên, vai trò, chi nhánh |
| Tài khoản | S-61 | Đổi mật khẩu | Màn | 3 | S-60 | W | đổi mật khẩu của chính mình (tự phục vụ, như mọi role) |
| Tài khoản | S-62 | Cài đặt | Màn | 3 | S-60 | RW | thông báo, bảo mật (link `S-05`), ngôn ngữ |
| Tài khoản | S-63 | Trợ giúp / phiên bản | Màn | 3 | S-60 | R | xem hotline + phiên bản app |
| Tài khoản | S-64 | Hoa hồng cá nhân | Màn | 3 | S-60 | R | **QĐ #6** — xem hoa hồng của chính mình; **Giai đoạn 2** (`brief.md:192`); công thức / % / kỳ chi trả `[?]` ⇒ **XĐ-32 · Q-97** (chưa có thực thể → blocker wireframe) |
| — (ngoài tab) | S-13 | Cảnh báo tồn kho | Màn | 2 | S-10 | R | xem cảnh báo hết hàng / sắp hết của chi nhánh; **không có tab riêng**, vào từ section trên `S-10`; **dùng chung màn với Dược sỹ**; `[?]` XĐ-25 |

**Đếm:** **28 mã · 20 màn thật** · cấp 2/3/4 = **12/8/8** · **4 tab** · **9 tab con** (2 tab có tab con, đều có mặc định: `Vận hành` 4 · `CSKH` 5) · **8 tab trong màn** · 0 filter · **3 link chéo** (`S-44` · `S-45` · `S-46` → `S-21`, không đếm nên **không có dòng `Loại = Link chéo`** trong bảng này).
**Không có quyền:** `S-22` · `S-24` · `S-30` · `S-31` · `S-32` · `S-33` · `S-34` · `S-51` · `S-52` (**9 mã** — tất cả thuộc role khác, Admin chỉ xem-chung ở `S-31` `/` `S-33` khi có quyền xem bệnh án của chi nhánh *[?]*). `S-14` **không còn trong hệ thống** nên không liệt kê.
`S-13` **không phải link chéo**: màn ngoài tab, cấp 2 dưới `S-10` (vào từ section Cảnh báo tồn kho).

---

## 7. Khách hàng (Patient App) — 5 tab · 29 màn

> **Ngoài phạm vi đợt này** (brief: chỉ làm Staff App). Giữ nguyên như bản 2 để không mất dấu; Patient chỉ bắt đầu sau khi XĐ-09 có câu trả lời (IA §10).
> Không kế thừa 6 vai trò Staff — quyền là "chỉ dữ liệu của chính mình". `R`/`RW` dưới đây là **trên bản ghi của chính mình**.

| Tab | Mã | Tên | Quyền | Ghi chú |
|---|---|---|---|---|
| — (auth) | P-00 | Splash | R | entry của app |
| — (auth) | P-01 | Đăng nhập | W | SĐT/mật khẩu + sinh trắc học |
| — (auth) | P-02 | Đăng ký | W | 3 bước SĐT → OTP → mật khẩu; backend `[?]` XĐ-09 |
| — (auth) | P-03 | Liên kết hồ sơ | W | xác thực thêm `[?]` Q-12 — XĐ-09 |
| — (auth) | P-04 | Quên mật khẩu | W | OTP |
| — (auth) | P-05 | Khoá phiên | RW | sinh trắc học |
| Trang chủ | P-10 | Trang chủ | R | lịch sắp tới, nhắc tái khám, shortcut đặt lịch |
| Trang chủ | P-60 | Trung tâm thông báo | R | mở từ bell trên header của P-10, không phải tab riêng |
| Lịch hẹn | P-20 | Lịch hẹn của tôi | R | tab con Sắp tới · Đã qua · Đã huỷ |
| Lịch hẹn | P-21 | Chi tiết lịch hẹn | R | đích của push nhắc lịch; "Chờ xác nhận" phụ thuộc Q-04 |
| Lịch hẹn | P-22 | Đặt lịch | W | wizard 5 bước |
| Lịch hẹn | P-23 | Đổi giờ | W | `[?]` Q-11 — XĐ-08 |
| Lịch hẹn | P-24 | Huỷ lịch | W | `[?]` Q-11 — XĐ-08 |
| Sức khoẻ | P-30 | Sức khoẻ | R | tab con Lịch sử khám · Đơn thuốc · Gói dịch vụ · Bệnh án |
| Sức khoẻ | P-31 | Chi tiết lần khám | R | ẩn ghi chú nội bộ |
| Sức khoẻ | P-32 | Danh sách đơn thuốc | R | |
| Sức khoẻ | P-33 | Chi tiết đơn thuốc | R | cấu trúc dòng thuốc `[?]` |
| Sức khoẻ | P-34 | Gói dịch vụ / tiến trình | R | API `service-customer` chưa xác nhận |
| Sức khoẻ | P-35 | Bệnh án của tôi | RW | `W` = gửi yêu cầu tải + ghi log lượt xem/tải (brief §4) |
| Thanh toán | P-40 | Thanh toán | R | phiếu thu + công nợ hiện tại |
| Thanh toán | P-41 | Chi tiết phiếu thu | R | hình thức thu `[?]` Q-14 |
| Tài khoản | P-50 | Tài khoản | R | |
| Tài khoản | P-51 | Hồ sơ cá nhân | R | hạng khách `[?]` (IA §9 #9) |
| Tài khoản | P-52 | Sửa email / địa chỉ | W | email không có trên web `[?]` |
| Tài khoản | P-53 | Đổi số điện thoại | W | OTP số mới + cảnh báo |
| Tài khoản | P-54 | Cài đặt thông báo | RW | |
| Tài khoản | P-55 | Khiếu nại / góp ý | W | |
| Tài khoản | P-56 | Khiếu nại của tôi | R | |
| Tài khoản | P-57 | Trợ giúp / hotline | R | |

**Đếm:** **29 mã = 29 màn thật** · 5 tab bottom nav + auth shell · 0 tab trong màn · không đếm vào M1/M2 của Staff.

---

## Ma trận tab × role

> Số trong ngoặc = **số tab con** của tab đó. `✔` = role có tab; `✖` = không có.

| Vai trò | Số tab | Trang chủ | Khách hàng | Khám bệnh | CSKH | Thu phí | Kho | Vận hành (tab nhóm) | Tài khoản | Ngoài tab |
|---|---|---|---|---|---|---|---|---|---|---|
| Bác sĩ | 4 | `S-10` | ✔ (1) | ✔ (3) | ✖ | ✖ | ✖ | ✖ | `S-60` | ✖ |
| Hotline / Lễ tân | 5 | `S-10` | ✔ (2) | ✖ | ✔ (5) | ✔ (1) | ✖ | ✖ | `S-60` | ✖ |
| Kế toán | 4 | `S-10` | ✔ (2) | ✖ | ✖ | ✔ (2) | ✖ | ✖ | `S-60` | ✖ |
| Dược sỹ | 3 | `S-10` | ✖ | ✖ | ✖ | ✖ | ✔ (2) | ✖ | `S-60` | ✖ |
| Marketing | 4 | `S-10` | ✔ (1) | ✖ | ✔ (5) | ✖ | ✖ | ✖ | `S-60` | ✖ |
| Admin chi nhánh | 4 | `S-10` | ✔ *(trong `Vận hành`)* | ✖ | ✔ (5) | ✔ *(trong `Vận hành`)* | ✖ | ✔ (4) | `S-60` | `S-13` |

- Không role nào >5 tab. `Trang chủ` luôn tab 1, `Tài khoản` luôn tab cuối.
- `Vận hành` **là tab nhóm, không phải module** — 4 tab con của nó render **frame gốc** của module đã có (`S-20` · `S-23` · `S-50` · `S-15`) ⇒ **không sinh module mới** (M1 vẫn 7).
- `Kho` là **nhãn mới** của module cũ `Cảnh báo kho` (D3) — cùng module, cùng màn `S-13`. Admin không có tab `Kho`, chỉ vào `S-13` từ section `S-10`.
- **Admin không còn tab `Khám bệnh`** (QĐ #5): 4 tab, **toàn bộ nghiệp vụ là `R`** — bỏ `S-14` `S-30` `S-31` `S-32` `S-33` `S-34` (tab) và `S-22` `S-24` `S-51` `S-52` (màn ghi). `S-21d` Tab Khám bệnh **trong hồ sơ khách** vẫn còn, nhưng là `R` — không phải tab `Khám bệnh` của role.
- `Khách hàng` là **nhãn mới** của module cũ `Tiếp đón` (đổi toàn cục, chỉ đổi nhãn).

---

## Link chéo (không phải cấp con — KHÔNG đếm)

| Từ | Tới | Role | Nghĩa |
|---|---|---|---|
| `S-34` Đơn đã kê | `S-21e` Tab Đơn thuốc | Bác sĩ · Dược sỹ | chạm 1 đơn → mở frame `S-21` với tab Đơn thuốc đang chọn; **không có màn chi tiết đơn riêng** (state `[?]` Q-95). **Admin không còn** đường này (bỏ `S-34` — QĐ #5) |
| `S-23` Lịch hẹn (tab Lịch khám) | `S-31` Ca khám | Bác sĩ | **đi thẳng** (QĐ-5), không qua danh sách trung gian — đây là **entry thứ 2** của `S-31`, không phải cha–con |
| `S-21e` Tab Đơn thuốc | `S-32` Kê đơn | Bác sĩ | nút `Kê đơn` trong hồ sơ khách |
| `S-21b` Tab Lịch hẹn | `S-24` Đặt lịch hẹn | Hotline | nút `Đặt lịch` với khách chọn sẵn; **Bác sĩ không có** `S-24` (QĐ-5) · **Admin không có** `S-24` (QĐ #5) |
| `S-44` · `S-45` · `S-46` | `S-21` Hồ sơ khách hàng | Hotline · Marketing · Admin | chạm tên khách trong danh sách CSKH |
| `S-60` Cài đặt (`S-62`) | `S-05` Cài đặt bảo mật | cả 6 role | link sang auth shell |

---

## Cần chốt trước khi vẽ

| # | Vấn đề | Ảnh hưởng | Ai | Trạng thái |
|---|---|---|---|---|
| **XĐ-01** | ~~Xung đột Admin — tab `Khám bệnh`~~ — **ĐÃ CHỐT:** Admin **bỏ tab `Khám bệnh`** (`S-14` `S-30` `S-31` `S-32` `S-33` `S-34`) và **bỏ mọi màn ghi** (`S-22` `S-24` `S-51` `S-52`); giữ `Vận hành` (4 tab con) + `CSKH` (5 tab con) + `S-13` ở dạng **chỉ đọc**. **37 mã → 28 mã · 29 → 20 màn thật · 15/12/10 → 12/8/8** | Admin / 10 mã trên | User | **ĐÓNG 27/11/2026 — QĐ #5** (`brief.md:57`, `brief.md:85`, `roles-permissions.md:44`) |
| XĐ-02 | Xung đột Admin — Thu phí (deep link) | Admin / `S-50` `S-51` `S-52` | User | **ĐÓNG 26/11/2026 — D3** (tab con `Cần thu` của `Vận hành`) |
| XĐ-03 | `S-22` Tạo khách hàng của Kế toán: web 23/24 quyền, IA §6 chỉ ghi "chỉ xem" | Kế toán / `S-22` | BA | MỞ |
| XĐ-04 | Dược sỹ xem đơn thuốc qua đâu | Dược sỹ / `S-13` `S-34` | User | **ĐÓNG 26/11/2026 — D3** (tab con `Đơn thuốc`) |
| XĐ-05 | Marketing vào `S-21` bằng đường nào | Marketing / `S-20` `S-21` | User | **ĐÓNG 26/11/2026 — D2** (tab `Khách hàng`, chỉ đọc) |
| **XĐ-06** | **Tab nội dung nào của `S-21` hiện cho role nào** (Kế toán · Marketing chỉ đọc; `S-21e` của Admin có nút `Kê đơn` không) | Kế toán · Marketing · Admin / `S-21a…h` | BA | **MỞ** (không chặn vẽ: vẽ đủ 8 tab, ẩn theo quyền khi có kết luận) |
| XĐ-07 | Q-04 — bộ trạng thái lịch hẹn chính thức (có "Chờ xác nhận"?) | `S-23` `S-25` · P-20 | BA | MỞ |
| XĐ-08 | Q-11 — khung giờ đổi/huỷ lịch, có hoàn tiền không | `S-25` · P-23 `P-24` | BA | MỞ |
| XĐ-09 | Q-12 — tài khoản khách + OTP + liên kết hồ sơ | Patient toàn bộ | BA/backend | MỞ |
| **XĐ-10** | **Q-14 — hình thức thu chuẩn + có làm thu nhanh ở MVP + biên nhận** | `S-51` `S-52` · P-41 | BA | **MỞ** (blocker wireframe `S-51`) |
| **XĐ-11** | **Bác sĩ có thật sự chỉ xem lịch hẹn** (IA §6 "✔ (xem)") | Bác sĩ / `S-21b` | BA | **MỞ** — sau QĐ-5, Bác sĩ **không có** `S-24`, `S-25` nên phạm vi đã hẹp lại: chỉ còn quyền ghi trên `S-21b` |
| **XĐ-12** | **Màn "Không có quyền truy cập" chưa có ID** | mọi role Staff | UX/BA | **MỞ** — chưa có mã, không tự sinh |
| **XĐ-13** | **`S-22` với Bác sĩ** | Bác sĩ / `S-22` | BA | **MỞ** — hiện xếp vào "không có quyền" |
| XĐ-21 | 5 role còn lại chưa áp cây cấp màn mới | 5 role | User | **ĐÓNG 26/11/2026 — cả 6 role đã áp `tab → tab con → detail`** |
| **XĐ-22** | **"Đơn chờ kê" chưa có màn nguồn** (`S-32` là form, `S-34` là đơn đã kê) | Bác sĩ / `S-10` | BA | **MỞ** — hệ quả: **không hiện thẻ** "Đơn chờ kê" trên `S-10` (đã áp ở §0b.3) |
| XĐ-23 | Màn lịch hẹn hôm nay có lọc theo bác sĩ không | Bác sĩ / `S-14` `S-34` `S-10` | BA | **ĐÓNG 26/11/2026 — D1** (màn đã bỏ; số "ca khám hôm nay" lấy từ `S-14`, "đơn đã kê" từ `S-34`) |
| XĐ-24 | `S-10` có bộ chọn ngày dùng chung như web `/home` không | mọi role / `S-10` | User | MỞ |
| **XĐ-25** | **`S-13` chưa có trong từ điển dữ liệu** — 2 chỉ số `Hết hàng` / `Sắp hết hàng` chưa có field-level | Dược sỹ · Admin / `S-13` `S-10` | BA/UX | **MỞ** |
| XĐ-27 | Board Figma `10158:213` chưa cập nhật mô hình mới | mọi role | `ui-designer` | **MỞ** (không sửa canvas ở node này) |
| XĐ-28 | `ux/data-model/` + `ux/count-sitemap.py` + board còn theo bản cũ | toàn bộ | `ux-architect` | **ĐÓNG 26/11/2026 phần data-model + script** (đã dọn `S-11`/`S-12`, đổi tên `S-10`/`S-30`/`S-34`, viết lại script). **Còn phần board = XĐ-27** |
| XĐ-29 | `S-11` `S-12` chỉ có ở Bác sĩ (trái D1) | Bác sĩ + 5 role | User | **ĐÓNG 26/11/2026 — D1 bỏ toàn hệ thống**, 2 mã không còn trong sitemap |
| **XĐ-31** | **Mô hình đã chốt vượt 3 ngưỡng của `ux-sitemap`**: tab `CSKH` có **5 tab con** (ngưỡng 4) · **cấp 4** tồn tại ở `S-32` · `S-52` · 8 tab trong màn · tab chỉ có **1 tab con** (Bác sĩ/Marketing › `Khách hàng`; Hotline/Kế toán › `Thu phí`) = **tầng thừa** — đề xuất bỏ tab con, `S-20`/`S-50` làm màn gốc của tab (không đổi số màn/không đổi mã). **Không tự sửa** — ghi nhận để rà sau. Sau QĐ #5 Admin còn 4 tab nhưng **vẫn 5 tab con ở `CSKH`** | Hotline · Marketing · Admin · Bác sĩ | User | **MỞ (ghi nhận)** |
| **XĐ-32** | **`S-64` Hoa hồng cá nhân — phạm vi role + công thức.** Hiện chỉ đặt cho **Admin chi nhánh** (`R`), nhưng `brief.md:82` ghi *"Nhân viên xem hoa hồng của chính mình"* ⇒ có thể **mọi nhân viên** cần màn này (nếu mở cho 6 role: **134 dòng role · M3b 32/37**). Công thức / % / kỳ chi trả chưa có dữ liệu (`Q-97`); **chưa có thực thể `commission`** ⇒ **blocker wireframe `S-64`** — Giai đoạn 2 nên không chặn đợt này | Admin (hoặc 6 role) / `S-64` | BA | **MỚI — MỞ** |

**Câu hỏi cấp màn đã đóng bằng mô hình mới**

| Mã | Kết luận |
|---|---|
| Q-91 | `S-31` = **cấp 3** (cha `S-30`), `S-32` = **cấp 4** (cha `S-31`) — theo mô hình QĐ-4, thay kết luận "cấp 2 / cấp 3" của bản 2 |
| Q-92 | Bác sĩ **không có** `S-24` ⇒ nút `Đặt lịch` trong `S-21b` **không áp dụng** cho Bác sĩ (QĐ-5) |
| Q-93 | `S-25` chỉ còn entry duy nhất = chạm 1 lịch ở `S-23` (Bác sĩ không có `S-25`) |
| Q-94 | `S-33` = **cấp 3** dưới `S-30` (không còn là cấp 4 dưới `S-31`) |
| Q-95 | `S-21e` mở từ `S-34`: state mở **1 đơn** hay **cả danh sách đơn** — **vẫn mở** |
| Q-96 | `S-61` `S-62` `S-63` `S-64` = **cấp 3** dưới `S-60` |

---

## Bàn giao cho UI Designer

1. **Thứ tự vẽ (Staff — 35 frame = 29 màn nghiệp vụ + 6 auth):** `S-20`/`S-21` (+8 tab **trong cùng frame**) → `S-23`/`S-24`/`S-25` → `S-40`/`S-41` → `S-30` (+3 filter)/`S-31` (+`S-32`/`S-33`) → `S-10` (3 khối) → `S-50`/`S-51`/`S-52` → `S-13`/`S-15`/`S-22`/`S-34` → `S-42`…`S-46` → `S-00`…`S-05`, `S-60`…`S-63`, `S-64` (**Giai đoạn 2**). `S-14` **không còn** — không vẽ.
2. **Tab bottom nav KHÔNG vẽ thành frame.** Tab con vẽ thành **segmented/tab bar phụ ngay dưới header** của tab đó, mỗi tab con render **frame màn của nó** — không vẽ thêm frame "tab con".
3. **Màn dùng chung, khác nhau bằng quyền/variant, không nhân bản frame:** `S-10` (6 role) · `S-20` `S-21` (+8 tab) (5 role) · `S-23` (Bác sĩ **chỉ đọc** · Hotline · Kế toán **chỉ đọc** · Admin **chỉ đọc**) · `S-25` (Hotline · Kế toán **R** · Admin **R**) · `S-24` (Hotline) · `S-30` `S-31` `S-33` (Bác sĩ) · `S-34` (Bác sĩ · Dược sỹ) · `S-13` (Dược sỹ · Admin **R**) · `S-40`…`S-46` (3 role: Hotline · Marketing · Admin — Admin chỉ đọc) · `S-15` (Kế toán · Admin **R**) · `S-22` (Hotline · Kế toán) · `S-50` (Hotline · Kế toán · Admin **R**) · `S-51` `S-52` (Hotline · Kế toán; `S-52` **R**) · `S-60`…`S-63` (6 role) · `S-64` (Admin, Giai đoạn 2).
4. **`S-30` = 1 frame + 3 filter** (Chờ khám · Đang khám · Đã khám) — **không vẽ 3 frame**.
5. **`S-34` không có màn chi tiết riêng** → chạm 1 đơn dùng lại frame `S-21` mở sẵn tab Đơn thuốc (chờ Q-95 chốt state).
6. **`S-23` → `S-31` thẳng** (QĐ-5): `S-31` phải có **CTA `Nhận khám`**; không vẽ màn danh sách trung gian.
7. **`S-10` Trang chủ** — 1 frame, 3 khối đúng thứ tự; khối không có quyền **ẩn**; ô Nguồn `[?]` thì **không vẽ thẻ** (không hiện `0` giả); section/shortcut không sinh màn mới.
8. **Quyền chỉ đọc phải thấy rõ:** Bác sĩ (`S-23` — lịch hẹn, ẩn mọi action tạo/sửa/huỷ lịch) · Marketing (`S-20`/`S-21`/`S-21a…h`) · Kế toán (`S-21`, `S-23`, `S-25`) · Dược sỹ (`S-13`, `S-34`, `S-21e`) · **Admin chi nhánh — toàn bộ 20 màn nghiệp vụ (QĐ #5)**: ẩn **mọi** action ghi, kể cả `S-21f` thu tiền và `S-21h` ghi kết quả CSKH; chỉ còn `S-61`/`S-62` là ghi (tự phục vụ tài khoản).
9. **Màn "không có quyền truy cập"** chờ XĐ-12 (chưa có mã).
10. **`S-64` chưa vẽ được**: chưa có thực thể `commission` (`ux/data-model/index.md`) → chỉ dựng khung + `[?]` khi tới Giai đoạn 2 và có `Q-97` (XĐ-32).
11. **Patient App** tạm dừng tới khi XĐ-09 có câu trả lời.
