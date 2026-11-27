# Phủ chức năng web → wireframe Staff App

> **Mục đích:** trả lời câu hỏi *“web có chức năng nào mà wireframe chưa có?”* — đối chiếu **từng mục menu web** với **màn đã dựng** và **phạm vi brief Mobile**, để không bỏ sót chức năng hợp lệ và cũng không nhét chức năng Desktop vào app.
>
> **Nguồn:**
> - Menu web: `research/web-system/modules.md` (40 mục · crawl 26/11/2026, tài khoản Admin chi nhánh)
> - Màn + cột + hành động: `research/web-system/screen-inventory.md` (14 màn)
> - Field/hành động form: `research/web-system/forms.md` (§1–§6)
> - Giá trị enum thật: `research/web-system/enums.md`
> - Phạm vi Mobile: `brief.md` §6.1 (Có / Một phần / Không) + §6.2 (đặc thù mobile)
> - Màn đã dựng: `ui/wireframe/roles.js` + `app.js` (29 màn + 8 tab hồ sơ) · sitemap: `ux/sitemap-by-role.md`
>
> **Quan hệ với tài liệu khác:** `research/web-system/gap-vs-ba.md` đối chiếu **web ↔ module BA (M-S1…M-S8)** — nói *dữ liệu web đủ hay thiếu để thiết kế*. Tài liệu này đối chiếu **web ↔ màn đã dựng** — nói *chức năng nào còn thiếu trong wireframe*. Hai tài liệu bổ sung, không thay nhau.

## 0. Thang trạng thái

| Ký hiệu | Nghĩa | Hành động |
|---|---|---|
| ✅ **Đã có** | Có màn + hành động/field tương ứng trong wireframe | Không làm gì |
| 🟡 **Một phần** | Có màn, thiếu hành động hoặc field; **có bằng chứng web** cho phần thiếu | Bổ sung trong màn đã có |
| ⛔ **Thiếu** | Web có, brief = **Có**, wireframe **chưa dựng màn** | Dựng màn mới |
| ➖ **Ngoài phạm vi** | Brief §6.1 = **Không**, hoặc là đặc thù Desktop (bảng nhiều cột, Excel, in) | Không dựng — ghi lý do |
| ⏳ **Chờ dữ liệu** | Brief = Có/Một phần nhưng web không có cấu trúc dữ liệu | Dựng khung + `[?]` + câu hỏi, không bịa |

---

## 1. Bảng phủ theo 40 mục menu web

### 1.1 Nhóm **Tiếp đón** (3 mục)

| # | Mục web | Route | Hành động / field có bằng chứng | Màn mobile | Brief §6.1 | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|---|
| 1 | Trang chủ / Dashboard | `/home` | Lời chào + ngày giờ + thời tiết · **dropdown chọn ngày áp cho toàn dashboard** · 5 khối: lịch hẹn trong ngày, trạng thái lịch hẹn, nhắc hẹn, cảnh báo tồn kho, loại khám | `S-10` | Dashboard = **Có** | 🟡 | `S-10` đúng 3 khối theo QĐ #5 nhưng **thiếu bộ chọn ngày** — web đổi ngày là đổi toàn bộ số liệu. Mobile hiện chỉ có “hôm nay”. Cần chốt: giữ “hôm nay” hay thêm chọn ngày (`Q-102`) |
| 2 | Danh sách khách hàng | `/customer` | Tìm kiếm · sắp xếp `Ngày tạo` · `Thêm mới` · 19 cột (Mã, Họ tên, ĐT, Giới tính, Ngày sinh, Hạng, Địa chỉ, Nguồn KH, Ngày tạo, Người tạo, Ngày giao dịch, NV chăm sóc, Chi nhánh) · `Excel` · phân trang 20–500 | `S-20` `S-21` `S-22` | Hồ sơ KH + Tiếp đón = **Có** | ✅ | `Excel` + phân trang ➖ (đặc thù Desktop). `Hạng`/`Nguồn KH` cột tồn tại nhưng dữ liệu trống → hiện `[?]` đúng |
| 3 | Lịch hẹn | `/appointment` | Lọc chi nhánh + `Hôm nay` · đếm theo trạng thái · `Thêm mới` · 19 cột (Trạng thái, Thời gian, Mã KH, KH, ĐT, Địa chỉ, Loại, Bác sĩ/Tư vấn, KTV, Telesale, Dịch vụ, Ghi chú, Chi nhánh, Nguồn) | `S-23` `S-24` `S-25` | Xem lịch trong ngày + Đặt lịch = **Có** | ✅ | Bộ trạng thái lịch hẹn **0 dòng** trên web → `Q-04` vẫn mở, `S-25` không hiện badge trạng thái (đúng) |

