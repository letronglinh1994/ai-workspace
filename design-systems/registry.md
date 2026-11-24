# Design System Registry

Danh sách **tất cả** Design System được phép dùng trong workspace này.
Chỉ những hệ thống có mặt ở đây mới được phép tham chiếu khi thiết kế.

**Quy tắc bắt buộc**

1. `my-design-system` là mặc định khi dự án chưa khai báo Design System riêng.
2. Mỗi dự án chỉ dùng **một** Design System, trừ khi khai báo rõ phạm vi (xem `projects/<slug>/AGENTS.md`).
3. Không trộn component / token / guideline giữa các hệ thống.
4. Design System mới phải được đăng ký ở file này **trước** khi dùng.
5. Không sửa dữ liệu gốc của thư viện bên ngoài; không copy toàn bộ tài liệu third-party vào workspace.
6. Skill (phương pháp) và Design System Profile (dữ liệu) quản lý độc lập.

---

## Danh sách

| id | name | type | status | default | path | version | description |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `my-design-system` | My Design System | `custom` | `active` | ✅ **true** | `./my-design-system` | — | Bộ DS cá nhân, dùng làm mặc định cho mọi dự án chưa khai báo DS riêng |
| `ant-design` | Ant Design | `third-party` | `planned` | false | `./third-party/ant-design` | — | Thư viện component enterprise của Ant Group |
| `material-design` | Material Design | `third-party` | `planned` | false | `./third-party/material-design` | — | Hệ thống thiết kế của Google (Material 3) |
| `mui` | MUI (Material UI) | `third-party` | `planned` | false | `./third-party/mui` | — | Thư viện React hiện thực Material Design |
| `shadcn-ui` | shadcn/ui | `third-party` | `planned` | false | `./third-party/shadcn-ui` | — | Component copy-in trên nền Radix + Tailwind |
| `bootstrap` | Bootstrap | `third-party` | `planned` | false | `./third-party/bootstrap` | — | CSS framework phổ biến của Twitter |

> `projects/` hiện **chưa có** Design System riêng nào. Khi có, đăng ký thêm dòng với `type: project`.

### Trạng thái hợp lệ

| status | Nghĩa |
| --- | --- |
| `planned` | Đã đăng ký, chưa có dữ liệu trong workspace — **không được dùng để thiết kế** |
| `active` | Có dữ liệu / nguồn tham chiếu, được phép dùng |
| `deprecated` | Không dùng cho dự án mới, chỉ giữ để tra cứu |
| `archived` | Khoá, không dùng |

### Loại hợp lệ

| type | Nghĩa |
| --- | --- |
| `custom` | DS do chính mình xây |
| `third-party` | Thư viện bên ngoài, chỉ tham chiếu |
| `project` | DS riêng của một dự án / khách hàng / tổ chức |

---

## Cách đăng ký Design System mới

1. Tạo thư mục: `third-party/<id>/` hoặc `projects/<slug>/` (hoặc `my-design-system/` nếu là hệ thống chính).
2. Thêm `profile.md` theo mẫu `my-design-system/profile.md`.
3. Thêm **một dòng** vào bảng trên với `status: active` (hoặc `planned` nếu chưa có dữ liệu).
4. Nếu đó là DS của dự án: khai báo `design_system: <id>` trong `projects/<slug>/AGENTS.md`.

## Liên kết

- Profile mặc định: [`my-design-system/profile.md`](my-design-system/profile.md)
- DS theo dự án: [`projects/README.md`](projects/README.md)
