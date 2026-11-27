# Tree DSL — file cây sitemap

1 dòng = 1 node. Thụt lề **2 dấu cách** = 1 cấp cha–con. `|` chia 4 phần: `tên | kind | ghi chú | type`.

```
S-30 · Danh sách khám | man | cấp 2 · R · 1 màn + 3 filter | List
```

- `tên`: `MÃ · Tên ngắn` cho màn (script tách `MÃ` để nối link chéo); tab/tabcon/filter/section không cần mã.
- `kind`: quyết định cột + cách vẽ.
- `ghi chú`: phải có `cấp N` với `man`/`tabman` (quyết định cột); thêm `R` / `W` / `RW` nếu muốn hiện quyền.
- `type`: nhãn phân loại in trên tag (xem bảng dưới). **Bắt buộc với `man`**, các kind khác suy ra tự động.

## Bảng phân loại (`type`)

Nhãn in trên tag của `Screen` — **phân loại nội dung**, không phải cấp:

| `type` | Nghĩa | Ví dụ |
|---|---|---|
| `Main` | màn chính (dưới bottom nav) | Trang chủ · Khám bệnh · Khách hàng · Tài khoản |
| `List` | màn danh sách | S-30 Danh sách khám · S-20 Danh sách KH · S-34 Đơn đã kê · S-62 Cài đặt |
| `Detail` | màn chi tiết | S-21 Hồ sơ KH · S-31 Ca khám · S-32 Kê đơn · S-61 Đổi mật khẩu |
| `Login` | màn đăng nhập, 1 điểm vào | S-01 |
| `Section` | tab / khối nội dung trong màn | tab con, S-21a…S-21h |
| `Dialog` · `Toast` · `Popup` | lớp phủ | note thêm khi làm kỹ màn |

Suy ra tự động khi để trống: `login → Login` · `tab → Main` · `tabcon|tabman → Section`.
`man` **phải ghi** — thiếu thì script `exit 1` (không để canvas tự đoán List/Detail).
`Dialog` · `Toast` · `Popup` cũng dùng được ở cột `kind` để vẽ **chip** lớp phủ dưới màn cha.

## Bảng kind

| kind | Là gì | Cột | Vẽ bằng |
|---|---|---|---|
| `login` | màn đăng nhập — **1 điểm vào**, con của nó là các main screen | 0 | `Screen`, tag `Login` |
| `link` | đường đi thẳng / entry thứ 2 (không phải cha–con) | — | connector nét đứt |
| `tab` | **main screen** = cấp 1 (màn chính dưới bottom nav); **gộp với màn** cùng vai trò, giữ mã màn trong tên | 1 | `Screen`, tag `Main` |
| `tabcon` | tab con **không phải màn** (hiếm) — nếu tab con mở ra 1 màn thì **bỏ node này**, đưa màn lên làm con trực tiếp của tab | 2 | `Screen`, tag `Section` |
| `man` | màn thật, có frame riêng | **`cấp N`** | `Screen`, tag = `type` (Main/List/Detail) |
| `tabman` | tab nằm trong 1 màn (không frame riêng) | **`cấp N`** | `Screen`, tag `Section` |
| `filter` | state/lọc của màn cha | — | chip `Tag` ngay dưới cha |
| `section` | khối trong màn cha | — | chip `Tag` ngay dưới cha |
| `dialog` · `toast` · `popup` | lớp phủ của màn cha | — | chip `Tag` ngay dưới cha |
| `link` | link chéo sang màn đã có | — | connector nét đứt tới node cùng `MÃ` |

`link` **không tạo node**: nó trỏ tới node đã khai báo ở nhánh khác (script tra theo `MÃ`). `filter`/`section` **không chiếm hàng** của màn.

## Ví dụ đầy đủ (Bác sĩ — 1 login · 4 main screen · 13 màn · 4 tab con · 8 tab trong màn)