### 1.2 Nhóm **Khám bệnh** (3 mục)

| # | Mục web | Route | Hành động / field có bằng chứng | Màn mobile | Brief §6.1 | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|---|
| 4 | Danh sách khám bệnh | `/examination` | Lọc `Hôm nay` + chi nhánh · `Thêm mới` (**form tạo ca khám**: Bệnh nhân, Bác sĩ, `Mục khám*`, `Mẫu khám*`, `Trạng thái khám*`, `Ngày khám*`, ghi chú trước khám, ghi chú HĐĐT, Số tiền, Chiết khấu, Tổng sau CK) · nút `Thêm mới và đi tới khám bệnh` · 15 cột | `S-30` `S-31` | Danh sách khám + Thực hiện khám = **Có** | 🟡 | **Thiếu hành động “Tạo ca khám”**: web có form + nút “Thêm mới **và đi tới khám bệnh**”, mobile chưa có lối vào. Brief không nêu rõ ai tạo ca trên mobile → cần chốt `Q-103`. Nếu có: 1 màn `S-35` “Tạo ca khám” (5 field bắt buộc, bỏ HĐĐT/chiết khấu theo `forms.md` §3) |
| 5 | Đơn thuốc | `/prescription` | 2 chế độ bảng/list · lọc ngày + chi nhánh · `Thêm mới` (**form đơn thuốc**: toggle tự điền liều, `Chọn kho`, `Thêm thuốc`, Tổng tiền, `Mã KH*`, `Tên bác sĩ*`, `Chẩn đoán`, `Lời dặn`, `Ghi chú`) · 9 cột | `S-32` `S-34` `S-21e` | Đơn thuốc xem + kê = **Có** | ✅ | Cấu trúc **dòng thuốc** (liều sáng/trưa/chiều/tối, số lượng, cách dùng) chưa mở được trên web → `Q-95` |
| 6 | Đơn thuốc quốc gia | `/don-thuoc-quoc-gia` | Desktop-only | — | Liên thông BHYT/đơn thuốc quốc gia = **Không** | ➖ | — |

### 1.3 Nhóm **Kho hàng** (8 mục)

| # | Mục web | Route | Màn mobile | Brief §6.1 | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|
| 8 | Danh sách sản phẩm | `/inv-item` | — | Kho thuốc = **Không** | ➖ | — |
| 9 | Quản lý giá | `/inv-item-price` | — | **Không** | ➖ | — |
| 10 | Nhập hàng | `/inv-receipt` | — | **Không** | ➖ | — |
| 11 | Xuất hàng | `/inv-transfer-out` | — | **Không** | ➖ | — |
| 12 | Phiếu bán hàng | `/inv-transfer-out-sale` | — | Bán hàng = **Không** | ➖ | — |
| 13 | Cảnh báo hết hàng | `/inv-out-of-stock` | `S-13` | Cảnh báo hết hàng/hạn dùng = **Có** (chỉ push) | ✅ | Chỉ đọc đúng phạm vi; **số tồn + hạn dùng không có trên web** → `XĐ-25` |
| 14 | Chốt kho | `/inv-stock-close` | — | **Không** | ➖ | — |
| 15 | Phiếu dự trù | `/inv-provision` | — | **Không** | ➖ | — |

### 1.4 Nhóm **Thu phí** (7 mục)

