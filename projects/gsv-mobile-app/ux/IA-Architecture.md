# IA Architecture — GSV Mobile App

> **Sản phẩm:** 2 ứng dụng mobile dùng chung backend với bản Desktop — **Staff App** (nhân viên) và **Patient App** (khách hàng).
> **Ngày:** 26/11/2026 · **Trạng thái:** bản dựng từ dữ liệu web + tài liệu BA, chưa duyệt với khách.
> **Nguồn:**
> - `brief.md` §5–§8 (phạm vi, vai trò, điều chỉnh đặc thù mobile)
> - `projects/clinic-mobile/02-business-analysis/staff-app-modules.md` (M-S1…M-S8)
> - `projects/clinic-mobile/02-business-analysis/patient-app-modules.md` (M-P1…M-P10)
> - `research/web-system/` (khảo sát web thật 26/11/2026 — menu, màn hình, form, enum, phân quyền)
> - `research/web-system/gap-vs-ba.md` (mức đủ dữ liệu từng module)

**Quy ước nhãn trong tài liệu**

| Nhãn | Nghĩa |
|---|---|
| `[BA]` | Có trong tài liệu BA/brief |
| `[Web]` | Lấy từ hệ thống web đang chạy (đã khảo sát) |
| `[Đề xuất]` | Quyết định kiến trúc thông tin của tài liệu này — **chưa được duyệt** |
| `[?]` | Thiếu dữ liệu, không tự quyết |

---

## 1. Nguyên tắc kiến trúc

1. **Hai app, hai IA riêng.** Không dùng chung module, không dùng chung điều hướng, không dùng chung ngôn ngữ UI `[BA]`.
2. **Mobile không tái tạo Desktop.** Web là bảng 12–19 cột + dialog; mobile là danh sách → chi tiết → hành động `[Web]`.
3. **Một backend, một nguồn dữ liệu.** Không có bản sao dữ liệu, không có nghiệp vụ riêng cho mobile `[BA]`.
4. **Menu sinh theo quyền.** Web đã làm đúng: menu đổi theo 6 vai trò `[Web]`. Mobile kế thừa, không hard-code tab cho mọi người.
5. **Độ sâu tối đa 3 chạm** tới mọi hành động chính (xem khách → đặt lịch → lưu; xem việc CSKH → gọi → ghi kết quả).
6. **Thuật ngữ khớp Desktop** `[BA]` — dùng đúng bộ từ trong `research/web-system/glossary.md`.
7. **Trạng thái là hạng nhất.** Mọi danh sách phải trả lời được "việc này đang ở đâu" (lịch hẹn, ca khám, phiếu thu, khiếu nại) — lấy đúng enum của web.

---

## 2. Kiến trúc tổng

```
                    ┌──────────────────────────────┐
                    │   Backend trung tâm (GSV)    │
                    │   API + CSDL dùng chung      │
                    └───────────┬──────────────────┘
                    ┌───────────┴───────────┐
              ┌─────▼─────┐           ┌─────▼─────┐
              │ Staff App │           │Patient App│
              │  6 vai trò│           │ 1 khách   │
              └───────────┘           └───────────┘
```

Ba lớp shell dùng cho cả hai app:

| Lớp | Vai trò | Ví dụ |
|---|---|---|
| **Auth shell** | Trước khi có phiên | Đăng nhập, chọn chi nhánh, khoá phiên |
| **Tab shell** | Điều hướng chính sau đăng nhập | Bottom tab + header + global search |
| **Task shell** | Màn chi tiết / form / wizard | Hồ sơ khách hàng, ca khám, đặt lịch |

Quy tắc: **Task shell luôn là full-screen** (không dùng dialog như web), đóng bằng back; form dài dùng wizard hoặc sheet nhiều bước `[Đề xuất]`.

---

## 3. Mô hình thực thể

```
Chi nhánh ──┬── Nhân viên (vai trò)
            └── Khách hàng ──┬── Lịch hẹn ──┬── Ca khám ──┬── Đơn thuốc
                             │              │             ├── Chỉ định dịch vụ
                             │              │             ├── Ảnh cận lâm sàng
                             │              │             └── Bệnh án (nháp/chờ ký/đã ký)
                             ├── Gói dịch vụ (tiến trình)
                             ├── Phiếu thu ── Dòng thu
                             ├── Việc CSKH (nhắc hẹn, sau điều trị, sinh nhật, no-show)
                             └── Khiếu nại
```

Định danh hiển thị `[Web]`:

| Thực thể | Mã | Ghi chú |
|---|---|---|
| Khách hàng | `Mã KH` | Bắt buộc, có quy tắc sinh mã ở Desktop |
| Lịch hẹn | — | Nhận diện bằng giờ + khách + bác sĩ |
| Ca khám | `Mã khám bệnh` | |
| Đơn thuốc | `Mã` + `Ngày` | |
| Phiếu thu | `Mã phiếu` | Trạng thái: Tạo mới / Hoàn thành / Nộp thiếu |
| Khiếu nại | — | Trạng thái: Chưa xử lý / Đang xử lý / Đã xử lý |

---

## 4. Staff App — IA

### 4.1 Sơ đồ tầng

