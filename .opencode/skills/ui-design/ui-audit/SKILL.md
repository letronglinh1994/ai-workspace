---
name: UI Audit
description: Audit UI trong Figma theo 3 chế độ — màn hình/page (hierarchy, spacing, typography, instance, states, contrast 3 nền, light/dark), DS health (token, alias, mode, legacy, variant thừa) và doc audit (so trang tài liệu với template chuẩn). Đo bằng use_figma, chấm 25 điểm + severity, ghi báo cáo review; không sửa thiết kế.
---

# UI Audit — audit màn hình & Design System

> **Dùng khi:** cần đánh giá một màn hình/page đã thiết kế, hoặc kiểm tra sức khoẻ Design System trước khi ship.
> **Không dùng cho:** research đối thủ (→ `ux-app-audit`), dựng/sửa UI (→ `figma-designer`, `ui-wireframe`), sửa token/component (→ `ds-token-builder`, `ds-component-builder`).

**Vai trò:** skill này là **phương pháp + thang đo + mẫu báo cáo**. Người thực thi là agent `qa-ux-ui-audit` (hoặc agent được giao), chỉ ghi file trong `projects/<slug>/review/`.

---

## 1. Nguyên tắc bất biến

1. **Đo, không đoán.** Mọi kết luận phải có số: node id, tỉ lệ %, contrast ratio, px. Không có số → ghi `[cần đo]`.
2. **DS của file thắng skill.** Token/thang đúng là token/thang có trong file, không phải trong `figma-designer`.
3. **Không sửa.** Audit chỉ đọc + ghi báo cáo. Muốn sửa → mở task riêng cho `ui-designer` / `ui-design-system`.
4. **Mỗi lỗi phải trỏ được tới node.** `page · node id · tên layer`; không nhận xét chung chung.
5. **Không trùng chủ sở hữu.** Ngưỡng contrast lấy từ `../design-system/references/contrast-adaptive-color.md`; dark mode lấy `ds-dark-mode`; token/alias lấy `ds-token-builder`. Skill này **không** định nghĩa lại.
6. **Không bịa khuyến nghị.** Đề xuất phải là bước sửa tối thiểu, đúng DS, không "redesign lại cho đẹp".

---

## 2. Ba chế độ

| Chế độ | Input | Câu hỏi trả lời | Output |
|---|---|---|---|
| **A — Screen audit** | link Figma có `node-id` (frame/page) | Màn này có ship được không? Sai chỗ nào, nặng bao nhiêu? | `review/ui-audit-<YYYY-MM-DD>.md` |
| **B — DS health check** | fileKey | Design System còn sạch không? Token/alias/mode/doc có lệch? | `review/ds-health-<YYYY-MM-DD>.md` |
| **C — Doc audit** | doc page + template node id | Trang tài liệu có đúng template không? Khổ, section, block, instance, số đo? | `review/doc-audit-<YYYY-MM-DD>.md` |

Chạy được cả ba trong một phiên: DS health trước (nếu phát hiện lỗi gốc), doc audit khi user comment về tài liệu, screen audit sau.

---

## 3. Quy trình

### Bước 0 — Chốt phạm vi (bắt buộc, 3 dòng)
```
Mode: A (screen) / B (DS health)
Scope: fileKey · page · node id (hoặc "toàn file")
Chuẩn đối chiếu: DS nào · template/doc chuẩn (node id) · ngưỡng nào
```
Thiếu `node-id` hoặc không xác định được DS → hỏi, không tự chọn.

### Bước 1 — Inventory trước khi chấm
- Liệt kê con trực tiếp của frame: `id · tên · type · w×h · layoutMode`.
- Đếm: tổng node, instance, component set, text, frame có auto layout.
- Xác định vùng "ngoài phạm vi" (chart vẽ tay, ảnh minh hoạ) để không tính lỗi sai.

### Bước 2 — Chạy script đo
Dán body trong `scripts/audit-screen.js` (chế độ A) hoặc `scripts/audit-ds.js` (chế độ B) vào `use_figma` và `return` object kết quả. Không tự viết lại phép đo bằng mắt.