| # | Mục web | Route | Hành động / field có bằng chứng | Màn mobile | Brief §6.1 | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|---|
| 16 | Quy tắc sinh mã | `/fin-receipt-code-rule` | — | — | Cấu hình = **Không** | ➖ | Đã mở kiểm tra, không cần cho mobile |
| 17 | Mẫu phiếu thu | `/fin-receipt-template` | — | — | **Không** | ➖ | Đã mở kiểm tra |
| 18 | Viết phiếu thu | `/fin-receipt` | Tạo tab `Untitled` → tìm khách → form phiếu thu (**field chưa mở được**) · trạng thái `Tạo mới`/`Hoàn thành`/`Nộp thiếu` · cột `Hình thức thu`, `Chi tiết hình thức thu` | `S-51` `S-52` | Thu nhanh = **Một phần** | 🟡 | Có màn thu + biên nhận điện tử; **thiếu giá trị `Hình thức thu`** (`Q-14`) và field phiếu thu → `S-51` hiện “Chưa khảo sát” (đúng) |
| 19 | Chờ thu phí | `/fin-pending` | 19 cột: `Tên hàng`, `Phải thu`, `Đã thu`, `Còn lại`, `NV tư vấn`, `NV hỗ trợ`, `SL`, `Đơn giá`, `% CK` | `S-50` | Danh sách thanh toán = **Một phần** (chỉ xem) | ✅ | Đúng phạm vi “chỉ xem trạng thái” |
| 20 | Tổng hợp phiếu thu | `/fin-receipt-report` | 17 cột + lọc trạng thái 3 bậc + `Hình thức thu` | `S-21f` | Lịch sử thanh toán của KH = **Một phần** | ✅ | `S-21f` đã hiện mã phiếu · số tiền · đã thu · còn lại · **badge trạng thái** (`Tạo mới`/`Hoàn thành`/`Nộp thiếu`). Không có nút lập/huỷ phiếu — đúng phạm vi “chỉ xem” |
| 21 | Tổng hợp chi tiết | `/fin-receipt-report-item` | — | Báo cáo = **Không** | ➖ | — |
| 22 | Xuất hoá đơn điện tử | `/e-invoice` | — | Đồng bộ HĐĐT = **Không** | ➖ | Đã mở kiểm tra |

### 1.5 Nhóm **Chăm sóc khách hàng** (5 mục)

| # | Mục web | Route | Hành động / field có bằng chứng | Màn mobile | Brief §6.1 | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|---|
| 23 | Nhắc hẹn | `/customer-care/reminder` | 18 cột (Trạng thái, KH, Mã KH, ĐT, GT, Ngày sinh, Lịch hẹn, Loại, Dịch vụ, Ghi chú, **Ghi chú nhắc hẹn**, Chi nhánh, **Nguồn nhắc lịch**, Ngày nhắc, Người nhắc, **Xử lý**, Nhắc hẹn) | `S-40` `S-41` | Nhắc lịch hẹn = **Có** | ✅ | Đã gộp 5 danh sách thành 1 worklist; đánh dấu “Xong” ngay trên danh sách (đúng §6.2). `Nguồn nhắc lịch` (Zalo/SMS/ĐT) 0 dòng → chưa hiện |
| 24 | Chăm sóc sau điều trị | `/care` | Lọc `Điều trị`/`Chăm sóc` + khoảng `1 ngày`/`7 ngày`/`1 tháng` + chi nhánh đa chọn · layout 2 cột (bỏ trên mobile) | `S-44` | Chăm sóc sau điều trị = **Có** | ✅ | Enum filter dùng đúng giá trị thật |
| 25 | Khách hẹn không đến | `/customer-care/missed-appointment` | 18 cột **giống Nhắc hẹn** · lọc `Từ ngày` + chi nhánh | `S-46` | Khách hẹn không đến = **Có** | ✅ | Nguồn dữ liệu “không đến” chưa xác nhận → `Q-49` |
| 26 | Sinh nhật | `/holiday` | 11 cột: Trạng thái, KH, Mã KH, ĐT, GT, Ngày sinh, **Tuổi**, Nguồn chăm sóc, Người xử lý, Xử lý | `S-45` | Sinh nhật KH = **Có** | ✅ | `Nguồn chăm sóc`/`Người xử lý`/`Xử lý` 0 dòng → không dựng (đúng) |
| 27 | Khiếu nại | `/complain` | `Thêm mới khiếu nại` (KH*, `Loại khiếu nại`*: Dịch vụ/Nhân viên/Thuốc/Khác, `Nội dung khiếu nại`*) · filter trạng thái + loại + khoảng ngày · 12 cột (Nội dung xử lý, Ngày xử lý, Người xử lý) | `S-42` `S-43` | Xử lý khiếu nại = **Có** | ✅ | — |