```
[Auth shell]
 S-00 Splash / kiểm tra phiên
 S-01 Đăng nhập  →  S-02 Chọn chi nhánh (nếu >1)  →  Tab shell
 S-03 Quên mật khẩu
 S-04 Khoá phiên (mở bằng sinh trắc học / mật khẩu)
 S-05 Cài đặt bảo mật

[Tab shell]  (tối đa 5 tab hiển thị, sinh theo quyền — thứ tự + tổ hợp từng vai trò ở §4.3)
 ├─ Trang chủ      → S-10 Trang chủ (3 khối theo vai trò — xem ghi chú §4.3)   luôn tab 1
 ├─ Khám bệnh      → S-30 Danh sách khám                                       ẩn với vai trò không có quyền
 ├─ Khách hàng     → S-20 Danh sách khách hàng                                 nhãn cũ `Tiếp đón`
 ├─ CSKH           → S-40 Worklist CSKH
 ├─ Thu phí        → S-50 Cần thu
 ├─ Kho            → S-13 Cảnh báo tồn kho                                     chỉ Dược sỹ (D3) — nhãn cũ `Cảnh báo kho`
 ├─ Vận hành       → TAB NHÓM, chỉ Admin (D3) — 4 tab con: Khách hàng · Lịch hẹn · Cần thu · Doanh thu
 │                   (KHÔNG phải module, không tính vào M1 — xem §4.3)
 └─ Tài khoản      → S-60 Tài khoản                                            luôn có, luôn ở cuối
```

> Tối đa **5 tab** hiển thị cùng lúc. "Tài khoản" luôn ở cuối. Không dùng drawer trượt cho nghiệp vụ `[Đề xuất]`.
>
> Sơ đồ trên liệt kê **toàn bộ tab có thể có**, không phải 1 role có 8 tab: mỗi role lấy **≤ 5** (Bác sĩ 4 · Hotline 5 · Kế toán 4 · Dược sỹ 3 · Marketing 4 · Admin 5).
> **7 module chức năng** = 7 nhãn tab nghiệp vụ: `Trang chủ` · `Khách hàng` · `Khám bệnh` · `CSKH` · `Thu phí` · `Kho` · `Tài khoản` (M1 = 7, xem `ux/sitemap-metrics.md`). `Vận hành` **không** phải module — xem ghi chú §4.3.

### 4.2 Screen inventory

