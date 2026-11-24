---
name: Design Router
description: Bản đồ chọn skill thiết kế: đọc trước để biết dùng skill nào (ds-*, ui-*, ux-*, figma-designer) và luật phạm vi Design System.
---

# Design — bản đồ skill

Đọc file này **trước**, rồi mở đúng 1–2 file cần dùng. Không đọc hết cả 6.

---

## Luật phạm vi — đọc trước mọi thứ

> **Design System của file thắng skill.** Skill chỉ có thẩm quyền khi file **chưa có** DS, hoặc DS **thiếu** đúng thứ đang cần.

Lý do: `.opencode/skills/ui-design/figma-designer/SKILL.md` mô tả một hệ token/thang chữ **độc lập** (Tailwind scale, collection `Core Colors`/`Color System`, `spacing/75`, `radius/16`…). Nếu áp nó lên một file đã có DS riêng (`Radius/md`, `Status/Success/Text`, line-height theo công thức…) thì sẽ sinh ra token thứ hai không tương thích — đúng loại lỗi khó gỡ nhất.

### Cách nhận biết file đã có DS chưa (làm trước khi thiết kế)

| Dấu hiệu | Đã có DS khi… |
|---|---|
| Variable collections | Có ≥1 collection, và có semantic token (không chỉ primitive) |
| Text styles | Có style đặt tên theo bậc (`Body/…`, `Heading/…`, `Button/…`) |
| Component library | Có component set tái sử dụng (Button, Input, Table Cell…) |
| Trang quy chuẩn | Có page kiểu `Foundations`, `Guildeline UI`, `Design System` |

Kiểm tra bằng API, đừng đoán:
```js
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const styles = await figma.getLocalTextStylesAsync();
figma.currentPage.findAll(n => n.type === 'COMPONENT_SET').length;
```

### Bốn tình huống và cách xử lý

| Tình huống | Theo ai | Làm gì |
|---|---|---|
| **File có DS, đủ** | **DS của file** (100%) | Chỉ dùng token/style/component có sẵn. `figma-designer` chỉ còn phần *trình bày*: Layout, Copy, Icons, Contrast, Motion, File hygiene. |
| **File có DS, thiếu một phần** (không có dark mode, thiếu bậc size, thiếu token trạng thái…) | **DS của file**, phần thiếu bổ sung | Bổ sung theo phương pháp `ds-*` (ưu tiên) hoặc theo `figma-designer` nếu DS hoàn toàn chưa có khái niệm đó. **Đặt tên, alias, mode theo đúng DS hiện có** và ghi chú lại chỗ đã thêm. |
| **File chưa có DS** | `figma-designer` | Dựng foundations theo nó (collections + text styles + 2 lớp màu), **rồi coi đó là DS của file**. Từ bước này, mọi việc bảo trì đi theo `ds-*`. |
| **File có 2 DS xung đột** (thư viện ngoài + DS nội bộ) | DS của file đang thiết kế | Không trộn token của hai hệ. Cái còn lại chỉ dùng khi được yêu cầu rõ. |

### Hệ quả cho từng file

- `.opencode/skills/ui-design/figma-designer/SKILL.md` — **nguồn khởi tạo** cho file chưa có DS, và **nguồn trình bày** (layout, copy, icon, motion) cho mọi file. Các mục `Typography`, `Spacing`, `Corner radius`, `Color` của nó **mất thẩm quyền** khi file đã có DS.
- `ds-*` — **luật bảo trì** DS: kiến trúc component, 4 collection, công thức typography, dark mode. Khi file đã có DS thì đây là chuẩn để *sửa* DS đó, không phải để thay bằng hệ khác.

---

## Cấu trúc thư mục

```
.opencode/skills/                      ← chia 3 nhóm; ID = tên thư mục cuối (nhóm không tính vào ID)
├── design-router/SKILL.md             ← file này: chọn skill nào, khi nào (cấp cao nhất)
├── design-system/                     ← nhóm Design System (token, component, theme, typography, doc)
│   ├── ds-component-builder/SKILL.md
│   ├── ds-component-documentation/
│   │   ├── SKILL.md
│   │   ├── scripts/                   (doc_tool.py, figma_bridge.py)
│   │   └── references/                (content-schema.md, content-button.example.json)
│   ├── ds-dark-mode/SKILL.md
│   ├── ds-rebrand/SKILL.md
│   ├── ds-token-builder/SKILL.md
│   ├── ds-typography/SKILL.md
│   └── references/                    ← chuẩn dùng chung, KHÔNG phải skill (không có SKILL.md)
│       └── contrast-adaptive-color.md (3 nhóm nền · adaptive color · variable-first)
├── ui-design/                         ← nhóm UI Design (dựng màn, dựng thành phần giao diện)
│   ├── figma-designer/SKILL.md        ← skill bổ trợ, cài ngoài
│   └── ui-data-table/SKILL.md
└── ux-design/                         ← nhóm UX Design (luồng, sơ đồ quyết định)
    └── flows-figmadesign/
        ├── SKILL.md
        ├── scripts/                   (mermaid2figma.py, render.py, …)
        └── references/                (flowchart.md, troubleshooting.md)
```