### 1.6 Nhóm **Báo cáo** (7 mục)

| # | Mục web | Route | Màn mobile | Brief §6.1 | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|
| 28 | Doanh thu – Doanh số | `/report/fin` | `S-15` (chỉ số tạm tính trên Dashboard) | Dashboard = **Có** · Báo cáo doanh thu = **Không** | ✅ | `S-15` chỉ là 1 thẻ số, không phải màn báo cáo. Nhãn thời điểm chưa chốt → `Q-21` |
| 29 | Dịch vụ – Điều trị | `/report/customer-service` | — | **Không** | ➖ | — |
| 30 | Thống kê khách hàng | `/report/customer` | — | **Không** | ➖ | — |
| 31 | Chăm sóc khách hàng | `/report/care` | — | **Không** | ➖ | — |
| 32 | Kế toán | `/report/accountant` | — | **Không** | ➖ | — |
| 33 | Kết toán kho | `/report/inventory` | — | **Không** | ➖ | — |
| 34 | Hoa hồng | `/commission-report` | `S-64` | Hoa hồng cá nhân = **Một phần** | ⏳ | Web là báo cáo nhiều cột; **công thức/%/kỳ chi trả chưa có** (`XĐ-32` · `Q-97`) → khung “chờ dữ liệu” (đúng) |

### 1.7 Nhóm **Danh mục** + **Phân quyền** (6 mục)

| # | Mục web | Route | Màn mobile | Brief §6.1 | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|
| 35 | Danh mục | (mở `/home`) | — | Quản lý danh mục = **Không** | ➖ | — |
| 36 | Phân quyền (nhóm) | (mở `/home`) | — | **Không** | ➖ | — |
| 37 | Vai trò | `/role` | — | Phân quyền/nhóm quyền = **Không** | ➖ | 6 thẻ vai trò + ma trận `x/y` **đã dùng làm nguồn** cho bộ chọn role trong wireframe (demo), không dựng màn quản trị |
| 38 | Người dùng | `/user` | — | Quản lý tài khoản NV = **Không** | ➖ | Chỉ dùng field SĐT/username cho `S-60` |
| 39 | Chi nhánh | `/branch` | — | **Không** | ➖ | Dùng danh mục 2 chi nhánh cho `S-02`/`S-24` |
| 40 | Đơn vị | `/vendor` | — | **Không** | ➖ | — |

**Tổng kết 40 mục:** ✅ 12 · 🟡 4 · ⛔ 0 (trong menu) · ⏳ 1 · ➖ 23.

---

## 2. Header & thành phần dùng chung (modules.md §2)

Web có 9 thành phần trên **mọi trang**; mobile không copy nguyên mà chọn hình thức tương đương.

| Thành phần web | Màn mobile | Trạng thái | Ghi chú |
|---|---|---|---|
| Logo | header mọi màn | ✅ | — |
| Breadcrumb `Trang chủ / Nhóm / Màn` | app bar (title + `sub`) | ✅ | Mobile thay bằng 1 dòng `sub` |
| **Tìm kiếm toàn cục** (họ tên, SĐT) | tìm trong từng danh sách (`S-20`) | 🟡 | Web tìm xuyên module; mobile mới có tìm trong danh sách khách. Brief không yêu cầu → **không tự thêm**; nếu cần thì 1 ô tìm trên `S-10` (`Q-105`) |
| **Chọn chi nhánh** (modal chặn `Khởi tạo – Chọn chi nhánh`, lỗi `Vui lòng chọn chi nhánh`) | `S-02` | ⛔ | **Web chặn toàn hệ thống** cho tới khi chọn chi nhánh → đây là hành vi **bắt buộc** phải có trong app (§2 modules.md ghi rõ “hành vi cần mô phỏng”) |
| Chuông thông báo + badge | push notification | ➖ | Staff App không có màn trung tâm thông báo; brief = push. Ghi rõ để không ai dựng thêm |
| Cài đặt (bánh răng) | `S-62` | ✅ | — |
| Tài khoản: `Đổi mật khẩu` · `Đăng xuất` | `S-61` · `S-60` | ✅ | — |
| Công tắc `Đã thu tiền đầy đủ trong ngày` + `Cấu hình` | — | ➖ | Ảnh hưởng số liệu thu phí, thuộc Desktop; **nhưng phải hỏi BA** vì nó đổi cách tính “còn lại” (`Q-21`) |
| Sidebar thu gọn + `Tìm kiếm chức năng` | dock 4–5 tab | ✅ | Mô hình mobile thay sidebar |