| ID | Màn hình | Tầng | Thành phần chính | Nguồn web | Module |
|---|---|---|---|---|---|
| S-00 | Splash / kiểm tra phiên | 0 | logo, trạng thái tải | — | M-S1 |
| S-01 | Đăng nhập | 0 | username, password, ghi nhớ, quên mật khẩu | `/login` | M-S1 |
| S-02 | Chọn chi nhánh | 0 | danh sách chi nhánh, nhớ lựa chọn | modal `Khởi tạo – Chọn chi nhánh` | M-S1 |
| S-03 | Quên mật khẩu | 0 | luồng khôi phục `[?]` Q-01 | — | M-S1 |
| S-04 | Khoá phiên | 0 | Face ID/vân tay, fallback mật khẩu | — | M-S1 |
| S-05 | Cài đặt bảo mật | 1 | bật sinh trắc học, thời gian tự khoá | — | M-S1 |
| **S-10** | **Trang chủ** | 1 | 3 khối cố định theo quyền: (1) **thống kê** của vai trò · (2) **shortcut** module · (3) **section** theo tính năng; pull-to-refresh; nội dung lấy từ các màn đã có (`S-13` `S-15` `S-23` `S-40` `S-42` `S-45` `S-50`) — **không có màn con, không có màn mới** | `/home` | M-S2 |
| S-13 | Cảnh báo tồn kho | 2 | hết hàng / sắp hết, **chỉ đọc** | widget `/home` | M-S2 — tab con `Tồn kho` của tab `Kho` (Dược sỹ, D3); Admin chỉ vào từ section `S-10` (**ngoài tab**) |
| S-15 | Doanh thu tạm tính | 2 | số tạm tính + nhãn thời điểm `[?]` Q-21 | `/report/fin` (chưa khảo sát) | M-S2 |
| **S-20** | **Danh sách khách hàng** | 1 | search SĐT/tên/mã, filter chi nhánh, infinite scroll | `/customer` | M-S3/M-S4 |
| S-21 | Hồ sơ khách hàng | 3 | header (tên, mã KH, hạng `[?]`, chi nhánh) + 8 tab cuộn ngang | `/customer` chi tiết | M-S3 |
| S-21a | ├ Tab Thông tin | 3 | field từ form khách hàng | form `/customer` | M-S3 |
| S-21b | ├ Tab Lịch hẹn | 3 | timeline lịch của khách | `/appointment` | M-S3 |
| S-21c | ├ Tab Dịch vụ & điều trị | 3 | gói, tổng buổi, đã dùng/còn lại, hạn | `[?]` không có màn | M-S3 |
| S-21d | ├ Tab Khám bệnh | 3 | danh sách ca khám | `/examination` | M-S3 |
| S-21e | ├ Tab Đơn thuốc | 3 | danh sách đơn + nút kê đơn (bác sĩ) | `/prescription` | M-S3/M-S6 |
| S-21f | ├ Tab Thanh toán | 3 | phiếu thu, phải thu/đã thu/còn lại | `/fin-pending` | M-S3/M-S7 |
| S-21g | ├ Tab Tiền sử | 3 | dị ứng, bệnh nền — **cảnh báo nổi bật** | `[?]` chưa thấy | M-S3 |
| S-21h | └ Tab CSKH & khiếu nại | 3 | lịch sử chăm sóc + khiếu nại | `/care`, `/complain` | M-S3/M-S5 |
| S-22 | Tạo khách hàng | 3 | form 9 field (2 bắt buộc) | dialog `Thêm mới` | M-S3/M-S4 |
| S-23 | Lịch hẹn (theo ngày) | 2 | 2 chế độ: danh sách / lưới giờ | `/appointment` | M-S4 |
| S-24 | Đặt lịch hẹn | 3 | wizard: khách → chi nhánh/bác sĩ/dịch vụ → ngày + giờ → xác nhận | dialog `Lịch hẹn` | M-S4 |
| S-25 | Chi tiết lịch hẹn | 3 | thông tin, sửa/huỷ, gửi xác nhận | `[?]` chưa có chi tiết | M-S4 |
| **S-30** | **Danh sách khám** | 1 | sắp theo thứ tự chờ, chỉ ca của bác sĩ đăng nhập | `/examination` | M-S6 |
| S-31 | Ca khám | 3 | 5 section nội dung khám + ảnh + chỉ định + nút kê đơn | `[?]` chưa mở | M-S6/M-S8 |
| S-32 | Kê đơn | 3 | danh mục thuốc, liều, số lượng, lời dặn, mẫu câu | dialog `/prescription` | M-S6 |
| S-33 | Bệnh án (tra cứu & xem) | 2 | search mã/tên/SĐT/ngày/chẩn đoán; trạng thái ký | `[?]` chưa thấy màn | M-S8 |
| S-34 | Đơn đã kê | 2 | danh sách + xem | `/prescription` | M-S6 |
| **S-40** | **Worklist CSKH** | 1 | 5 loại việc, nhóm hôm nay/quá hạn, action trên dòng | 5 màn CSKH | M-S5 |
| S-41 | Chi tiết việc chăm sóc | 3 | thông tin khách + gọi/nhắn + ghi kết quả | `[?]` Q-17 | M-S5 |
| S-42 | Khiếu nại (danh sách) | 2 | filter trạng thái + loại | `/complain` | M-S5 |
| S-43 | Chi tiết khiếu nại | 3 | nội dung, xử lý, đổi trạng thái | `[?]` Q-18 | M-S5 |
| S-44 | Chăm sóc sau điều trị | 2 | danh sách + buổi điều trị liên quan | `/care` | M-S5 |
| S-45 | Sinh nhật khách hàng | 2 | danh sách theo khoảng ngày | `/holiday` | M-S5 |
| S-46 | Khách hẹn không đến | 2 | danh sách no-show | `/customer-care/missed-appointment` | M-S5 |
| **S-50** | **Cần thu** | 1 | khoản chưa thu: tên hàng, phải thu/đã thu/còn lại | `/fin-pending` | M-S7 |
| S-51 | Thu nhanh | 3 | chọn khoản, hình thức, xác nhận `[?]` GĐ2 | `/fin-receipt` (chưa mở được) | M-S7 |
| S-52 | Biên nhận điện tử | 3 | xem/chia sẻ `[?]` Q-14 | — | M-S7 |
| **S-60** | **Tài khoản** | 1 | tên, username, vai trò, chi nhánh | menu tài khoản | M-S1 |
| S-61 | Đổi mật khẩu | 2 | mật khẩu cũ/mới | `Đổi mật khẩu` | M-S1 |
| S-62 | Cài đặt | 2 | thông báo, bảo mật, ngôn ngữ | `[?]` | M-S1 |
| S-63 | Trợ giúp / phiên bản | 2 | hotline, phiên bản app | — | M-S1 |
| **S-64** | **Hoa hồng cá nhân** | 2 | hoa hồng của chính nhân viên đăng nhập: kỳ · doanh số tính hoa hồng · % · số tiền · trạng thái chi trả — **toàn bộ `[?]` Q-97**, **Giai đoạn 2** (`brief.md:192`) | `[?]` chưa khảo sát phân hệ hoa hồng | M-S2 (Dashboard rút gọn — XĐ-32) |

> **Cột `Tầng` ≠ cột `Cấp` của sitemap.** `Tầng` là lớp gốc của IA (0 = trước phiên · 1 = màn gốc của tab · 2 = danh sách / màn phụ · 3 = chi tiết / form) và **không đổi theo vai trò**.
> `Cấp` **đổi theo từng vai trò** nên chỉ ghi ở `ux/sitemap-by-role.md`; từ 26/11/2026 **chỉ còn 1 định nghĩa duy nhất** áp cho **cả 6 role** (QĐ-4 — đóng XĐ-21):
> - **1** = **tab bottom nav** — *không phải màn*, không có mã, không có frame;
> - **2** = **màn gốc của tab** hoặc **màn của tab con** (có mã + frame riêng);
> - **3** = **detail** của màn cấp 2;
> - **4** = **detail của detail** — chỉ còn `S-32` Kê đơn · `S-52` Biên nhận.
> `S-21a…S-21h` **không bao giờ là màn riêng**: luôn là **tab cuộn ngang trong 1 frame `S-21`**, ghi `Cấp = 4` (vị trí trong cây) nhưng **không frame**, **không đếm vào màn thật** (quy ước ID: `S-xxa…`).

