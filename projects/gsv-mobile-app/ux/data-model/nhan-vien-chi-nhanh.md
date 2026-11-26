# Nhân viên · Chi nhánh · Vai trò

| Mục | Nội dung |
|---|---|
| Tên thực thể | Nhân viên · Chi nhánh · Vai trò (3 bảng trong 1 file — luôn dùng cùng nhau) |
| Mã | staff · branch · role (resource bundle: `user`, `branch`, `role` — api-notes.md §3) |
| Module | M-S1 (đăng nhập, chọn chi nhánh, phân quyền) · toàn hệ thống (người tạo / người sửa / người xử lý / bác sĩ / KTV / tư vấn viên) |
| Màn dùng | S-01 · S-02 · S-10 · S-25 · S-42 · S-43 · S-44 · S-45 · S-60 · S-62 · P-10 |
| Khoá chính | `staff_id` · `branch_id` · `role_id` — **chưa xác nhận** kiểu (uuid hay mã nghiệp vụ). Ở các file khác các khoá này được ghi là `FK staff.id` / `FK branch.id` / `FK role.id`; hiểu là **cùng một khoá**, đặt tên có tiền tố trong file này chỉ để 3 bảng không trùng key (Q-81, Q-83, Q-84) |
| Quan hệ | Nhân viên n–1 Vai trò · Nhân viên n–n Chi nhánh (thuộc nhiều cơ sở) · Nhân viên n–1 Chi nhánh (mặc định) · Vai trò 1–n Nhân viên |
| Mức đủ | Một phần — 17% trường Đủ (3/18) · 7 trường Một phần · 8 trường `[?]`. Lý do: `/user` và `/branch` **chưa khảo sát** (screen-inventory.md: ngoài phạm vi mobile) nên 2 bảng đầu chỉ suy được từ **chỗ dùng** (header tài khoản, dropdown bác sĩ/KTV/tư vấn viên, modal chọn chi nhánh); riêng `/role` có dữ liệu thật (6 vai trò + số quyền + ma trận). Mobile **không làm màn quản trị** các bảng này (brief §8) — chỉ đọc để chọn chi nhánh, hiển thị người tạo/người xử lý và ẩn/hiện menu theo quyền |

> **Cách đọc bảng:** `Kiểu = ?` nghĩa là **chưa có bằng chứng** về kiểu/độ dài — không suy diễn `varchar(n)`. Mỗi `?` đều có mã `Q-xx` ở cột `Kiểm tra` hoặc `Trạng thái`, chi tiết ở `index.md` §4. Ba bảng dưới đây dùng **cùng một bộ cột**; key **không trùng giữa 3 bảng** (`staff_*` / `branch_*` / `role_*`) — vì vậy FK tới vai trò và chi nhánh trong bảng Nhân viên đặt là `staff_role_id` / `staff_branch_id`, tương đương `role.id` / `branch.id` mà các file khác đang ghi.
> **Không vẽ màn quản trị:** brief §8 xếp "Quản lý tài khoản người dùng, phân quyền" vào phần giữ nguyên ở Desktop. Ba bảng này tồn tại trong từ điển vì **được đọc** ở màn khác (S-02, S-60, cột người tạo/người xử lý), không phải để dựng màn CRUD trên mobile.