```
S-01 · Đăng nhập | login | auth · W · 1 điểm vào → 4 main screen | Login
  Trang chủ | tab | 1 màn · tab 1 | Main
    S-10 · Trang chủ | man | cấp 2 · R · 3 khối cố định, không có màn con | Main
      Thống kê | section | ca chờ · đang · đã khám
      Shortcut | section | S-14 · S-30 · S-20 · S-34
      Section | section | ca chờ khám · ca hôm nay · đơn đã kê

  Khám bệnh | tab | 6 mã · 3 tab con | Main
    Lịch khám | tabcon | mặc định | Section
      S-14 · Ca khám hôm nay | man | cấp 2 · R · chạm 1 ca → S-31 thẳng (QĐ-5) | List
    DS chờ khám | tabcon |  | Section
      S-30 · Danh sách khám | man | cấp 2 · R · 1 màn + 3 filter | List
        Chờ khám | filter | mặc định
        Đang khám | filter |
        Đã khám | filter |
        S-31 · Ca khám | man | cấp 3 · RW · CTA Nhận khám · 2 entry: S-14 · S-30 | Detail
          S-32 · Kê đơn | man | cấp 4 · W · 2 entry: S-31 · nút Kê đơn ở S-21e | Detail
        S-33 · Bệnh án | man | cấp 3 · R · tra cứu + xem bệnh án | Detail
    Đơn thuốc | tabcon |  | Section
      S-34 · Đơn đã kê | man | cấp 2 · R · chi tiết 1 đơn → S-21e | List
        S-21e · Tab Đơn thuốc | link | link chéo sang tab trong màn S-21

  Khách hàng | tab | 10 mã · 1 tab con | Main
    Danh sách | tabcon | mặc định | Section
      S-20 · Danh sách KH | man | cấp 2 · R · tìm theo SĐT · tên · mã; sort | List
        S-21 · Hồ sơ KH | man | cấp 3 · RW · chứa 8 tab trong màn | Detail
          S-21a · Thông tin | tabman | cấp 4 · RW · sửa thông tin cơ bản | Section
          S-21b · Lịch hẹn | tabman | cấp 4 · RW · không có nút Đặt lịch | Section
          S-21c · Dịch vụ & ĐT | tabman | cấp 4 · R · gói + tiến trình · dữ liệu [?] | Section
          S-21d · Khám bệnh | tabman | cấp 4 · RW · lịch sử ca khám | Section
          S-21e · Đơn thuốc | tabman | cấp 4 · RW · nút Kê đơn → S-32 | Section
          S-21f · Thanh toán | tabman | cấp 4 · R · công nợ · bác sĩ không thu tiền | Section
          S-21g · Tiền sử | tabman | cấp 4 · R · dị ứng · bệnh nền · dữ liệu [?] | Section
          S-21h · CSKH | tabman | cấp 4 · R · không ghi kết quả CSKH | Section

  Tài khoản | tab | 4 màn | Main
    S-60 · Tài khoản | man | cấp 2 · R · tên · vai trò · chi nhánh | Main
      S-61 · Đổi mật khẩu | man | cấp 3 · W | Detail
      S-62 · Cài đặt | man | cấp 3 · RW · thông báo · bảo mật · ngôn ngữ | List
      S-63 · Trợ giúp | man | cấp 3 · R · hotline + phiên bản app | Detail
```

## Luật gộp (bắt buộc)

| Hiện tượng | Cách sửa |
|---|---|
| Node `tab` + node màn ngay dưới **cùng vai trò** (vd. tab `Trang chủ` → `S-10 · Trang chủ`) | gộp: tab mang mã màn (`S-10 · Trang chủ`), xoá node con trùng |
| Tab con mở ra đúng 1 màn List (vd. `Lịch khám` → `S-14`) | bỏ node tab con, `S-14` thành con trực tiếp của tab, tag `List` |
| Tab con chỉ là nhóm điều hướng, không có màn | giữ `tabcon`, tag `Section` |

Sau khi gộp, **cột = cấp** (cấp 2 → cột 3 vì cột 1 là Login).

## Đường đi thẳng / entry thứ 2 (nét đứt)

Dùng `link` khi màn đích đã có trong cây nhưng có **đường vào thứ hai**:
- `S-23` Lịch khám (lịch hẹn) → `S-31` Ca khám (chạm 1 lịch hẹn đi thẳng, QĐ-5) — cắm cạnh **trên** `S-31` vì cạnh trái đã có line `S-30 → S-31`.
- `S-21` → `S-32` Kê đơn (nút Kê đơn nằm ở tab `S-21e` — entry thứ 2 của S-32; nối từ màn cha, cắm cạnh trên).
- `S-34` → `S-21` (chi tiết 1 đơn mở tab `S-21e` trong hồ sơ KH — nối từ cạnh dưới của `S-21`; 2 hyperlink cắm 2 cạnh khác nhau nên đọc thành chuỗi, không cắt hộp).

Vẽ nét đứt, **không** nhân bản node đích.

**Chọn nguồn của `link`:** node `link` khai dưới màn **nguồn** → đường vẽ từ hộp màn nguồn. Nếu nguồn là tab nằm sâu (vd. `S-21e` trong `S-21`) mà đường nối sẽ phải chui qua hộp khác, khai `link` dưới **màn cha** và ghi rõ tab trong ghi chú:

```
S-21 · Hồ sơ khách hàng | man | cấp 3 · … | Detail
  S-32 · Kê đơn | link | nút Kê đơn ở tab S-21e → hyperlink lên luồng chính · from-parent · magnet RIGHT>TOP
```

`S-31 · Ca khám → S-32 · Kê đơn` là **nét liền** (cha–con theo tài liệu), không phải `link`.

**Ghi đè magnet khi 2 line cùng đổ vào 1 cạnh** — thêm `magnet <nguồn>><đích>` vào ghi chú của node `link`:

```
S-31 · Ca khám | link | chạm 1 lịch hẹn → S-31 (nhận khám) · magnet RIGHT>TOP
```

Giá trị hợp lệ: `TOP` · `BOTTOM` · `LEFT` · `RIGHT`. Không ghi thì builder tự chọn theo vị trí (bẫy #12: 2 arrowhead chồng).

## Sửa cây

| Việc | Làm gì |
|---|---|
| Thêm màn | thêm 1 dòng đúng cấp, ghi `cấp N`; chạy lại script (1 giây) |
| Đổi thứ tự | kéo dòng — thứ tự dòng = thứ tự hàng dọc |
| Bỏ màn | xoá dòng (và mọi `link` trỏ tới nó) |
| Đổi tên | sửa sau `·`; giữ `MÃ` nếu đang được `link` trỏ tới |
| Màn mới là đích link chéo | thêm `link` dưới node nguồn, ghi đúng `MÃ` đích |

## Kiểm trước khi vẽ

```bash
python3 scripts/sitemap_plan.py tree.txt --check
```

Script báo: số node theo kind, số theo cấp, `space` size, và **errors**: node chồng, cột không xác định (thiếu `cấp N`), edge trỏ tới mã không tồn tại. 0 error mới sinh JS.