---

## 3. Auth shell — 6 màn brief = Có · **đã dựng xong 27/11/2026**

Sitemap đã có `S-00`…`S-05` (dòng 68–73), web có `/login` + đổi mật khẩu + chọn chi nhánh, brief §6.1 xếp **Đăng nhập · Quên/đổi mật khẩu · Đăng xuất · Đăng nhập sinh trắc học = Có**. Cả 6 màn đã dựng trong `app.js` (`authShell()`), khai báo riêng ở `window.AUTH_SCREENS` (`roles.js`) nên **không** đổi số 89 màn; đo bằng `_authtest.html` **ALL PASS / 33 bước** + audit auth **6/6 màn · 24 target/0 nhỏ · contrast 95/0**.

| Mã | Màn | Bằng chứng web | Trạng thái | Ghi chú |
|---|---|---|---|---|
| `S-00` | Splash / kiểm tra phiên | Hành vi tự khoá phiên (brief §6.2) | ✅ | Không có màn web tương ứng — đặc thù mobile; 2 nhánh “Khoá phiên” / “Đăng nhập” thay vì tự đếm giờ (`Q-107`) |
| `S-01` | Đăng nhập | `POST /account/login` · form username + password + reCAPTCHA | ✅ | Mobile **bỏ reCAPTCHA**; có Face ID/vân tay sau lần đầu (§6.2). Sai mật khẩu quá số lần: chưa có quy định → `[?]` |
| `S-02` | Chọn chi nhánh | Modal chặn `Khởi tạo – Chọn chi nhánh` + `Đăng xuất` + `Xác nhận` + lỗi `Vui lòng chọn chi nhánh` · danh mục 2 chi nhánh | ✅ | Chỉ hiện khi tài khoản >1 chi nhánh (admin); chưa chọn bấm Xác nhận → hiện đúng câu lỗi của web. **Bằng chứng đầy đủ** |
| `S-03` | Quên mật khẩu | Menu tài khoản có `Đổi mật khẩu`; luồng quên **chưa khảo sát** | ✅ khung | `Q-01` mở → khung + `[?]`, không tự đặt OTP/kênh gửi |
| `S-04` | Khoá phiên | Không có trên web | ✅ | Brief §6.2: mở bằng sinh trắc học, fallback mật khẩu; ngưỡng tự khoá chưa có → `[?] Q-107` |
| `S-05` | Cài đặt bảo mật | Không có trên web | ✅ | Bật/tắt Face ID đổi ngay màn `S-04`; thời gian tự khoá + danh sách thiết bị chưa có nguồn → `[?]` |

~~Lỗi liên kết: `S-62` → khối “Cài đặt bảo mật” trỏ `#S-63`~~ → **đã sửa thành `#S-05`** (kiểm bằng `_authtest.html`).

**Đã dựng theo cách:** `window.AUTH_SCREENS` trong `roles.js` (ngoài `roleScreens`/`roleAllScreens`) + `resolve()` nhận `#S-00`…`#S-05` trước khi kiểm `ORDER`; mỗi màn render đúng 1 khung bằng `authShell()` (không dock, không app bar). Luồng: `#S-00` → `#S-01` → (`#S-02` nếu >1 chi nhánh) → `#S-10`; `#S-03` từ link “Quên mật khẩu?”; `#S-04` khi phiên bị khoá; `#S-05` từ `S-04` và `S-62`. **6 màn này không tính vào 89 màn nghiệp vụ** (giống sitemap: 6 auth + 129 dòng role); audit đo riêng để vẫn có bằng chứng số.