Script trả về số liệu thô; **kết luận vẫn do bạn** — script không biết đâu là "đúng thiết kế".

### Bước 3 — Chấm điểm
Theo `references/audit-rubric.md`: 5 nhóm × 0–5 điểm = 25, cộng severity cho từng lỗi. Điểm không thay thế severity.

### Bước 4 — Báo cáo
Dùng đúng mẫu §5. Sắp lỗi theo severity, không theo thứ tự phát hiện.

### Bước 5 — Bàn giao
Mỗi lỗi ghi **owner** (`ui-designer` / `ui-design-system` / `ui-motion-designer`) để `pm-orchestrator` route. Không tự tạo task trong Figma comment trừ khi user yêu cầu (khi đó dùng `figma-comment-workflow.md`).

---

## 4. Nội dung kiểm

### 4.1 Screen audit

| Nhóm | Kiểm gì | Cách đo |
|---|---|---|
| **Structure** | một primary action; thứ bậc khối rõ; không frame rỗng; không layer tên `Frame 123` | đếm frame rỗng, đọc tên layer, đếm button Primary |
| **Naming** | theo `.opencode/skills/design-system/references/layer-naming.md`: 0 tên mặc định ngoài instance; frame màn có `<Code>` khớp sitemap; component có path `Components/<Group>/<Name>`; sibling không trùng tên khác vai trò; trạng thái dùng property | `ui-naming/scripts/audit-naming.js` → `defaultNameRate`, `screenCodeCoverage`, `componentPathCoverage` |
| **Layout** | padding/gap theo token; không overflow; cột FILL đúng; align theo trục | so padding với token; cộng chiều cao con vs frame |
| **Typography** | 100% text có `textStyleId`; size theo scale của file; ≤ 3 bậc trong 1 khối | đếm text thiếu style bằng `.opencode/skills/ui-design/figma-designer/scripts/audit-text-styles.js` (`INCLUDE_INSTANCES = true`); liệt kê size lạ |
| **Component** | instance ratio; không vẽ tay thứ đã có component; không override fill trong instance | `instance / tổng node`, đếm fill thô trong instance |
| **Root fix** | lỗi style/token được chữa ở **component gốc** hay chỉ ở instance; master còn lỗi không | `.opencode/skills/design-system/ds-component-builder/scripts/audit-master-inheritance.js` (`CREATE_TEST_INSTANCE = true`) → master `unstyled`, override loại (a), kết quả instance mới vs master. Master còn lỗi **hoặc** override loại (a) > 0 = **blocker**, kể cả khi màn hình trông đúng |
| **States** | default/hover/active/focus/disabled/empty/loading/error (theo loại) | kiểm sự tồn tại của variant, không chỉ nhìn ảnh |
| **Color & contrast** | 3 nhóm nền × 5 state, theo `contrast-adaptive-color.md` | bảng `Background · Foreground · Ratio · Expected · Result` |
| **Light/Dark** | cả 2 mode render đúng; không có màu copy từ light | so token 2 mode, tìm giá trị trùng |
| **Content** | copy thật, không `Label/Text/Lorem`; số/ngày đúng định dạng; tiếng Việt đủ dấu | regex placeholder + đọc text |
| **Accessibility** | vùng chạm ≥ 40×40 (bậc `Button` Medium của DS; hành động chính 48); focus ring thấy được; không truyền đạt chỉ bằng màu | đo w×h của node tương tác |

### 4.2 DS health