## Trường — Nhân viên

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `staff_id` | Khoá nhân viên | ? | ? | NOT NULL | Hệ thống sinh | unique | `/user` chưa khảo sát; `/account/info` trả `profile.user_id` — chưa rõ `user_id` và `staff_id` là một (Q-81) | read-only (không hiện) | api-notes.md §2 (`GET /account/info` → `profile.user_id`) · api-notes.md §3 (`user`) · screen-inventory.md (màn `/user` ngoài phạm vi) | [?] Q-81 |
| 2 | `username` | Tên đăng nhập | ? | ? | ? | — | — | Dùng để đăng nhập (`POST /account/login` body `username`); độ dài + bộ ký tự chưa rõ; có phải email không (Q-81) | read-only | api-notes.md §2 · modules.md §2 (menu tài khoản `tên + username`) · IA §4.2 S-60 | Một phần |
| 3 | `full_name` | Họ tên | ? | ? | ? | — | — | PII · hiển thị ở header và các dropdown chọn bác sĩ/KTV/tư vấn viên; web có tiền tố chức danh `BS CK1` (tách sang `title`) — độ dài chưa rõ (Q-82) | read-only | modules.md §2 (`BS CK1 Trần Văn Anh [account]`) · enums.md (Bác sĩ, KTV/Phụ tá, Tư vấn viên) | Một phần |
| 4 | `title` | Chức danh | ? | ? | NULL | — | ? — khảo sát chỉ thấy tiền tố `BS CK1`; danh mục chức danh (BS / KTV / Telesale / Lễ tân…) chưa có (Q-82) | Dùng để phân biệt hiển thị bác sĩ vs tư vấn viên trong dropdown lịch hẹn | chip · read-only | modules.md §2 (`BS CK1 …`) · enums.md (nhóm Bác sĩ, KTV/Phụ tá, Tư vấn viên) | Một phần |
| 5 | `display_name` | Tên hiển thị | text | `title` + `full_name` | NOT NULL | Suy ra | — | Trường suy ra (derived): `BS CK1 Trần Văn Anh`; không lưu DB — để mọi danh sách không phải tự ghép chuỗi | read-only | modules.md §2 · screens.json reminder.tableHeaders (`Người nhắc`) | Đủ |
| 6 | `staff_role_id` | Vai trò | FK role.role_id | ? | ? | — | FK role.role_id | 1 nhân viên có 1 vai trò hay nhiều vai trò (ma trận `/role` là 1 vai trò ↔ nhiều quyền) — Q-84; ẩn/hiện tab theo vai trò (IA §4.3, §6) | read-only · chip | roles-permissions.md §1 · IA §4.3 · IA §6 | Một phần |
| 7 | `staff_branch_id` | Chi nhánh | FK branch.branch_id | ? | ? | — | FK branch.branch_id (2 giá trị khảo sát: `Phòng khám da liễu ABC` · `Nhà Thuốc ABC`) | api-notes §4: nhân viên có thể thuộc nhiều cơ sở (danh sách cho chọn nhiều chi nhánh) → quan hệ n–n, cần bảng nối hay mảng khoá (Q-83) | read-only · multi-chip | api-notes.md §4 (đa chi nhánh) · IA §4.2 S-02 | Một phần |
| 8 | `default_branch_id` | Chi nhánh mặc định | FK branch.branch_id | ? | NULL | — | FK branch.branch_id | Modal ghi "thay đổi chi nhánh mặc định ở góc trên bên phải menu" → có khái niệm mặc định theo người dùng; lưu ở bảng nhân viên hay bảng nối (Q-83) | read-only · preselect | modules.md §2 (modal `Khởi tạo` — `chi nhánh mặc định`) · api-notes.md §4 | Một phần |
| 9 | `status` | Trạng thái tài khoản | ? | ? | ? | ? — chưa có bằng chứng | ? — web `/user` chưa khảo sát; chưa rõ có trạng thái hoạt động / khoá / nghỉ việc (Q-82) | Ảnh hưởng: nhân viên nghỉ việc có còn hiện trong dropdown chọn bác sĩ không | read-only · chip | api-notes.md §3 (`user`) · screen-inventory.md (màn `/user` ngoài phạm vi) | [?] Q-82 |

