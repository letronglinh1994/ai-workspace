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

[Tab shell]  (5 tab, sinh theo quyền — xem §4.3)
 ├─ Tab 1  Hôm nay        → S-10 Dashboard
 ├─ Tab 2  Tiếp đón       → S-20 Danh sách khách hàng
 ├─ Tab 3  Khám bệnh      → S-30 Danh sách chờ khám        (ẩn với vai trò không có quyền)
 ├─ Tab 4  CSKH           → S-40 Worklist
 ├─ Tab 5  Thu phí        → S-50 Cần thu                    (ẩn với vai trò không có quyền)
 └─ Tab 6  Tôi            → S-60 Tài khoản                  (luôn có)
```

> Tối đa **5 tab** hiển thị cùng lúc. "Tôi" luôn ở cuối. Không dùng drawer trượt cho nghiệp vụ `[Đề xuất]`.

### 4.2 Screen inventory

| ID | Màn hình | Tầng | Thành phần chính | Nguồn web | Module |
|---|---|---|---|---|---|
| S-00 | Splash / kiểm tra phiên | 0 | logo, trạng thái tải | — | M-S1 |
| S-01 | Đăng nhập | 0 | username, password, ghi nhớ, quên mật khẩu | `/login` | M-S1 |
| S-02 | Chọn chi nhánh | 0 | danh sách chi nhánh, nhớ lựa chọn | modal `Khởi tạo – Chọn chi nhánh` | M-S1 |
| S-03 | Quên mật khẩu | 0 | luồng khôi phục `[?]` Q-01 | — | M-S1 |
| S-04 | Khoá phiên | 0 | Face ID/vân tay, fallback mật khẩu | — | M-S1 |
| S-05 | Cài đặt bảo mật | 1 | bật sinh trắc học, thời gian tự khoá | — | M-S1 |
| **S-10** | **Dashboard** | 1 | 4–6 thẻ + 1–2 biểu đồ, pull-to-refresh | `/home` | M-S2 |
| S-11 | Lịch hẹn hôm nay | 2 | danh sách theo giờ, chip trạng thái | `/appointment` | M-S2/M-S4 |
| S-12 | Nhắc hẹn hôm nay | 2 | danh sách việc nhắc | `/customer-care/reminder` | M-S2/M-S5 |
| S-13 | Cảnh báo tồn kho | 2 | hết hàng / sắp hết, **chỉ đọc** | widget `/home` | M-S2 |
| S-14 | Ca khám hôm nay | 2 | danh sách ca, lọc theo bác sĩ | `/examination` | M-S2/M-S6 |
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
| **S-30** | **Danh sách chờ khám** | 1 | sắp theo thứ tự chờ, chỉ ca của bác sĩ đăng nhập | `/examination` | M-S6 |
| S-31 | Ca khám | 3 | 5 section nội dung khám + ảnh + chỉ định + nút kê đơn | `[?]` chưa mở | M-S6/M-S8 |
| S-32 | Kê đơn | 3 | danh mục thuốc, liều, số lượng, lời dặn, mẫu câu | dialog `/prescription` | M-S6 |
| S-33 | Bệnh án (tra cứu & xem) | 2 | search mã/tên/SĐT/ngày/chẩn đoán; trạng thái ký | `[?]` chưa thấy màn | M-S8 |
| S-34 | Đơn thuốc đã kê trong ngày | 2 | danh sách + xem | `/prescription` | M-S6 |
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

### 4.3 Bottom tab theo vai trò

Sinh theo quyền `[Web]` (ma trận `/role`) + `[Đề xuất]`:

| Vai trò | Tab 1 | Tab 2 | Tab 3 | Tab 4 | Tab 5 |
|---|---|---|---|---|---|
| Bác sĩ | Hôm nay | Khám bệnh | Tiếp đón | — | Tôi |
| Hotline / Lễ tân | Hôm nay | Tiếp đón | CSKH | Thu phí | Tôi |
| Kế toán | Hôm nay | Thu phí | Tiếp đón | — | Tôi |
| Dược sỹ | Hôm nay | Cảnh báo kho | — | — | Tôi |
| Marketing | Hôm nay | CSKH | — | — | Tôi |
| Admin chi nhánh | Hôm nay | Tiếp đón | Khám bệnh | CSKH | Tôi |

> Quy tắc: nếu vai trò không có quyền với một tab, **ẩn hoàn toàn** (không disable) `[Đề xuất]`. Deep link vào tab bị chặn → màn "Không có quyền truy cập".

### 4.4 Quy tắc điều hướng

| Tình huống | Hành vi |
|---|---|
| Từ mọi nơi chạm tên khách | Mở **S-21 Hồ sơ khách hàng** (cùng một màn, không có bản sao theo ngữ cảnh) |
| Từ S-21 tab Lịch hẹn → "Đặt lịch" | Mở S-24 với khách đã chọn sẵn |
| Từ S-30 → chọn ca | Mở S-31; kết thúc khám → quay lại **S-30 giữ vị trí cuộn** |
| Từ S-40 → gọi khách | Mở app điện thoại/Zalo; quay lại **đúng dòng công việc** |
| Từ thẻ Dashboard | Drill xuống danh sách đã lọc sẵn (S-11…S-15), không tạo màn mới |
| Sau khi lưu form | Về **chi tiết bản ghi vừa tạo**, không về đầu danh sách |
| Từ push | Mở đúng bản ghi (lịch hẹn / khiếu nại / việc CSKH), không mở Dashboard |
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
| Dashboard | ✔ | ✔ | ✔ | ✔ (chỉ cảnh báo) | ✔ | ✔ |
| Hồ sơ khách hàng | ✔ | ✔ | ✔ (chỉ xem) | ✖ | ✔ | ✔ |
| Đặt / sửa lịch hẹn | ✔ (xem) | ✔ | ✖ | ✖ | ✖ | ✔ |
| Khám bệnh / Kê đơn | ✔ | ✖ | ✖ | ✖ (xem đơn) | ✖ | ✖ |
| Bệnh án | ✔ | ✖ | ✖ | ✖ | ✖ | ✖ |
| Worklist CSKH | ✖ | ✔ | ✖ | ✖ | ✔ | ✔ |
| Cần thu / Thu nhanh | ✖ | ✔ | ✔ | ✖ | ✖ | ✔ |
| Cảnh báo tồn kho | ✖ | ✖ | ✖ | ✔ | ✖ | ✔ |

> Suy ra từ ma trận quyền web `[Web]`; **cần BA xác nhận** — đặc biệt quyền của Kế toán với hồ sơ khách và quyền của Admin chi nhánh với khám bệnh.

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
| M-S1 | S-00…S-05, S-60…S-63 | Đủ phần kế thừa; mobile-only phải thiết kế mới |
| M-S2 | S-10…S-15 | 3/7 khối có dữ liệu (lịch hẹn, nhắc hẹn, cảnh báo kho) |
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
| 1 | Bộ trạng thái lịch hẹn chính thức (có "Chờ xác nhận"?) | S-11, S-23, S-25, P-20, P-21 | BA — Q-04 |
| 2 | Khung giờ trống/kín lấy từ đâu, có API slot? | S-24, P-22 | Backend — Q-03 |
| 3 | Hình thức thu chuẩn + có làm thu nhanh ở MVP không | S-51, S-52 | BA — Q-14 |
| 4 | Bệnh án điện tử nằm ở đâu trong hệ thống | S-31, S-33 | BA/backend |
| 5 | Tiền sử dị ứng/bệnh nền có trên hệ thống không | S-21g, S-31 | BA/backend |
| 6 | Gói dịch vụ: màn hình và cấu trúc tiến trình | S-21c, P-34 | BA |
| 7 | Danh mục kết quả chăm sóc | S-41 | BA — Q-17 |
| 8 | "Chuyên khoa" có tồn tại hay chỉ có dịch vụ | S-24, P-22 | BA |
| 9 | Hạng khách hàng: số bậc, tên gọi | S-21, P-51 | BA |
| 10 | Tài khoản khách + OTP: đã có kế hoạch backend? | P-02, P-03 | BA/backend — Q-12 |

**Giả định đang dùng** (phải xác nhận, không được coi là đã chốt):

- Staff App có **5 tab tối đa**, tab "Tôi" luôn tồn tại `[Đề xuất]`.
- Hồ sơ khách hàng là **một màn duy nhất** dùng chung cho mọi vai trò, khác nhau ở tab được thấy `[Đề xuất]`.
- Patient App tách "Thanh toán" thành tab riêng (không gộp vào Tài khoản) `[Đề xuất]`.
- Không có màn hình nào cho phép một khách xem dữ liệu của khách khác `[BA]`.

---

## 10. Bước tiếp theo

1. Chốt 10 câu ở §9 (chặn vẽ wireframe).
2. Vẽ **luồng chính** trước: `Tra khách → Đặt lịch` (Staff) và `Đặt lịch → Chờ xác nhận` (Patient).
3. Wireframe Staff App theo thứ tự: S-20/S-21 → S-23/S-24 → S-40/S-41 → S-30/S-31.
4. Patient App chỉ bắt đầu sau khi có câu trả lời #10 (tài khoản khách).
