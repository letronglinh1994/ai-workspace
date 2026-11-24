# Layer Naming — chuẩn dùng chung

> **Đường dẫn:** `.opencode/skills/design-system/references/layer-naming.md`
> **Loại:** chuẩn dùng chung (không phải skill — không có `SKILL.md`, không tính vào danh mục)
> **Chủ sở hữu nội dung:** file này là **nguồn duy nhất** về cách đặt tên layer trong Figma.
> Skill khác **chỉ trỏ** về đây, không chép lại bảng từ vựng.
>
> **Bắt buộc với:** `ui-design-system` · `ui-designer` · `ux-architect` (wireframe) · `qa-ux-ui-audit` (audit)
> và mọi skill có ghi vào Figma: `figma-designer`, `ds-component-builder`, `ds-component-documentation`,
> `ui-wireframe`, `ui-data-table`, `ui-audit`, `flows-figmadesign`.

---

## 1. Nguyên tắc gốc

1. **Tên nói vai trò, không nói hình dạng hay nội dung.** `Header`, `Table/Cell`, `Icon/Chevron Down` — không `Rectangle 12`, `Group 45`, `image 4`.
2. **Tiếng Anh cho layer.** Chỉ nội dung người dùng đọc (text bên trong) mới là tiếng Việt. Ngoại lệ có ghi ở §6.
3. **Phân cấp bằng `/`, tối đa 3 cấp.** `/` mô tả **vai trò trong cây**, không dùng để nhét trạng thái, kích thước hay dữ liệu.
4. **Một layer một nghĩa.** Hai sibling cùng tên mà khác vai trò = lỗi. Cùng vai trò lặp lại chỉ khi là instance/clone của một component.
5. **DS của file thắng.** File đã có quy ước riêng (ví dụ `Table/Cell`, `Components/Button`) thì giữ quy ước đó; chỉ áp chuẩn này cho phần **thêm mới** và ghi rõ chỗ lệch.
6. **Không đổi tên layer của thư viện ngoài.** Layer đọc từ library là read-only — xem `ds-component-builder` §Copied assets.
7. **Đặt tên ngay khi tạo.** Không để tên mặc định rồi "dọn sau"; audit không có tác dụng hồi tố.
8. **Tên phải bền qua các trạng thái.** Nếu tên chỉ đúng ở trạng thái Default thì đang đặt tên theo nội dung, không theo vai trò.

---

## 2. Năm tầng đặt tên

| Tầng | Node | Mẫu | Ví dụ |
|---|---|---|---|
| **L0 — Page** | `PAGE` | `<Nhóm>` hoặc `<Nhóm>/<Phân nhóm>` (giữ taxonomy của file) | `✨ Components`, `UX/Research`, `🟣 DESIGN SYSTEM` |
| **L1 — Màn / Board** | frame cấp 1 của page | `<Code> <Tên màn>` · trạng thái `· <State>` | `B4 Đặt lịch`, `B4 Đặt lịch · Empty`, `Document · Button` |
| **L2 — Section** | khối lớn trong màn | `Section/<Vai trò>` | `Section/Header`, `Section/Body`, `Section/Actions` |
| **L3 — Layout / Container** | frame bố cục | `Layout/<Kiểu>` · `Container` · `Container/<Vai trò>` | `Layout/Stack`, `Layout/Grid`, `Container/Scroll`, `Header`, `Footer`, `Sidebar` |
| **L4 — Element** | text / icon / image / divider | `<Vai trò>` hoặc `Icon/<Name>`, `Img/<Vai trò>` | `Label`, `Value`, `Caption`, `Icon/Chevron Down`, `Img/Avatar` |
| **L5 — Component** | `COMPONENT`, `COMPONENT_SET` | `Components/<Group>/<Name>` | `Components/Button`, `Components/Table/Cell` |

Instance **giữ nguyên tên component** — không đổi thành tên nội dung, không thêm số.

---

## 3. Từ vựng chuẩn theo loại node

Bảng này là **bộ từ bắt buộc** cho 23 loại layer trong workspace. Không tự chế từ đồng nghĩa khi đã có từ ở đây.