| Nhóm | Kiểm gì |
|---|---|
| **Token** | 4 collection đúng kiến trúc; semantic là alias, không hex; 0 primitive bind trực tiếp vào node UI |
| **Mode** | mọi semantic có giá trị Light + Dark; 0 cặp trùng giá trị giữa 2 mode (trừ on-solid/overlay) |
| **Trùng chức năng** | token cùng vai trò khác tên (ví dụ `Brand/Primary` vs `Brand/Default`) |
| **Legacy** | token/ramp còn tên thương hiệu cũ hoặc nằm ngoài thang |
| **Typography** | mọi text style bind đủ 5 field; size/line-height theo công thức `ds-typography` |
| **Component** | variant thừa (khác tên nhưng render giống); set thiếu state; property trùng nghĩa |
| **Master hygiene** | master 0 text rời, 0 fill thô; instance mang override paint/style **có lý do** (dữ liệu riêng), không phải để vá master — đo bằng `.opencode/skills/design-system/ds-component-builder/scripts/audit-master-inheritance.js` + `audit-text-styles.js`; override loại (a) > 0 hoặc instance mới từ master không khớp = blocker |
| **Documentation** | page có `≈` tài liệu khớp component hiện tại (số variant, token đã đổi) |

### 4.3 Doc audit (khi user comment "tài liệu không đúng quy chuẩn")

Audit trang tài liệu **so với trang mẫu đã được duyệt**, không so với cảm nhận:

| Kiểm | Cách đo | Fail khi |
|---|---|---|
| Template provenance | doc có ghi template node id không; khổ frame | không nêu template, hoặc khổ lệch (vd 1100 thay vì 1950) |
| Section order & count | so danh sách section với template | thiếu/thừa section, đổi thứ tự |
| Block count | số block vs số `Type`/`Size` của component | thiếu block cho Type mới |
| Instance thật | số instance + variant phủ `x/y` | copy default variant, hoặc 0 instance |
| Text style | text thiếu `textStyleId` (kể cả text trong component master; instance chỉ bị tính khi override làm mất style) | > 0 = blocker |
| Sửa ở gốc | lỗi style/fill nằm ở master hay chỉ được vá trên instance | master còn lỗi, **hoặc** override loại (a) > 0, **hoặc** instance mới tạo từ master không khớp — đều là blocker |
| Placeholder | `[AI viết content]`, `Label`, `Text` | còn placeholder |
| Dark twin | có frame `· Dark` + pin mode | thiếu, hoặc chỉ đổi màu nền |
| Số đo | size/hex đọc từ component/token | số bịa, hoặc lệch token hiện tại |
| Page marker | `(AI) …` sau khi AI sửa | AI tự đặt `✅` |

**Chuẩn đối chiếu (mode C):** `.opencode/skills/design-system/references/doc-page-structure.md` — khung 1950 · 6 tên section · grid · bậc chữ · sitemap 3 section (`Overview`/`Modules`/`Diagram`) · cấp màn hình (cấp 1 = tab bottom nav) · checklist 11 điểm ở §8. Số liệu sitemap đối chiếu `projects/<slug>/ux/sitemap-metrics.md`, **không** đối chiếu ảnh chụp hay trí nhớ.

Chạy `scripts/audit-doc.js` với `DOC_ID` + `TEMPLATE_ID` để lấy diff cấu trúc.

### 4.4 Regression từ comment thật — luôn kiểm 6 điểm này

Rút từ các comment đã phải sửa trên file thật; lỗi nào lặp lại thì audit phải bắt được:

| Comment gốc | Lớp lỗi | Kiểm ở đâu |
|---|---|---|
| "BG segment sai màu brand" | token Dark còn hex thương hiệu cũ (`#FDBD06`) | DS health: `semanticRawInsteadOfAlias` + quét hex ngoài ramp |
| "active cần 2 loại, secondary active là đen" | thiếu **trục variant theo ý định thiết kế**, không chỉ theo variant có sẵn | Screen/component: mỗi `Type` có state riêng khi thiết kế phân biệt màu |
| "background không phải màu xanh" | alias nhảy thẳng primitive → Dark không đổi bậc | DS health: `primitiveBindings`; component: fill của instance resolve đúng semantic |
| "chữ trong button phải trắng" | foreground trên nền solid không phải on-brand | Contrast: cặp chữ/nền từng state, cả 2 mode |
| "tài liệu không đúng quy chuẩn" (5 page) | dựng doc không theo template, khổ 1100, bịa số | §4.3 + `audit-doc.js` |
| "chỗ này tạm thời chưa làm" | agent làm việc user đã hoãn | Scope: comment `chưa làm` / `để sau` → **không** tính là lỗi, không sửa |