**Quy ước**

| Dấu hiệu | Ý nghĩa |
|---|---|
| Tiền tố `ds-` | Nhóm **Design System**. Luôn nằm trong `.opencode/skills/design-system/` với ID bắt đầu bằng `ds-`. |
| Tiền tố `ui-` | Nhóm **UI Design** (dựng màn, dựng thành phần giao diện). Luôn nằm trong `.opencode/skills/ui-design/`, ID bắt đầu bằng `ui-`. |
| Tiền tố `ux-` | Nhóm **UX Design** (luồng màn hình, sơ đồ quyết định, trạng thái). Luôn nằm trong `.opencode/skills/ux-design/`, ID bắt đầu bằng `ux-`. |
| Folder asset (`…/ux-design/flows-figmadesign/scripts|references/`) | Script + reference nằm **bên trong** thư mục skill, cạnh `SKILL.md`; không tính là skill riêng. |
| Skill `figma-designer` | Skill **bổ trợ** cho việc thao tác trong Figma (cài từ ngoài, không do mình viết). |
| `design-router` | Chỉ để định tuyến. Nằm ở cấp cao nhất, **không** chứa nội dung chuyên môn. |
| Cấu trúc | Mỗi skill = `.opencode/skills/<nhóm>/<id>/SKILL.md` + frontmatter `name`/`description`. Nhóm là thư mục trung gian, **không** tính vào ID skill. |

## Danh mục + đường dẫn + khi nào dùng

| Đường dẫn | Nhóm | Dùng khi |
|---|---|---|
| `.opencode/skills/design-system/ds-rebrand/SKILL.md` | Design System | **Rebrand DS từ `my-design-system`**: audit DS gốc → phân tích nhận diện → design direction → mapping color/typography/light-dark → phân loại component Inherit/Restyle/Extend/Create → dựng `design-systems/projects/<slug>/` → nghiệm thu bằng số. Dùng khi dự án cần DS thương hiệu riêng mà không sửa DS gốc. |
| `.opencode/skills/design-system/ds-component-builder/SKILL.md` | Design System | Tạo/sửa **một component**: audit, phân loại, anatomy, variant, component property, auto layout, validate. Component không co giãn đúng, lớp con không `FILL`, layout nhảy khi resize, cần gộp component trùng. |
| `.opencode/skills/design-system/ds-token-builder/SKILL.md` | Design System | **Biến/variable**: gộp về 4 collection, alias, rebind toàn file, bind/unbind variable vào text style, đổi tên biến, đổi mode, xoá collection cũ, node hardcode hex. |
| `.opencode/skills/design-system/ds-dark-mode/SKILL.md` | Design System | **Dark mode**: token nào cần value dark, công thức suy ra từ ramp, ngưỡng contrast, audit + ảnh chứng minh. Dùng trước khi ship component mới có màu. |
| `.opencode/skills/design-system/ds-typography/SKILL.md` | Design System | **Con số typography**: bậc size, công thức line-height, tracking, gap title↔body. Khi size lẻ, line-height tự chọn, title sát body. |
| `.opencode/skills/design-system/ds-component-documentation/SKILL.md` | Design System | **Trang tài liệu cho 1 component**: điền template doc (Description · thư viện variant thật · kích thước · luật cho AI), sửa block ↔ Type, matrix State sai, thêm section size, viết Usage Guidelines for AI. Kèm `doc_tool.py` (audit · plan · fill). |
| `.opencode/skills/ui-design/ui-data-table/SKILL.md` | UI Design | Dựng/sửa **bảng dữ liệu**: kiến trúc `Table/Cell` · `Header Cell` · `Pagination`, khung FILL, nền theo row, căn chỉnh text/số/action, 4 kiểu lọc, chip `Tag`, phân trang, chi tiết bằng drawer, checklist kiểm tra. |
| `.opencode/skills/ux-design/flows-figmadesign/SKILL.md` | UX Design | **Nối luồng màn hình trong file Figma Design**: Mermaid → frame/text style/vector arrow thật (không FigJam). Dùng khi cần trả lời "màn A action gì thì sang màn B", có nhánh `<Điều kiện>` Yes/No, back-edge, subgraph. Script: `.opencode/skills/ux-design/flows-figmadesign/scripts/mermaid2figma.py`. |
| `.opencode/skills/ui-design/figma-designer/SKILL.md` | Figma (bổ trợ) | **Dựng UI trong Figma**: màn hình, landing, mockup, dashboard. Đọc **trước mọi lần gọi `use_figma`**. Có 2 vai trò: (a) **khởi tạo** foundations khi file **chưa có DS**; (b) **trình bày** (Layout, Copy, Icons, Contrast, Motion) cho mọi file. Token/thang chữ của nó **không** thay DS đã có — xem §Luật phạm vi. |