| Loại | Tên chuẩn | Tên con thường dùng | Cấm |
|---|---|---|---|
| **Page** | `<Nhóm>` giữ như file | `(AI) <tên cũ>` khi AI mở/sửa page | `Page 1`, thêm `✅` (của user) |
| **Section** | `Section/Header` · `Section/Body` · `Section/Footer` · `Section/Actions` | `Section/<Tên nghiệp vụ>` khi cần (`Section/Patient Info`) | `Section 1`, `Frame 12` |
| **Layout** | `Layout/Stack` · `Layout/Grid` · `Layout/Split` · `Layout/Scroll` | — | `Frame`, `Auto Layout`, `Layout 2` |
| **Frame (màn)** | `<Code> <Tên màn>` | hậu tố `· Empty` / `· Loading` / `· Error` | `Desktop 1440`, `375x812` |
| **Container** | `Container` | `Container/Scroll`, `Container/Safe Area`, `Container/Padding` | `Frame 345`, `Group 12` |
| **Component** | `Components/<Group>/<Name>` | `Components/Form/Field`, `Components/Navigation/Tab` | `Component 4`, `Button 2` |
| **Component Set** | Trùng tên component, **không** hậu tố | properties: `Type` · `Size` · `State` | `Button Set`, `Buttons` |
| **Component Instance** | Giữ tên component | qualifier chỉ khi thật khác vai trò (`…/Compact`) | `Button Copy`, `Instance 3` |
| **Auto Layout** | Đặt theo vai trò của frame, không nhắc "auto layout" | `Header`, `List`, `Row`, `Toolbar` | `Auto Layout`, `Frame 88` |
| **Text** | `Label` · `Value` · `Title` · `Subtitle` · `Caption` · `Helper` · `Placeholder` · `Unit` · `Count` · `Empty State` | `Label/Name`, `Value/Date` khi 1 khối có nhiều cặp | `Text`, `Text 01`, nội dung thật (`Nguyễn Văn A`) |
| **Icon** | `Icon/<Name>` | trong component: `Leading Icon`, `Trailing Icon` | `Vector`, `Icon 2`, `image 4` |
| **Image** | `Img/<Vai trò>` | `Img/Avatar`, `Img/Thumbnail`, `Img/Cover`, `Img/Illustration` | `image 4`, `Rectangle 7`, `Mask group` |
| **Input** | `Input` | `Input/Search`, `Input/Text Area`, con: `Label`, `Field`, `Helper`, `Error` | `Text field 1`, `Rectangle 20` |
| **Button** | `Button` | `Container`, `Leading Icon`, `Label`, `Trailing Icon`, `Loading Indicator` | `Primary button`, `Button Copy` |
| **Navigation** | `Navigation/<Loại>` | `Navigation/Sidebar`, `Navigation/Tab Bar`, `Navigation/Breadcrumb`, `Navigation/Stepper`, mỗi item `…/Item` | `Menu`, `Nav 1` |
| **Table** | `Table` | `Table/Toolbar`, `Table/Header`, `Table/Header Cell`, `Table/Row`, `Table/Cell`, `Table/Pagination` | `Table 2`, `Cell 14` |
| **Card** | `Card` | `Card/Header`, `Card/Media`, `Card/Body`, `Card/Footer` | `Card Copy`, `Frame 67` |
| **Form** | `Form` | `Form/Section`, `Form/Field`, `Form/Actions`, `Form/Error Summary` | `Form 1`, `Group 9` |
| **Chart** | `Chart` | `Chart/Plot`, `Chart/Axis`, `Chart/Legend`, `Chart/Tooltip` | `Chart 3`, `Group 88` |
| **Overlay** | `Overlay` | `Overlay/Scrim`, `Overlay/Popover`, `Overlay/Tooltip`, `Overlay/Dropdown` | `Layer 2`, `Rectangle 90` |
| **Modal** | `Modal` | `Modal/Header`, `Modal/Body`, `Modal/Footer`, `Modal/Close` | `Dialog 1`, `Frame 300` |
| **Sidebar** | `Sidebar` | `Sidebar/Header`, `Sidebar/Nav`, `Sidebar/Item`, `Sidebar/Footer` | `Menu bar`, `Frame 12` |
| **Header** | `Header` | `Header/Title`, `Header/Back`, `Header/Actions` | `Top bar 1`, `Group 3` |
| **Footer** | `Footer` | `Footer/Actions`, `Footer/Note` | `Bottom`, `Frame 99` |

---

## 4. Cú pháp viết tên