## Trường — Chi nhánh

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `branch_id` | Khoá chi nhánh | ? | ? | NOT NULL | Hệ thống sinh | unique | `/branch` chưa khảo sát (ngoài phạm vi mobile); kiểu khoá chưa xác nhận — ảnh hưởng mọi FK `branch_id` trong 10 thực thể (Q-83) | read-only (không hiện) | api-notes.md §3 (`branch`) · screen-inventory.md (màn `/branch` ngoài phạm vi) | [?] Q-83 |
| 2 | `branch_code` | Mã chi nhánh | ? | ? | ? | — | — | Chưa thấy mã chi nhánh ở bất kỳ màn nào đã khảo sát; có mã nghiệp vụ hay chỉ dùng `id` (Q-83) | read-only | api-notes.md §3 (`branch`) · modules.md §1 (mục menu `Chi nhánh`) | [?] Q-83 |
| 3 | `branch_name` | Tên chi nhánh | ? | ? | ? | — | 2 giá trị khảo sát: `Phòng khám da liễu ABC` · `Nhà Thuốc ABC` | Nhãn luôn có tiền tố `Chi nhánh:` khi hiển thị (forms.md §8); danh mục thật dài hơn 2 giá trị (Q-83). Độ dài chưa rõ | selector · chip | enums.md (Chi nhánh) · forms.md §8 (`Chọn chi nhánh`) · api-notes.md §4 | Một phần |
| 4 | `branch_address` | Địa chỉ | ? | ? | ? | — | — | PII (địa chỉ cơ sở) · chưa có trên màn nào đã khảo sát; mobile có cần hiển thị chỉ đường / gọi cơ sở không (Q-83) | read-only | api-notes.md §3 (`branch`) · screen-inventory.md (màn `/branch` ngoài phạm vi) | [?] Q-83 |
| 5 | `branch_status` | Trạng thái | ? | ? | ? | — | ? — chưa có bằng chứng (đang hoạt động / tạm đóng) (Q-83) | Ảnh hưởng: chi nhánh đóng có còn trong danh sách chọn ở S-02 không | read-only · chip | api-notes.md §3 (`branch`) | [?] Q-83 |

## Trường — Vai trò

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `role_id` | Khoá vai trò | ? | ? | NOT NULL | Hệ thống sinh | unique | `/role` hiển thị tên + số quyền, **không hiện khoá**; chưa rõ uuid hay mã (Q-84) | read-only (không hiện) | raw-text/role.txt · roles-permissions.md §1 · api-notes.md §3 (`role`) | [?] Q-84 |
| 2 | `role_name` | Tên vai trò | ? | ? | NOT NULL | — | `Bác sĩ` · `Hotline` · `Kế toán` · `Marketing` · `Admin chi nhánh` · `Dược sỹ` | 6 giá trị lấy từ thẻ vai trò thật; danh sách có thể dài hơn (nút `Thêm mới` trên `/role`) — Q-84. Nhãn dùng để ẩn/hiện tab (IA §4.3) | read-only · chip | roles-permissions.md §1 · screen-inventory.md §14 · IA §4.3 | Đủ |
| 3 | `permission_count` | Số quyền | integer | Số nguyên ≥ 0 | ? | 0 | — | Trường suy ra từ ma trận quyền (khảo sát: `Bác sĩ 152`, `Hotline 45`, `Kế toán 22`, `Marketing 17`, `Admin chi nhánh 13`, `Dược sỹ 11`); công thức đếm chưa có API (Q-84) | read-only · counter | screen-inventory.md §14 · raw-text/role.txt · roles-permissions.md §1 | Đủ |
| 4 | `permission_matrix` | Ma trận quyền | jsonb | 8 nhóm × 6 vai trò, ô = `x/y` | ? | — | ? — 8 nhóm: Phân quyền · Danh mục · Tiếp đón · Khám bệnh · Kho hàng · Thu phí · Chăm sóc khách hàng · Báo cáo; **mã quyền chi tiết chưa có** (Q-84) | Mobile **không** dựng ma trận (Desktop-only, brief §8); chỉ cần danh sách mã quyền để ẩn/hiện tab — chưa có | read-only (không hiện) | roles-permissions.md §2 · api-notes.md §3 (`role`, `api/add-role`) · IA §4.3 | [?] Q-84 |