### Từ khoá nhận diện nhanh

| Nghe thấy | Mở file |
|---|---|
| "tạo component", "thêm variant", "component property", "instance", "auto layout", "FILL", "responsive" | `.opencode/skills/design-system/ds-component-builder/SKILL.md` |
| "rebrand", "đổi nhận diện", "DS riêng cho dự án", "mapping token", "thương hiệu mới", "derived from my-design-system" | `.opencode/skills/design-system/ds-rebrand/SKILL.md` |
| "variable", "collection", "alias", "mode", "bind", "rebind", "migrate token", "text style" | `.opencode/skills/design-system/ds-token-builder/SKILL.md` |
| "dark mode", "theme tối", "elevation" | `.opencode/skills/design-system/ds-dark-mode/SKILL.md` |
| "contrast", "tương phản", "WCAG", "đổi brand color", "đổi primary", "foreground trên nền brand", "màu chữ trên primary" | `.opencode/skills/design-system/references/contrast-adaptive-color.md` |
| "comment figma", "cmt", "sửa theo comment", "dấu check", "✅", "✔︎" | `.opencode/skills/design-system/references/figma-comment-workflow.md` |
| "size chữ", "line-height", "tracking", "letter-spacing", "type scale" | `.opencode/skills/design-system/ds-typography/SKILL.md` |
| "tài liệu component", "doc template", "thư viện variant", "Usage Guidelines for AI", "điền content cho template", "luật cho AI" | `.opencode/skills/design-system/ds-component-documentation/SKILL.md` |
| "dựng màn", "thiết kế page", "mockup", "redesign", link `figma.com/file/…` | `.opencode/skills/ui-design/figma-designer/SKILL.md` |
| "bảng", "table", "danh sách bản ghi", "lọc", "phân trang", "dòng tổng", "cột số" | `.opencode/skills/ui-design/ui-data-table/SKILL.md` |
| "flow", "nối flow", "luồng", "sơ đồ màn hình", "màn A sang màn B", "điều kiện Yes/No", "mermaid", "state machine" | `.opencode/skills/ux-design/flows-figmadesign/SKILL.md` |

## Ranh giới sở hữu (tránh làm sai thẩm quyền)

| Câu hỏi | File trả lời |
|---|---|
| Con số nào tồn tại? (size, line-height, tracking, gap) | `.opencode/skills/design-system/ds-typography/SKILL.md` |
| Biến nào tồn tại, tên gì, bind vào đâu, mode nào? | `.opencode/skills/design-system/ds-token-builder/SKILL.md` |
| Value **dark** của từng token là bao nhiêu, vì sao? | `.opencode/skills/design-system/ds-dark-mode/SKILL.md` |
| Cặp màu này có đạt tương phản không? Đổi Primary/Brand thì phải cập nhật variable nào? | `.opencode/skills/design-system/references/contrast-adaptive-color.md` |
| Comment này yêu cầu gì, ai sửa, đánh dấu thế nào, đã xử lý chưa? | `.opencode/skills/design-system/references/figma-comment-workflow.md` |
| Component gồm lớp nào, variant/property nào, có nên tách? | `.opencode/skills/design-system/ds-component-builder/SKILL.md` |
| Trang tài liệu của component viết gì, thư viện variant lắp ra sao, AI bị cấm làm gì? | `.opencode/skills/design-system/ds-component-documentation/SKILL.md` |
| Bảng dữ liệu lắp thế nào cho đúng: khung, cột FILL, căn chỉnh, action, lọc, phân trang? | `.opencode/skills/ui-design/ui-data-table/SKILL.md` |
| Luồng đi từ màn nào sang màn nào, action nào, điều kiện rẽ nhánh ra sao? | `.opencode/skills/ux-design/flows-figmadesign/SKILL.md` |
| Trong file cụ thể này dùng token/value nào, thứ tự dựng màn, luật trình bày? | **File đó** (Design System của file). Nếu file chưa có DS → `.opencode/skills/ui-design/figma-designer/SKILL.md` |