| Ký tự | Nghĩa | Ví dụ |
|---|---|---|
| `PascalCase` / `Title Case` | Tên nhiều từ viết hoa đầu mỗi từ | `Header Cell`, `Leading Icon`, `Empty State` |
| `/` | Phân cấp vai trò, tối đa 3 cấp | `Components/Table/Cell`, `Icon/Chevron Down` |
| `·` (U+00B7) | Qualifier: trạng thái, doc, biến thể instance | `B4 Đặt lịch · Empty`, `Document · Button` |
| `—` (em dash) | Tiêu đề board/trang nghiên cứu | `✔︎ UX Research — Đặt lịch hẹn` |
| `( )` | Chỉ dùng cho tiền tố trạng thái AI ở tầng page/frame | `(AI) ↳ ✅ Button` |
| `01`, `02` | Chỉ khi thứ tự là thông tin thật | `Step 01`, `Column 02` |

Quy tắc:

- **Số chỉ để đếm thật.** `Frame 12` sai vì số thay nghĩa; `Step 03` đúng vì thứ tự là nghĩa.
- **Không dùng số thứ tự để phân biệt sibling cùng vai trò** — hãy dùng instance/clone.
- **Không camelCase, không snake_case, không viết tắt tuỳ tiện** (`Btn`, `Nav br`).
- **Không dấu tiếng Việt trong khoá kỹ thuật** (`Section`, `Header`, code màn `B4`). Tên màn hiển thị được phép tiếng Việt — xem §6.
- **Không emoji trong tên layer con.** Emoji chỉ ở tên page (taxonomy của file) và dấu trạng thái.

---

## 5. Trạng thái: property trước, tên sau

| Tình huống | Cách đặt | Không làm |
|---|---|---|
| Component có nhiều trạng thái | `State=Default/Hover/Pressed/Focus/Disabled` | `Button Hover` là một component riêng |
| Component có nhiều kiểu | `Type=Primary/Secondary`, `Size=Sm/Md/Lg` | nhồi `Primary Large Hover` vào tên component |
| Frame tĩnh cần minh hoạ trạng thái | hậu tố `· <State>` | `B4 Đặt lịch empty state final` |
| Trang tài liệu | `Document · <Component>` | `Document Button new` |
| Board research | `✔︎ UX Research — <Flow>` | `Research 1` |

Nếu Figma hỗ trợ variant properties thì **luôn** dùng property; tên chỉ mô tả **vai trò**, không mô tả trạng thái.

---

## 6. Ngoại lệ có tài liệu (được phép)

| Ngoại lệ | Điều kiện | Ví dụ |
|---|---|---|
| Tên màn tiếng Việt | Frame cấp 1 (màn/board), có **mã ASCII** đứng trước, khớp `ux/sitemap.md` | `B4 Đặt lịch`, `E2 Chi tiết bệnh án` |
| Dấu trạng thái AI | Chỉ trên page/frame, chỉ `✔︎` (xám/tím) hoặc `✕`; **không bao giờ** `✅` | `✔︎ UX Research — Đặt lịch hẹn` |
| Tiền tố `(AI)` | Page do AI mở/sửa | `(AI) ↳ ✅ Button` |
| Taxonomy page của file | Giữ nguyên nhóm/emoji có sẵn khi thêm page mới | `✨ Components`, `↳ ✅ Tabs` |
| Tên do DS của file quy định | File có quy ước riêng đã dùng rộng | `Table/Cell`, `Brand/Primary/600` |
| Layer thư viện ngoài | Không đổi tên bao giờ | `Components/Button` từ library |

Ngoại lệ **không** áp dụng cho: layer con trong màn, section, icon, image, text, container.

---

## 7. Danh sách cấm (audit sẽ chặn)

Tên mặc định / vô nghĩa:

```
Frame <số> · Group <số> · Rectangle <số> · Ellipse <số> · Vector <số>
Line <số> · Polygon <số> · Star <số> · Union · Subtract · Intersect · Exclude
image <số> · Image · Mask group · Component <số> · Instance <số> · Slice
Text · Text <số> · Label 1 · Value 2 · Auto Layout · Layer <số>
```

Cũng bị chặn: tên theo kích thước (`375x812`, `Card 320`), tên theo nội dung người dùng (`Nguyễn Văn A`), tên theo màu (`Blue Box`), tên chứa trạng thái trên component (`Button Hover`), tên trùng giữa sibling khác vai trò.

---

## 8. Rename an toàn

| Thao tác | An toàn? | Lưu ý |
|---|---|---|
| Đổi tên `FRAME` / `TEXT` / `GROUP` / element | ✅ an toàn | Figma lưu theo node id; binding, text override, comment anchor không đổi |
| Đổi tên `COMPONENT` / `COMPONENT_SET` | ⚠️ có tác dụng lan | Mọi instance trong file đổi tên hiển thị theo → báo trước, làm 1 lần |
| Đổi tên **variant property / key trong set** | ❌ dễ phá | Làm sai sẽ mangle tên variant — theo `ds-component-builder` §API trap, không tự làm |
| Đổi tên layer của library ngoài | ❌ cấm | Fork khỏi nguồn, mất cập nhật về sau |
| Đổi tên page user đã duyệt (`✅`) | ❌ cấm | Chỉ user đổi |
| Đổi tên hàng loạt | ⚠️ theo quy trình | snapshot → dry-run → apply → audit lại → báo diff |