---

## 4. Hành động brief §6.2 yêu cầu — màn hiện tại còn thiếu gì

Không phải “chức năng web”, nhưng là **đặc thù mobile brief bắt buộc**. Đối chiếu để không tự cho là đủ.

| Màn | Brief §6.2 yêu cầu | Hiện có | Trạng thái |
|---|---|---|---|
| `S-21` Hồ sơ khách | **Gọi/nhắn trực tiếp từ hồ sơ** | Header có **Gọi** + **Nhắn** | ✅ thêm nút Nhắn (27/11) |
| `S-25` Chi tiết lịch hẹn | **Xem/sửa/huỷ lịch trong ngày** | Huỷ · Gửi xác nhận · Gọi · Nhắn · **Sửa lịch** (nạp lịch vào wizard `S-24`, nút đổi thành `Lưu thay đổi`) | ✅ thêm Sửa lịch; quyền sửa giờ của vai trò nào vẫn chờ `Q-104` |
| `S-40` Worklist CSKH | Đánh dấu “đã chăm sóc” **ngay trên danh sách** | Nút `Xong` trên từng dòng | ✅ |
| `S-41` Chi tiết việc | Gọi/nhắn Zalo/SMS + **ghi nhận kết quả ngay sau khi gọi** | Gọi · Nhắn · textarea kết quả + `Hoàn thành việc` | ✅ (danh mục kết quả chưa có → `Q-17`, ghi tự do) |
| `S-31` Ca khám | Voice-to-text · **chụp ảnh cận lâm sàng** · chỉ định dịch vụ · **lưu nháp** · kê đơn ngay | Lưu nháp ✅ · Mẫu câu ✅ · Kê đơn ✅ · `Kê dịch vụ` (khung, chờ `Q-99`) · Ghi chẩn đoán ✅ | 🟡 thiếu **ảnh cận lâm sàng** + **voice** — web không có, cần quyết (`Q-51`) |
| `S-33` Bệnh án | Tra cứu theo **mã BN / họ tên / SĐT / ngày khám / chẩn đoán** · **tải PDF đã ký** | Ô tìm (mã/tên/SĐT/chẩn đoán) · select **lọc theo chẩn đoán** · nút **PDF** từng dòng · empty state | 🟡 còn chờ dữ liệu: nguồn file PDF + log lượt tải (`Q-106`), 5 nhóm nội dung khám/ICD-10 (`Q-51`) |
| `S-51`/`S-52` Thu nhanh | Tiền mặt / CK / QR · **biên nhận điện tử** · đồng bộ tức thời | `S-52` biên nhận (xem trước) · hình thức thu chưa có giá trị | 🟡 chờ `Q-14` |
| `S-10` Dashboard | Pull-to-refresh · 4–6 thẻ · bấm thẻ sang màn chi tiết | 3 khối theo QĐ #5, thẻ bấm được | ✅ (thiếu bộ chọn ngày — xem §1.1 #1) |
| `S-24` Đặt lịch | Khung giờ **dạng lưới** · cảnh báo kín/trùng bác sĩ · gửi xác nhận | Grid 27 mốc giờ thật ✅ · cảnh báo kín/trùng: chưa có bằng chứng → không dựng | 🟡 xác nhận gửi sau khi đặt: chưa có |

---

## 5. Kết luận & thứ tự làm

### 5.1 Cái **phải làm** (có bằng chứng + brief = Có)