Khi hai file đụng nhau: **DS của file đang thiết kế thắng cả hai.** Nếu file chưa có DS: **phương pháp** lấy từ `ds-*`, **giá trị khởi tạo + cách trình bày** lấy từ `.opencode/skills/ui-design/figma-designer/SKILL.md`.
Ví dụ: `ds-typography.md` cho công thức line-height; `figma-designer.md` cho bộ giá trị dùng khi file trắng.

## Thứ tự chuẩn khi làm việc lớn

1. Đọc `Design.md` (file này) → xác định **file đã có DS chưa** (§Luật phạm vi), rồi chọn skill.
2. Đụng tới Figma → `.opencode/skills/ui-design/figma-designer/SKILL.md` trước (luật thi công; token reference chỉ dùng khi file trắng).
2b. Dự án cần **DS mang thương hiệu riêng** → `.opencode/skills/design-system/ds-rebrand/SKILL.md` trước khi dựng UI (làm xong token/component mới sang bước 3).
3. Tạo/sửa component → `.opencode/skills/design-system/ds-component-builder/SKILL.md`.
3b. Trang tài liệu của component (template doc, luật cho AI) → `.opencode/skills/design-system/ds-component-documentation/SKILL.md`.
3c. Bảng dữ liệu (kể cả sửa bảng có sẵn) → `.opencode/skills/ui-design/ui-data-table/SKILL.md` — checklist của nó là điều kiện báo xong.
4. Tạo/sửa biến hoặc bind → `.opencode/skills/design-system/ds-token-builder/SKILL.md` (sau khi lấy số từ `ds-typography.md`).
5. Có màu → kiểm tra **bắt buộc** theo `.opencode/skills/design-system/references/contrast-adaptive-color.md` (3 nhóm nền · 5 state · bảng Background/Foreground/Ratio), rồi tới `.opencode/skills/design-system/ds-dark-mode/SKILL.md` cho value dark. Đổi Primary/Brand → chạy luôn mục **Adaptive Color** của file chuẩn, không chờ được nhắc.
6. Chạy **checklist** cuối (các) file đã dùng. Không tick được thì chưa xong.

## Luật chung, áp dụng cho mọi file

- **Inspect trước, tạo sau.** Không dựng mới khi file đã có thứ tương đương.
- **Reuse trước, rebuild sau.** Clone/instance component có sẵn, không vẽ lại bằng frame tay.
- **Token, không hex.** Màu/radius/spacing/size phải là variable hoặc text style.
- **Contrast trước, màu sau.** Mọi cặp màu tạo/sửa phải qua `.opencode/skills/design-system/references/contrast-adaptive-color.md` (3 nhóm nền · 5 state). Đổi Primary/Brand → tự chạy mục **Adaptive Color**, không chờ người dùng nhắc kiểm contrast.
- **Variant thay cho overlay.** Muốn trạng thái khác thì đổi variant/property của component, không chồng layer tuyệt đối lên instance.
- **Auto layout thay cho toạ độ tay.** Cha quyết định, con `FILL`/`HUG`; đúng **một** lớp co giãn mỗi trục.
- **Đặt tên theo nghĩa.** `Header Cell`, `RowsInfo`, `grid-border` — không `Frame 123`, `Rectangle 45`.
- **Không báo "xong" khi chưa verify.** Verify = script đếm được + ảnh chụp/giá trị đo được.

## Khi nào KHÔNG dùng thư mục này

- Viết code sản phẩm (React/Vue/CSS) → skill frontend.
- Motion/prototype animation → skill motion riêng.
- Sinh ảnh minh hoạ, icon set mới → skill illustration/icon.

## Bảo trì

- Thêm skill cùng nhóm Design System: tạo `.opencode/skills/design-system/ds-<tên>/SKILL.md` + thêm 1 dòng vào bảng danh mục.
- Thêm skill bổ trợ ngoài: tạo `.opencode/skills/<nhóm>/<tên>/SKILL.md` + thêm 1 dòng.
- Đầu mỗi file luôn có `> **Đường dẫn:** … · **Nhóm:** … · **Tên gốc:** …` để đối chiếu.
- Đổi tên/ di chuyển file → cập nhật lại `Design.md` ngay trong cùng lần sửa.
- **Chuẩn dùng chung không phải skill:** file trong `design-system/references/` (ví dụ `contrast-adaptive-color.md`) không có `SKILL.md`, không tính vào danh mục, nhưng phải được **trỏ tới** từ mọi skill liên quan — không chép nội dung sang từng skill.