Quy trình rename hàng loạt:

1. **Snapshot** tên hiện tại ra JSON (`id · name · type · parent`).
2. **Đề xuất map** `id → tên mới`; không đoán khi không rõ vai trò → ghi `[cần xác nhận]`.
3. **Dry-run** bằng `ui-naming/scripts/rename-apply.js` với `DRY_RUN = true`.
4. **Apply** khi map đã đúng; script tự bỏ qua instance subtree và layer library.
5. **Audit lại** bằng `ui-naming/scripts/audit-naming.js`; báo `trước → sau` theo từng metric.

---

## 9. Truy vết: sitemap ↔ Figma ↔ code

| Nơi | Quy ước | Ví dụ |
|---|---|---|
| `ux/sitemap.md` | `Mã · Tên màn · Template/Instance` | `B4 · Đặt lịch · Template` |
| Figma frame | `<Mã> <Tên màn>` — mã **trùng** sitemap | `B4 Đặt lịch` |
| `ui/screens/<file>.md` | Tiêu đề = tên màn, có mã | `# B4 Đặt lịch` |
| Component DS | `Components/<Group>/<Name>` | `Components/Table/Cell` |
| Code Connect | Tên component khớp tên Figma | `Table/Cell` → `TableCell` |

Không có mã ở frame ⇒ không truy vết được từ sitemap ra Figma ⇒ **lỗi major** khi audit.

---

## 10. Đo & ngưỡng

Chạy `ui-naming/scripts/audit-naming.js` (dán body vào `use_figma`) để lấy số liệu thô. Script chỉ kiểm `screenCodeCoverage` khi scope là **một frame màn** hoặc khi bật `CHECK_SCREEN_CODES = true` (page màn hình); page DS/doc/research trả `null` thay vì báo sai.

| Metric | Công thức | Ngưỡng |
|---|---|---|
| `defaultNameRate` | node tên mặc định / node không nằm trong instance | **0%** |
| `screenCodeCoverage` | frame cấp 1 có `<Code> ` khớp sitemap / tổng frame cấp 1 | **100%** |
| `componentPathCoverage` | `COMPONENT`/`COMPONENT_SET` có `/` / tổng | **100%** |
| `siblingDuplicateRate` | nhóm sibling trùng tên khác vai trò / tổng nhóm sibling | **0** |
| `stateInLayerName` | component có `Hover/Active/Disabled…` trong tên | **0** |
| `foreignRenamed` | layer library bị đổi tên | **0** |
| `docFrameConvention` | frame doc đúng `Document · <Component>` | **100%** |

Severity khi audit:

| Mức | Ví dụ |
|---|---|
| **blocker** | đổi tên layer library; đổi tên page user đã `✅`; mangle tên variant |
| **major** | frame màn thiếu mã; component không có path; tên mặc định ở tầng 1–2 |
| **minor** | tên mặc định sâu trong component; sai Title Case; sibling trùng tên |
| **nit** | lệch style nhẹ (`Trailing icon` thay vì `Trailing Icon`) |

---

## 11. Checklist trước khi báo xong

- [ ] Mọi layer mới có tên theo vai trò; **0** tên mặc định ngoài instance.
- [ ] Frame màn có `<Code> <Tên>` khớp `ux/sitemap.md`; trạng thái dùng `· <State>`.
- [ ] `COMPONENT`/`COMPONENT_SET` có path `Components/<Group>/<Name>`; trạng thái nằm trong property, không trong tên.
- [ ] Section/Container/Header/Footer/Text/Icon/Image đúng từ vựng §3, không có layer dư thừa cùng vai trò.
- [ ] Không đổi tên layer thư viện ngoài, không đổi tên page user đã `✅`.
- [ ] Đã chạy `audit-naming.js` và ghi `trước → sau` cho 3 metric chính (`defaultNameRate`, `screenCodeCoverage`, `componentPathCoverage`).
- [ ] Nếu có rename hàng loạt: đã snapshot + dry-run + báo diff.

Không tick được thì **chưa xong** — không báo hoàn thành dựa trên cảm nhận.