### 4.3 Bottom tab theo vai trò

Sinh theo quyền `[Web]` (ma trận `/role`) + `[Đề xuất]`:

| Vai trò | Số tab | Trang chủ | Khách hàng | Khám bệnh | CSKH | Thu phí | Kho | Vận hành (tab nhóm) | Tài khoản |
|---|---|---|---|---|---|---|---|---|---|
| Bác sĩ | 4 | ✔ | ✔ | ✔ | — | — | — | — | ✔ |
| Hotline / Lễ tân | 5 | ✔ | ✔ | — | ✔ | ✔ | — | — | ✔ |
| Kế toán | 4 | ✔ | ✔ | — | — | ✔ | — | — | ✔ |
| Dược sỹ | 3 | ✔ | — | — | — | — | ✔ | — | ✔ |
| Marketing | 4 | ✔ | ✔ | — | ✔ | — | — | — | ✔ |
| Admin chi nhánh | **4** | ✔ | ✔ *(trong `Vận hành`)* | — *(bỏ tab theo QĐ #5)* | ✔ | ✔ *(trong `Vận hành`)* | — *(có `S-13` ngoài tab)* | ✔ | ✔ |

> Quy tắc: nếu vai trò không có quyền với một tab, **ẩn hoàn toàn** (không disable) `[Đề xuất]`. Deep link vào tab bị chặn → màn "Không có quyền truy cập" (**XĐ-12**: chưa có ID).
> Thứ tự tab trong bảng là thứ tự hiển thị thật của role đó (trái → phải). `Trang chủ` luôn tab 1, `Tài khoản` luôn tab cuối.
> **`Vận hành` (Admin) là tab NHÓM, không phải module (D3 — đóng XĐ-02):** nó chứa **4 tab con** `Khách hàng` · `Lịch hẹn` · `Cần thu` · `Doanh thu`; mỗi tab con render **frame gốc của module đã có** (`S-20` · `S-23` · `S-50` · `S-15`) ⇒ không sinh module mới, **không tính vào M1** (M1 = 7 vẫn đúng).
> **`Kho` (Dược sỹ) là nhãn mới của module cũ `Cảnh báo kho` (D3 — đóng XĐ-04)** — cùng module, cùng màn `S-13`; 2 tab con `Tồn kho` (`S-13`) · `Đơn thuốc` (`S-34`).
> **`Khách hàng` là nhãn mới của module cũ `Tiếp đón`** (đổi toàn cục 26/11/2026, chỉ đổi nhãn). Marketing **thêm** tab này (3 → 4 tab — D2, đóng XĐ-05).
> Cột `Khách hàng` **5 role** (thêm Marketing); cột `Thu phí` 3 role (Hotline · Kế toán · Admin); cột `Kho` **1 role** (Dược sỹ); cột `Khám bệnh` **1 role** (Bác sĩ — Admin bỏ tab theo **QĐ #5**) ⇒ M3 = **5/7 module dùng chung** (bản 3 ghi 6/7 vì Admin còn tab `Khám bệnh`).
>
> **QĐ #5 (27/11/2026 — đóng XĐ-01): Admin chi nhánh thu về đúng brief.** `brief.md:57` cho role `Quản lý` *"Dashboard rút gọn, hoa hồng cá nhân"*; `brief.md:85` ghi quản trị/phân quyền/danh mục = **Không**; `roles-permissions.md:44` ghi Admin CN *"xem tất cả, **không thao tác chuyên môn**"*. ⇒ Admin **4 tab**, **bỏ tab `Khám bệnh`** (`S-14` `S-30` `S-31` `S-32` `S-33` `S-34`), **bỏ 4 màn ghi** (`S-22` `S-24` `S-51` `S-52`); giữ `Vận hành` (4 tab con) · `CSKH` (5 tab con) · `S-13` ngoài tab — **tất cả `R`**. Số Admin: **28 mã · 20 màn thật · 4 tab · cấp 2/3/4 = 12/8/8**. `S-14` mất role cuối ⇒ **bỏ toàn hệ thống** (đóng F6). Thêm **`S-64` Hoa hồng cá nhân** (QĐ #6) ⇒ role rows **138 → 129**, union **43 mã / 35 frame không đổi**.

> **Mô hình trong tab — 1 quy ước duy nhất cho cả 6 role (`tab → tab con → detail`, QĐ-4 — đóng XĐ-21):**
> **Tab bottom nav = cấp 1** (không phải màn) → **tab con** (segmented/tab bar phụ ngay dưới header, **không có mã riêng**, mã thuộc về màn của tab con) → **màn của tab con = cấp 2** (có frame) → **detail = cấp 3** → **detail của detail = cấp 4** (`S-32` · `S-52`).
> - Tab con **≤ 4** và **mỗi tab có tab con phải ghi tab mặc định**. `Trang chủ` (`S-10`) **không có màn con** — 3 khối là preview; "Xem tất cả" mở đúng màn nguồn.
> - Tab theo role: Bác sĩ 4 · Hotline 5 · Kế toán 4 · Dược sỹ 3 · Marketing 4 · **Admin 4** (QĐ #5). Tab con: `Khám bệnh` 3 (`Lịch khám` `S-23` · `DS chờ khám` `S-30` · `Đơn thuốc` `S-34`) · `Khách hàng` 1–2 (`Danh sách` `S-20` / `Lịch hẹn` `S-23`) · `CSKH` 5 (`Việc` `S-40` · `Khiếu nại` `S-42` · `Sau điều trị` `S-44` · `Sinh nhật` `S-45` · `Khách không đến` `S-46`) · `Thu phí` 2 (`Cần thu` `S-50` / `Doanh thu` `S-15`) · `Kho` 2 (`Tồn kho` `S-13` / `Đơn thuốc` `S-34`) · `Vận hành` 4.
> - `S-30` = **1 màn + 3 filter** (Chờ khám · Đang khám · Đã khám) — filter là state, không phải màn. `S-34` chi tiết 1 đơn → mở **`S-21e`** = **link chéo**, không phải cấp con, không đếm lại. `S-23` → `S-31` **thẳng** (QĐ-5), là **entry thứ 2** của `S-31`, không phải cha–con.
> - `S-23` = **lịch hẹn khách đã đặt** (Bác sĩ **chỉ đọc**, lọc theo bác sĩ + ngày) — **khác** `S-30` (list task theo ngày của bác sĩ).
> - **D1 (26/11/2026):** `S-11` Lịch hẹn hôm nay và `S-12` Nhắc hẹn hôm nay **bỏ toàn hệ thống** — nguồn thay thế là `S-23` (lọc ngày) và `S-40` (nhóm "hôm nay").
> - **Ngưỡng `ux-sitemap` bị vượt ở 3 điểm** (ghi nhận, **không tự sửa** — **XĐ-31**): tab `CSKH` có **5 tab con** (ngưỡng 4) · mô hình có **cấp 4** · tab chỉ có **1 tab con** (Bác sĩ/Marketing › `Khách hàng`; Hotline/Kế toán › `Thu phí`) = **tầng thừa** — đề xuất bỏ tab con, `S-20`/`S-50` làm màn gốc của tab (không đổi số màn/không đổi mã).
> Số liệu gốc + bằng chứng: `ux/sitemap-metrics.md` (M1 7 · M2 **43 mã / 35 frame** · Patient 29 · 2 app **72 mã / 64 frame** · **129 dòng role** + 6 auth = **135**).

> **Ghi chú tên tab (user chốt 26/11/2026):** tab 1 là **`Trang chủ`** = màn `S-10`, gồm **3 khối theo vai trò** (thống kê · shortcut module · section theo tính năng); tab cuối là **`Tài khoản`** = màn `S-60`. Thuật ngữ **khớp Patient App** (§5.1 dùng `Trang chủ` / `Tài khoản`). Không đổi ID màn, không đổi số tab. Chi tiết nội dung 3 khối: `ux/sitemap-by-role.md §0b`; `Dashboard` là tên cũ của `S-10`, chỉ còn dùng làm alias trong `ux/data-model/screens-fields.md`.

### 4.4 Quy tắc điều hướng

| Tình huống | Hành vi |
|---|---|
| Từ mọi nơi chạm tên khách | Mở **S-21 Hồ sơ khách hàng** (cùng một màn, không có bản sao theo ngữ cảnh) |
| Từ S-21 tab Lịch hẹn → "Đặt lịch" | Mở S-24 với khách đã chọn sẵn |
| Từ S-30 → chọn ca | Mở S-31; kết thúc khám → quay lại **S-30 giữ vị trí cuộn** |
| Từ **S-23 Lịch hẹn** (`Khám bệnh` › tab con **`Lịch khám`** mặc định, chỉ đọc) → chạm 1 lịch hẹn | Mở **S-31 thẳng** (QĐ-5) — không qua danh sách trung gian; `S-31` có CTA **`Nhận khám`** (không dùng "Bắt đầu"); xong → về `S-23` giữ vị trí cuộn |
| **Bác sĩ** không có `S-24` / `S-25` (QĐ-5) | Tab `S-21b` của Bác sĩ **không có nút `Đặt lịch`**; tab `Khách hàng` của Bác sĩ chỉ còn tab con `Danh sách` |
| Từ S-40 → gọi khách | Mở app điện thoại/Zalo; quay lại **đúng dòng công việc** |
| Từ thẻ/section trên Trang chủ (S-10) | Drill xuống **đúng màn nguồn** ở dạng danh sách đã lọc sẵn — không tạo màn mới, không thêm bộ lọc mới. Màn nguồn: `S-13` `S-15` `S-23` `S-40` `S-42` `S-45` `S-50`. Với **Admin**, `S-50` / `S-15` nằm trong **tab nhóm `Vận hành`** (§4.3); `S-13` là **màn ngoài tab** |
| **Admin chi nhánh — chỉ đọc (QĐ #5)** | Không có tab `Khám bệnh`, không có `S-22` `S-24` `S-51` `S-52` ⇒ **không hiện** nút `Đặt lịch` ở `S-21b`, nút thu tiền ở `S-21f`/`S-50`, nút ghi kết quả ở `S-21h`/`S-41`; `S-25` không có action sửa/huỷ. Chỉ `S-61` `S-62` là ghi (tự phục vụ tài khoản) |
| Trong tab nhóm `Vận hành` (Admin) | 4 tab con là **view của module đã có**; chuyển tab con **không** tạo màn mới, không reset tab bottom nav; mỗi tab con nhớ vị trí cuộn riêng |
| Sau khi lưu form | Về **chi tiết bản ghi vừa tạo**, không về đầu danh sách |
| Từ push | Mở đúng bản ghi (lịch hẹn / khiếu nại / việc CSKH), không mở Trang chủ |
| Global search | 1 ô ở header: tìm khách (SĐT/tên/mã) → S-21; phạm vi khác `[?]` |

**Quy ước ID:** `S-xx` = màn, `S-xxa…` = tab trong màn. ID dùng lại trong wireframe, spec, Figma frame name.

---

## 5. Patient App — IA

### 5.1 Sơ đồ tầng

```
[Auth shell]
 P-00 Splash
 P-01 Đăng nhập
 P-02 Đăng ký: SĐT → OTP → mật khẩu
 P-03 Liên kết hồ sơ (xác thực thêm — [?] Q-12)
 P-04 Quên mật khẩu
 P-05 Khoá phiên (sinh trắc học)

[Tab shell]  5 tab
 ├─ Trang chủ      → P-10
 ├─ Lịch hẹn       → P-20
 ├─ Sức khoẻ       → P-30
 ├─ Thanh toán     → P-40
 └─ Tài khoản      → P-50
```

### 5.2 Screen inventory

| ID | Màn hình | Tầng | Thành phần chính | Dữ liệu web tương ứng | Module |
|---|---|---|---|---|---|
| P-00 | Splash | 0 | logo, kiểm tra phiên | — | M-P1 |
| P-01 | Đăng nhập | 0 | SĐT/mật khẩu, sinh trắc học | — | M-P1 |
| P-02 | Đăng ký | 0 | 3 bước SĐT → OTP → mật khẩu | — | M-P1 |
| P-03 | Liên kết hồ sơ | 0 | xác thực thêm `[?]` Q-12 | — | M-P1 |
| P-04 | Quên mật khẩu | 0 | OTP | — | M-P1 |
| P-05 | Khoá phiên | 0 | sinh trắc học | — | M-P1 |
| **P-10** | **Trang chủ** | 1 | lịch sắp tới, nhắc tái khám, shortcut đặt lịch, thông báo mới | — | M-P10 |
| **P-20** | **Lịch hẹn của tôi** | 1 | tab con: Sắp tới · Đã qua · Đã huỷ | `/appointment` (cột) | M-P4 |
| P-21 | Chi tiết lịch hẹn | 3 | chi nhánh, dịch vụ, bác sĩ, giờ, trạng thái | `/appointment` | M-P4 |
| P-22 | Đặt lịch | 3 | wizard: chi nhánh → dịch vụ → bác sĩ (tuỳ chọn) → khung giờ → ghi chú | form `/appointment` | M-P3 |
| P-23 | Đổi giờ | 3 | chọn slot mới | `[?]` Q-11 | M-P4 |
| P-24 | Huỷ lịch | 3 | lý do + xác nhận | `[?]` Q-11 | M-P4 |
| **P-30** | **Sức khoẻ** | 1 | tab con: Lịch sử khám · Đơn thuốc · Gói dịch vụ · Bệnh án | `/examination`, `/prescription` | M-P5–P7, P9 |
| P-31 | Chi tiết lần khám | 3 | ngày, bác sĩ, chẩn đoán, kết luận (ẩn ghi chú nội bộ) | `/examination` cột | M-P5 |
| P-32 | Danh sách đơn thuốc | 3 | theo lần khám | `/prescription` | M-P6 |
| P-33 | Chi tiết đơn thuốc | 3 | tên thuốc, liều, lời dặn | `[?]` cấu trúc dòng thuốc | M-P6 |
| P-34 | Gói dịch vụ / tiến trình | 3 | tổng buổi, đã dùng, còn lại, hạn dùng | `[?]` API `service-customer` | M-P7 |
| P-35 | Bệnh án của tôi | 3 | yêu cầu tải → PDF + log | `[?]` | M-P9 |
| **P-40** | **Thanh toán** | 1 | phiếu thu, công nợ hiện tại | `/fin-receipt-report`, `/fin-pending` | M-P8 |
| P-41 | Chi tiết phiếu thu | 3 | hình thức, số tiền, ngày, dòng thu | `/fin-receipt-report` cột | M-P8 |
| **P-50** | **Tài khoản** | 1 | hồ sơ + cài đặt + hỗ trợ | form `/customer` | M-P2, M-P10 |
| P-51 | Hồ sơ cá nhân | 2 | họ tên, ngày sinh, giới tính, mã KH, hạng | form `/customer` | M-P2 |
| P-52 | Sửa email / địa chỉ | 3 | 2 field `[?]` email không có trên web | form `/customer` | M-P2 |
| P-53 | Đổi số điện thoại | 3 | OTP số mới + cảnh báo | — | M-P2 |
| P-54 | Cài đặt thông báo | 2 | loại thông báo nhận | — | M-P10 |
| P-55 | Khiếu nại / góp ý | 2 | form: loại, nội dung, ảnh `[?]` | form `/complain` | M-P10 |
| P-56 | Khiếu nại của tôi | 2 | danh sách + trạng thái | `/complain` | M-P10 |
| P-57 | Trợ giúp / hotline | 2 | gọi phòng khám | — | M-P10 |
| P-60 | Trung tâm thông báo | 2 | danh sách push (bell trên header) | — | M-P10 |

### 5.3 Quy tắc điều hướng

| Tình huống | Hành vi |
|---|---|
| Lần đầu mở app | P-01 → P-02 (nếu chưa có tài khoản) → P-03 (nếu SĐT trùng hồ sơ) |
| Đặt lịch xong | Về **P-21** với trạng thái "Chờ xác nhận" + ghi rõ đang chờ phòng khám duyệt `[BA]` |
| Huỷ lịch | Xác nhận 2 bước, không hoàn tác; ngoài khung cho phép → chỉ dẫn gọi phòng khám `[?]` Q-11 |
| Từ push nhắc lịch | Mở P-21 đúng lịch |
| Chạm thông báo | P-60 → bản ghi liên quan |
| Không có dữ liệu | Empty state kèm hành động gợi ý (đặt lịch / cập nhật hồ sơ) |

---

## 6. Ma trận hiển thị theo vai trò (Staff)

| Khối IA | Bác sĩ | Hotline | Kế toán | Dược sỹ | Marketing | Admin CN |
|---|---|---|---|---|---|---|
| Trang chủ | ✔ | ✔ | ✔ | ✔ (chỉ cảnh báo) | ✔ | ✔ (chỉ đọc) |
| Hồ sơ khách hàng | ✔ | ✔ | ✔ (chỉ xem) | ✖ | ✔ | ✔ **(chỉ đọc)** |
| Đặt / sửa lịch hẹn | ✔ (xem) | ✔ | ✖ | ✖ | ✖ | **—** (chỉ xem `S-23`/`S-25`) |
| Khám bệnh / Kê đơn | ✔ | ✖ | ✖ | ✖ (xem đơn) | ✖ | **—** (QĐ #5) |
| Bệnh án | ✔ | ✖ | ✖ | ✖ | ✖ | **—** (QĐ #5) |
| Worklist CSKH | ✖ | ✔ | ✖ | ✖ | ✔ | ✔ **(chỉ đọc)** |
| Cần thu / Thu nhanh | ✖ | ✔ | ✔ | ✖ | ✖ | **—** (chỉ xem `S-50`) |
| Cảnh báo tồn kho | ✖ | ✖ | ✖ | ✔ | ✖ | ✔ (chỉ đọc, ngoài tab) |
| Hoa hồng cá nhân (`S-64`) | — | — | — | — | — | ✔ (Giai đoạn 2 · XĐ-32) |

> Suy ra từ ma trận quyền web `[Web]`; **cần BA xác nhận** — đặc biệt quyền của Kế toán với hồ sơ khách.
>
> **Đọc kèm §4.3 (D2/D3, 26/11/2026):** `✔` = có **đường vào chính thức** (tab hoặc tab con), không phải deep link. `Hồ sơ khách hàng` của **Marketing** nay ✔ qua tab `Khách hàng` (D2, chỉ đọc); `Cần thu / Thu nhanh` của **Admin** nay ✔ qua tab con `Cần thu` của tab nhóm `Vận hành` (D3); `Cảnh báo tồn kho` của **Admin** ✔ nhưng **ngoài tab** (mở từ section `S-10`, dùng chung màn `S-13` với Dược sỹ).
>
> **~~XĐ-01~~ — ĐÓNG 27/11/2026 (QĐ #5).** Mâu thuẫn "Admin có tab `Khám bệnh` (§4.3 bản 3) vs §6 ghi ✖" đã chốt theo **§6 + brief**: Admin **không** có `Khám bệnh` / `Kê đơn` / `Bệnh án`, **không** có màn ghi. Hệ quả đã áp: Admin **28 mã · 20 màn thật**, `S-14` **bỏ toàn hệ thống**, role rows **138 → 129**, M3 **5/7**, M3b **31/37**; union M2 **43/35 không đổi** (thêm `S-64`).

---

## 7. Trạng thái dùng chung

| Trạng thái | Quy tắc |
|---|---|
| Đang tải | Skeleton cho danh sách, không spinner toàn màn `[Đề xuất]` |
| Rỗng | Nêu lý do + 1 hành động (ví dụ: "Chưa có lịch hẹn hôm nay → Đặt lịch") |
| Lỗi mạng | Thử lại + dữ liệu đã tải gần nhất kèm nhãn thời điểm `[BA]` |
| Offline | **Chỉ xem** dữ liệu đã tải; mọi nút ghi bị chặn kèm lý do `[BA]` |
| Không có quyền | Ẩn khối; nếu vào bằng deep link → màn giải thích ngắn |
| Nháp chưa đồng bộ | Nhãn "Đã lưu nháp – chưa đồng bộ" ở ca khám `[BA]` |

---

## 8. Truy vết BA → IA

| Module BA | Màn IA | Dữ liệu sẵn sàng |
|---|---|---|
| M-S1 | S-00…S-05, S-60…S-64 | Đủ phần kế thừa; mobile-only phải thiết kế mới (`S-64` chưa có dữ liệu — Q-97) |
| M-S2 | S-10, S-13, S-15 | 3/7 khối có dữ liệu (lịch hẹn, nhắc hẹn, cảnh báo kho) |
| M-S3 | S-20, S-21a…h, S-22 | 6/8 tab có dữ liệu; thiếu Tiền sử + Dịch vụ |
| M-S4 | S-23…S-25 | Form đủ; thiếu lưới slot + trạng thái lịch |
| M-S5 | S-40…S-46 | ~75% (thiếu danh mục kết quả chăm sóc) |
| M-S6 | S-30…S-32, S-34 | ~40% (thiếu nội dung khám, ICD-10, chỉ định) |
| M-S7 | S-50…S-52, S-21f | ~40% (thiếu form thu, hình thức thu) |
| M-S8 | S-33, S-31 | ~10% (chưa có màn bệnh án trên web) |
| M-P1…M-P10 | P-00…P-60 | 0% màn hình; chỉ tái dùng field + thuật ngữ |

Chi tiết: `research/web-system/gap-vs-ba.md`.

---

## 9. Khoảng trống phải chốt trước khi vẽ

| # | Vấn đề | Ảnh hưởng màn | Cần ai |
|---|---|---|---|
| 1 | Bộ trạng thái lịch hẹn chính thức (có "Chờ xác nhận"?) | S-23, S-25, P-20, P-21 | BA — Q-04 |
| 2 | Khung giờ trống/kín lấy từ đâu, có API slot? | S-24, P-22 | Backend — Q-03 |
| 3 | Hình thức thu chuẩn + có làm thu nhanh ở MVP không | S-51, S-52 | BA — Q-14 |
| 4 | Bệnh án điện tử nằm ở đâu trong hệ thống | S-31, S-33 | BA/backend |
| 5 | Tiền sử dị ứng/bệnh nền có trên hệ thống không | S-21g, S-31 | BA/backend |
| 6 | Gói dịch vụ: màn hình và cấu trúc tiến trình | S-21c, P-34 | BA |
| 7 | Danh mục kết quả chăm sóc | S-41 | BA — Q-17 |
| 8 | "Chuyên khoa" có tồn tại hay chỉ có dịch vụ | S-24, P-22 | BA |
| 9 | Hạng khách hàng: số bậc, tên gọi | S-21, P-51 | BA |
| 10 | Tài khoản khách + OTP: đã có kế hoạch backend? | P-02, P-03 | BA/backend — Q-12 |
| 11 | ~~`S-11` / `S-12` có **chỉ** thuộc Bác sĩ không~~ — **ĐÃ CHỐT:** 2 màn bỏ **toàn hệ thống** (D1), không role nào còn | S-11, S-12 — *không còn trong sitemap* | **[ĐÓNG 26/11/2026 — D1]** |
| 12 | ~~5 role còn lại chưa áp cây cấp màn mới~~ — **ĐÃ CHỐT:** cả 6 role dùng chung 1 mô hình `tab → tab con → detail` (cấp 1 = tab nav · 2 = tab root/tab con · 3 = detail · 4 = detail của detail) | Hotline, Kế toán, Dược sỹ, Marketing, Admin | **[ĐÓNG 26/11/2026 — QĐ-4]** |
| 13 | Mô hình đã chốt **vượt 3 ngưỡng** `ux-sitemap`: `CSKH` có **5 tab con** (>4) · tồn tại **cấp 4** (`S-32` `S-52` + 8 tab trong màn) · tab chỉ có **1 tab con** (Bác sĩ/Marketing › `Khách hàng`; Hotline/Kế toán › `Thu phí`) = **tầng thừa** — đề xuất bỏ tab con, `S-20`/`S-50` làm màn gốc của tab (không đổi số màn/không đổi mã). Ghi nhận, không tự sửa | Hotline · Marketing · Admin · Bác sĩ | User — **XĐ-31** |
| 14 | **`S-64` Hoa hồng cá nhân: chưa có thực thể dữ liệu.** Chưa rõ công thức tính hoa hồng (doanh thu tính trên dịch vụ hay trên hoá đơn đã thu, có trừ chiết khấu/hoàn tiền?), kỳ chốt (tháng? ngày?), tỉ lệ % cố định hay theo bậc, có tách theo chi nhánh/dịch vụ. Từ điển dữ liệu đang khai 7 trường `[?]` (`commission_period` `branch_id` `revenue_base` `commission_rate` `commission_amount` `payout_status` `paid_at`) ⇒ **không được dựng wireframe `S-64`** cho tới khi có câu trả lời | `S-64` | BA + Backend — **Q-97** · ghi nhận **XĐ-32** |

**Giả định đang dùng** (phải xác nhận, không được coi là đã chốt):

- Staff App có **5 tab tối đa**, tab "Tài khoản" luôn tồn tại `[Đề xuất]`.
- Hồ sơ khách hàng là **một màn duy nhất** dùng chung cho mọi vai trò, khác nhau ở tab được thấy `[Đề xuất]`.
- Patient App tách "Thanh toán" thành tab riêng (không gộp vào Tài khoản) `[Đề xuất]`.
- Không có màn hình nào cho phép một khách xem dữ liệu của khách khác `[BA]`.

---

## 10. Bước tiếp theo

1. Chốt các câu còn mở ở §9 (chặn vẽ wireframe) — ưu tiên #14 (`S-64`, chặn 1 màn) và #10 (tài khoản khách, chặn cả Patient App).
2. Vẽ **luồng chính** trước: `Tra khách → Đặt lịch` (Staff) và `Đặt lịch → Chờ xác nhận` (Patient).
3. Wireframe Staff App theo thứ tự: S-20/S-21 → S-23/S-24 → S-40/S-41 → S-30/S-31.
4. Patient App chỉ bắt đầu sau khi có câu trả lời #10 (tài khoản khách).