| # | Việc | Trạng thái 27/11/2026 |
|---|---|---|
| 1 | **6 màn auth `S-00`…`S-05`** — web có `/login` + modal chọn chi nhánh, brief xếp **Có** | ✅ đã dựng (`authShell`, `window.AUTH_SCREENS`) · `_authtest.html` 33 bước ALL PASS · audit auth 6/6 màn |
| 2 | **`S-35` Tạo ca khám** — web có form + nút “Thêm mới và đi tới khám bệnh” | ⛔ **chưa dựng** — chờ chốt `Q-103` (ai tạo ca trên mobile); field nguồn đã đủ |
| 3 | **`S-25` đổi giờ lịch hẹn** + **`S-21` nút Nhắn** | ✅ đã bổ sung trong màn có sẵn |
| 4 | **`S-33` lọc theo chẩn đoán + tải PDF** | ✅ khung + `[?]`: PDF chờ `Q-106`, nội dung khám chờ `Q-51` |
| 5 | **Sửa link `S-62` → `#S-05`** | ✅ đã sửa |

### 5.2 Cái **không làm** (đã đối chiếu, ghi để khỏi hỏi lại)

Toàn bộ **Kho hàng** (trừ `S-13`), **Kế toán chi tiết**, **Báo cáo** (trừ 1 thẻ doanh thu + `S-64`), **Quản trị** (vai trò/người dùng/chi nhánh/đơn vị/danh mục), **HĐĐT**, **đơn thuốc quốc gia**, **Excel/Download/in**, **sidebar/bảng nhiều cột**, **công tắc “đã thu tiền đầy đủ trong ngày”**, **chuông thông báo dạng màn**. Brief §6.1 ghi **Không** cho tất cả.

### 5.3 Cái **chờ dữ liệu** (khung + `[?]`, không bịa)

`Q-01` luồng quên mật khẩu · `Q-04` trạng thái lịch hẹn · `Q-14` hình thức thu · `Q-17` kết quả chăm sóc · `Q-21` doanh thu · `Q-49` nguồn “không đến” · `Q-51` field bệnh án/ảnh/ICD-10 · `Q-95` dòng thuốc · `Q-97`/`XĐ-32` hoa hồng · `XĐ-25` số tồn.

---

## 6. Câu hỏi mới đề xuất (chưa đưa vào data dictionary)

Chỉ đưa vào `ux/data-model/` sau khi user chốt, để không làm loãng bộ câu hỏi đang mở.

| Mã đề xuất | Câu hỏi | Vì sao |
|---|---|---|
| `Q-102` | Dashboard mobile có cần **chọn ngày** như web (`/home` đổi ngày áp toàn dashboard) hay cố định “hôm nay”? | Web có, `S-10` chưa có; ảnh hưởng mọi chỉ số khối ① |
| `Q-103` | Trên mobile, **ai tạo ca khám** (bác sĩ tự tạo / lễ tân tạo trước)? Form tạo ca khám có vào wireframe không? | Web có form + nút “Thêm mới và đi tới khám bệnh”; brief chỉ ghi “thực hiện khám” |
| `Q-104` | Có cho **sửa giờ/ngày lịch hẹn** trên mobile không, hay chỉ huỷ rồi đặt lại? | Brief §6.2 ghi “xem/sửa/huỷ lịch trong ngày”; web chưa thấy nút sửa |
| `Q-105` | Staff App có cần **tìm kiếm toàn cục** (xuyên module) như header web không? | Web có; mobile mới có tìm trong danh sách khách; brief không nêu |
| `Q-106` | Tải **PDF bệnh án đã ký**: lấy từ đâu, có log lượt tải không? | Brief = Một phần; web không có màn bệnh án → không có bằng chứng API |
| `Q-107` | **Thời gian tự khoá phiên** trên mobile là bao nhiêu phút (có cấu hình được không)? | Brief §6.2 bắt buộc tự khoá nhưng không nêu ngưỡng; `S-00`/`S-04`/`S-05` phải ghi `[?] Q-107` thay vì tự đặt 1/5/15 phút |

---

*Ngày lập: 27/11/2026 · Người lập: pm-orchestrator · Cập nhật 27/11/2026: §3 (6 màn auth) · §4 (`S-21`, `S-25`, `S-33`) · §5.1 #3–#5 đã dựng xong; còn `S-35` chờ `Q-103`, `Q-102`/`Q-104`/`Q-105`/`Q-106`/`Q-107` chờ user chốt trước khi vào data dictionary.*