Quy tắc: gặp lại một lớp lỗi đã có comment → ghi **`regression`** trong bảng lỗi và nêu comment id gốc.

---

## 5. Mẫu báo cáo

```md
# UI Audit — <tên màn/DS> · <YYYY-MM-DD>

Mode: A / B / C · Scope: <fileKey · page · node> · DS: <id> · Chuẩn: <node id template>
Điểm: <x>/25 · Verdict: PASS / PASS có điều kiện / FAIL

## 1. Kết luận
<2 câu: ship được không, vì sao>

## 2. Bảng lỗi (theo severity)

| # | Mức | Nhóm | Page · Node | Vấn đề | Số đo | Đề xuất | Owner |
|---|---|---|---|---|---|---|---|
| 1 | blocker | Contrast | `2035:2186` · `8319:321` | chữ trắng trên #018F4D | 4.17:1 < 4.5 | nền bậc 600 hoặc tăng cỡ chữ | design-system |

## 3. Điểm theo nhóm
| Nhóm | Điểm | Ghi chú |
|---|---|---|

## 4. Điểm tốt (giữ nguyên)
- …

## 5. Việc phải làm trước khi ship
1. …

## 6. Ngoài phạm vi / chưa đo được
- …
```

Severity: `blocker` (không ship) · `major` (sai rõ) · `minor` (nên sửa) · `nit` (tuỳ). Định nghĩa chi tiết trong rubric.

---

## 6. Quality gate

- [ ] Có inventory + số node/instance/text trước khi chấm.
- [ ] Mọi lỗi có node id + số đo, không có câu "có vẻ", "hơi".
- [ ] Contrast đo trên cặp đã resolve, đủ 3 nhóm nền nếu màn có nền brand.
- [ ] Đã kiểm cả Light và Dark (nếu file có dark).
- [ ] Không lỗi nào thuộc loại "ngoài phạm vi" bị tính là lỗi.
- [ ] Mỗi lỗi có owner + đề xuất tối thiểu.
- [ ] Verdict khớp bảng lỗi (có blocker thì không thể PASS).
- [ ] Naming: đã chạy `ui-naming/scripts/audit-naming.js`; lỗi naming ghi theo severity §10 của `layer-naming.md` (đổi tên layer library / page `✅` = blocker).
- [ ] Báo cáo ghi đúng `projects/<slug>/review/`.

---

## 7. Ranh giới sở hữu

| Câu hỏi | Nơi trả lời |
|---|---|
| Ngưỡng contrast, 3 nhóm nền, adaptive color | `design-system/references/contrast-adaptive-color.md` |
| Value dark của token, audit script dark | `ds-dark-mode` |
| Token/alias/mode/rebind | `ds-token-builder` |
| Component anatomy/variant/property | `ds-component-builder` |
| Chuẩn tài liệu component | `ds-component-documentation` |
| Tên lỗi usability, map heuristic → nhóm điểm | `references/usability-heuristics.md` |
| Touch target, focus, zoom, screen reader | `references/a11y-checklist.md` |
| Tên layer/màn/section/component, danh sách tên cấm, severity naming | `design-system/references/layer-naming.md` (cách dùng: `ui-design/ui-naming`) |
| Research đối thủ, chấm điểm MVP | `ux-app-audit` |
| **Cách audit màn hình + DS, thang điểm, mẫu báo cáo** | **file này** |

Không chép lại bảng ngưỡng hay công thức của các file trên; chỉ trỏ.

## 8. Script

- `scripts/audit-screen.js` — body JS dán vào `use_figma`, trả metrics của 1 frame.
- `scripts/audit-ds.js` — body JS dán vào `use_figma`, trả metrics toàn file.
- `scripts/audit-doc.js` — body JS so 1 trang tài liệu với trang mẫu (khổ, section, block, instance, text style, dark twin).
