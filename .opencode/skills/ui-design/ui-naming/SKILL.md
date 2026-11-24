---
name: UI Naming
description: Quy chuẩn đặt tên layer trong Figma — page, section, layout, frame màn, container, component/set/instance, auto layout, text, icon, image, input, button, navigation, table, card, form, chart, overlay, modal, sidebar, header, footer. Bắt buộc khi dựng UI/wireframe/component, khi sửa layer có sẵn và khi audit. Kèm script đo tỉ lệ tên đạt chuẩn và script rename an toàn.
---

# UI Naming — đặt tên layer

> **Đường dẫn:** `.opencode/skills/ui-design/ui-naming/SKILL.md` · **Nhóm:** UI Design · **Tên gốc:** `ui-naming`
> **Chuẩn nội dung:** `.opencode/skills/design-system/references/layer-naming.md` — **nguồn duy nhất**. Skill này không chép lại bảng từ vựng.
>
> **Dùng khi:** tạo/sửa màn hình, wireframe, component, page, section, frame trong Figma; rename hàng loạt; audit naming; review UI.
> **Không dùng cho:** đặt tên **variable/token** (→ `ds-token-builder`), đặt tên text style (→ `ds-typography`), kiến trúc component/variant (→ `ds-component-builder`).

---

## 1. Luật cứng

1. **Đọc chuẩn trước khi ghi Figma.** Mở `references/layer-naming.md` §2–§4; không tự chế quy ước mới.
2. **Đặt tên ngay khi tạo layer** — không để `Frame 123` rồi dọn sau.
3. **Tiếng Anh cho layer**, tiếng Việt chỉ trong nội dung text và tên màn (có mã ASCII đứng trước).
4. **Tên theo vai trò**, không theo hình dạng/kích thước/nội dung người dùng.
5. **Trạng thái dùng variant property**, không nhồi `Hover/Active/Disabled` vào tên component.
6. **Không đổi tên layer thư viện ngoài**, không đổi tên page user đã `✅`.
7. **Không báo xong khi chưa đo** — phải có số `trước → sau` từ `audit-naming.js`.

---

## 2. Quy trình 5 bước

| Bước | Việc | Công cụ |
|---|---|---|
| 1 | Đọc chuẩn + quy ước **riêng của file** (tên page, path component đang dùng) | `references/layer-naming.md` §1, §6 |
| 2 | Xác định tầng của từng node: L0 page → L5 component | §2 |
| 3 | Đặt tên theo bảng từ vựng; map mã màn với `ux/sitemap.md` | §3, §9 |
| 4 | Đo: tên mặc định, sibling trùng, component thiếu path, frame thiếu mã | `scripts/audit-naming.js` |
| 5 | Sửa tên sai → đo lại → ghi `trước → sau` vào báo cáo | `scripts/rename-apply.js` |

Nếu file có quy ước khác chuẩn (ví dụ `Table/Cell`, `Components/Button`), **giữ quy ước file** và ghi rõ phần đã thêm.

---

## 3. Ánh xạ nhanh (tóm tắt tại điểm dùng — lệch thì theo reference)

| Node | Mẫu |
|---|---|
| Page | `<Nhóm>` giữ taxonomy file · AI sửa → `(AI) <tên cũ>` |
| Frame màn | `<Code> <Tên màn>` · `B4 Đặt lịch · Empty` |
| Section | `Section/Header` · `Section/Body` · `Section/Actions` |
| Layout / Container | `Layout/Stack` · `Container/Scroll` · `Header` · `Footer` · `Sidebar` |
| Component / Set | `Components/<Group>/<Name>` · property `Type` · `Size` · `State` |
| Instance | giữ tên component, không thêm số |
| Text | `Label` · `Value` · `Title` · `Caption` · `Helper` · `Placeholder` |
| Icon / Image | `Icon/<Name>` · `Img/Avatar` |
| Doc / Research | `Document · <Component>` · `✔︎ UX Research — <Flow>` |

Danh sách cấm: `Frame 12`, `Group 45`, `Rectangle 12`, `Vector`, `image 4`, `Text 01`, `Component 3`, `Instance 2` — xem đủ ở §7 của reference.

---

## 4. Script

| File | Việc | Cách dùng |
|---|---|---|
| `scripts/audit-naming.js` | Đo tỉ lệ tên đạt chuẩn, liệt kê node sai kèm `id · name · parent` | Sửa `SCOPE` rồi dán body vào `use_figma`, `return` kết quả. Audit page màn hình → đặt `CHECK_SCREEN_CODES = true` (page DS/doc/research mặc định tắt để khỏi báo sai; scope là 1 frame màn thì tự bật) |
| `scripts/rename-apply.js` | Đổi tên theo map `id → name`, có `DRY_RUN`, tự bỏ qua instance subtree + layer library + page `✅` | Điền `RENAME_MAP`, chạy dry-run trước |

Script chỉ **đo và đổi tên theo map**; không tự nghĩ tên thay bạn, không tự kết luận PASS/FAIL.

---

## 5. Ai dùng, dùng lúc nào

| Agent | Thời điểm bắt buộc |
|---|---|
| `ux-architect` | Trước khi dựng wireframe: chốt mã màn trong `sitemap.md` → frame phải mang đúng mã |
| `ui-designer` | Mọi lần tạo/sửa màn trong Figma; đặc tả màn phải ghi mã + tên frame |
| `ui-design-system` | Khi tạo/sửa component, set, page tài liệu; layer con trong component |
| `qa-ux-ui-audit` | Naming là một tiêu chí audit; chấm theo §10 của reference, ghi severity |

Bàn giao: báo cáo phải có **3 số** `defaultNameRate` · `screenCodeCoverage` · `componentPathCoverage` (trước → sau).

---

## 6. Ranh giới sở hữu

| Câu hỏi | Nơi trả lời |
|---|---|
| Tên layer/page/section/frame/component đặt thế nào? | `design-system/references/layer-naming.md` |
| Tên **variable/collection/alias**? | `ds-token-builder` |
| Tên **text style**, bậc size? | `ds-typography` |
| Variant property nào nên có, set gộp ra sao? | `ds-component-builder` |
| Trang tài liệu gồm section nào? | `ds-component-documentation` |
| Chấm điểm/severity khi audit? | `ui-audit` (dùng số từ skill này) |

Không chép bảng từ vựng hay ngưỡng sang skill khác; chỉ trỏ.
