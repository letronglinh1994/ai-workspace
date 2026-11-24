# My Design System — Profile

| Trường | Giá trị |
| --- | --- |
| `id` | `my-design-system` |
| `name` | My Design System |
| `type` | `custom` |
| `status` | `active` |
| `default` | **true** — dùng khi dự án chưa khai báo DS riêng |
| `path` | `ai-workspace/design-systems/my-design-system/` |
| `version` | — (chưa có versioning) |
| `owner` | Lê Trọng Linh |
| `updated` | 2026-11-22 |

> ⚠️ **Trạng thái kiểm kê:** đã xác định được **nguồn tham chiếu**, nhưng **chưa có bản dữ liệu đầy đủ trong workspace**.
> Không tự tạo lại token/component. Các thư mục `foundations/`, `tokens/`, `components/`, `guidelines/` **đang để trống** có chủ đích.

---

## 1. Nguồn dữ liệu thực tế (đã kiểm tra)

| # | Nguồn | Vị trí | Trạng thái truy cập | Vai trò |
| --- | --- | --- | --- | --- |
| 1 | **Token reference** trong skill `figma-designer` | `~/.config/opencode/skills/figma-designer/SKILL.md` § *Token reference* | ✅ đọc được | **Nguồn chuẩn hiện hành** cho tên + giá trị token (spacing, radius, type scale, 2 lớp màu) |
| 2 | Figma `[APP] NEW - Design System` | fileKey `FUkfwA3alD2e26P2hStT24` | ❌ MCP hiện tại **không truy cập được** | DS cho App / Mobile |
| 3 | Figma `[WEB] Design System` | fileKey `KHYvuIrZCWIqES42OxwsxR` | ❌ MCP hiện tại **không truy cập được** | DS cho Web / Desktop |
| 4 | `DESIGN-SYSTEM.md` (Trí Nam E-learning) | `C:\Users\User\Desktop\Project\Trí Nam E-learning\` | ✅ đọc được | **DS của một dự án**, không phải DS cá nhân — chỉ dùng làm ví dụ cấu trúc |
| 5 | `DESIGN.md` (Tammi PC Chat) | `C:\Users\User\Desktop\Project\Tammi\` | ✅ đọc được | **DS của một dự án** — chỉ tham chiếu |

**Kết luận kiểm kê:** dữ liệu gốc của "My Design System" nằm ở **2 file Figma** (mục 2, 3) và **chưa truy cập được** bằng kết nối MCP hiện tại. Vì vậy profile này **chưa thể điền giá trị token thật**.

---

## 2. Kiến trúc các lớp (theo nguồn #1)

Tên collection / cấu trúc đã xác nhận từ skill `figma-designer`:

| Lớp | Nội dung | Thư mục trong workspace | Trạng thái |
| --- | --- | --- | --- |
| Foundations | Nguyên tắc thị giác, grid, hierarchy | `foundations/` | trống |
| Color | 2 lớp: `Core Colors` (primitive) → `Color System` (semantic, mode Light/Dark) | `foundations/` | trống |
| Typography | Text styles theo Tailwind scale: Heading / Title / Body / Button / Caption | `foundations/` | trống |
| Spacing & Grid | Collection `spacing` (thang 0/25/50/75/100…) | `tokens/` | trống |
| Design Tokens | `spacing`, `radius`, `Core Colors`, `Color System` | `tokens/` | trống |
| Components | Component + variants + states | `components/` | trống |
| Guidelines | Quy tắc dùng, checklist QA, accessible contrast | `guidelines/` | trống |
| Documentation | Xuất bản tài liệu DS | `guidelines/` | trống |

---

## 3. Quy tắc sử dụng

1. **Chỉ bind vào `Color System`** (semantic), không bind trực tiếp `Core Colors`.
2. Light/Dark là **variable mode**, không phải 2 bộ màu hard-code.
3. Spacing/padding/gap và radius **phải** dùng token, không dùng số tuỳ ý.
4. Mọi text layer dùng named text style trên Tailwind scale.
5. Không sửa dữ liệu gốc trong Figma Library khi chưa được duyệt.
6. Không trộn token/component với DS của dự án khác.

---

## 4. Việc cần làm để hoàn thiện profile

- [ ] Cấp quyền MCP cho 2 file Figma DS (hoặc export `tokens.json` / variables sang workspace).
- [ ] Kiểm kê `Core Colors` + `Color System` → ghi vào `foundations/color.md`.
- [ ] Kiểm kê text styles → `foundations/typography.md`.
- [ ] Kiểm kê `spacing` + `radius` → `tokens/spacing.md`, `tokens/radius.md`.
- [ ] Danh mục component + variants + states → `components/index.md`.
- [ ] Checklist QA + accessibility → `guidelines/checklist.md`.
- [ ] Chốt `version` cho DS.

> Cho tới khi hoàn tất checklist trên, agent **không được tự tạo** token/component mới thay cho DS này.