**Ngoài phạm vi thực thể:** `password` / `refresh_token` / `access_token` (xác thực — không thuộc từ điển dữ liệu thiết kế, xem api-notes.md §2); menu theo quyền (`api/sub-system`); `vendor` (Đơn vị) — ngoài phạm vi mobile. Bảng nối **Nhân viên ↔ Chi nhánh** (n–n) chưa có bằng chứng → ghi ở Q-83, không tạo bảng khi chưa xác nhận. Cài đặt thông báo của nhân viên (S-62) thuộc `thong-bao.md`.

## Quan hệ

| Từ thực thể | Kiểu | Đến thực thể | Khoá nối | Ghi chú |
|---|---|---|---|---|
| Nhân viên | n–1 | Vai trò | `staff_role_id` → `role.role_id` | Sinh tab + ẩn/hiện khối theo vai trò (IA §4.3, §6) |
| Nhân viên | n–n | Chi nhánh | `staff_branch_id` → `branch.branch_id` | Nhân viên thuộc nhiều cơ sở (api-notes §4); bảng nối chưa xác nhận (Q-83) |
| Nhân viên | n–1 | Chi nhánh (mặc định) | `default_branch_id` → `branch.branch_id` | Nhớ lựa chọn chi nhánh (IA §4.2 S-02) |
| Chi nhánh | 1–n | Khách hàng · Lịch hẹn · Ca khám · Phiếu thu · Việc CSKH · Khiếu nại · Gói dịch vụ | `branch_id` | Mọi danh sách lọc theo chi nhánh phiên |
| Nhân viên | 1–n | Lịch hẹn (bác sĩ / KTV / tư vấn viên) · Ca khám · Đơn thuốc · Phiếu thu · Việc CSKH · Khiếu nại | `staff.id` | 6 điểm dùng khác nhau; `Bác sĩ/Tư vấn` gộp 2 vai trò (Q-45) |
| Vai trò | 1–n | Nhân viên | `role_id` | — |

## Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-81 | Bảng `user` và `staff` là một hay hai; khoá chính là `uuid` hay mã nghiệp vụ; `/account/info` trả `profile.user_id` là khoá nào; nhân viên có mã hiển thị (kiểu `NV001`) không; `username` có phải email không? | `staff_id` · `username` | Backend |
| Q-82 | Nhân viên có `Chức danh` trong danh mục (BS / BS CK1 / KTV / Telesale / Lễ tân) không; có trạng thái tài khoản (hoạt động / khoá / nghỉ việc) không; độ dài `Họ tên`? | `title` · `status` · `full_name` | Backend/BA |
| Q-83 | Bảng `branch`: khoá, mã, địa chỉ, trạng thái; quan hệ Nhân viên ↔ Chi nhánh là n–n (bảng nối) hay 1 chi nhánh + mảng; `Chi nhánh mặc định` lưu ở đâu; danh mục chi nhánh đầy đủ (ngoài 2 giá trị khảo sát)? | `branch_id` · `branch_code` · `branch_name` · `branch_address` · `branch_status` · `staff_branch_id` · `default_branch_id` | Backend/BA |
| Q-84 | Vai trò có khoá nghiệp vụ không; `Số quyền` tính từ đâu; có API trả **danh sách mã quyền** để mobile ẩn/hiện tab (thay vì đọc ma trận) không; 1 nhân viên có thể có nhiều vai trò? | `role_id` · `permission_count` · `permission_matrix` · `staff_role_id` | Backend/BA |
| Q-85 | Mobile có cần màn danh sách nhân viên / chi nhánh / vai trò không, hay chỉ dùng làm **dữ liệu tham chiếu** (chọn chi nhánh, hiện người tạo / người xử lý, ẩn/hiện tab)? | (toàn thực thể) | BA |
