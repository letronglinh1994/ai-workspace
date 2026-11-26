# Điều phối workflow UX/UI

Áp dụng cho agent `pm-orchestrator` khi chạy `workflows/ux-ui/workflow.json`.

## 0. Cổng vào — mọi prompt đi qua pm-orchestrator

Không có ngoại lệ kiểu "việc nhỏ thì gọi thẳng agent". Mọi prompt người dùng nhập vào workspace đều dừng ở node `intake` (`pm-orchestrator`) trước khi bất kỳ file nào bị sửa.

### 0.1 Phân loại (bắt buộc ghi vào run state / `decisions.md`)

| Nhánh | Dấu hiệu | Xử lý |
|---|---|---|
| A. Dự án mới | Chưa có `projects/<slug>/` hoặc request mô tả sản phẩm/tính năng mới | `intake` → `setup` → chạy đủ workflow |
| B. Chạy tiếp dự án | Đã có `projects/<slug>/review/run-*.md`; user nói "tiếp", "làm bước sau" | Đọc run state → vào đúng node đang dở; không chạy lại node đã PASS |
| C. Một deliverable trong dự án có sẵn | Chỉ tạo/sửa 1 file thuộc một phase (vd. `ux/flows.md`) | Vào thẳng node sở hữu, vẫn qua review + gate của phase đó |
| D. Việc ngoài 7 phase | Sửa 1 component, tra cứu, chỉnh tài liệu nhỏ, hỏi đáp | Orchestrator giao đúng 1 agent kèm phạm vi; ghi `decisions.md` là "ngoài workflow"; không giả vờ chạy gate |
| E. Comment Figma | User yêu cầu xử lý comment | Chuyển `pm-figma-comment-orchestrator` (luồng riêng) |

### 0.2 Trước khi giao việc, orchestrator phải

1. Xác định `slug` và trạng thái dự án (đã có run state chưa).
2. Phân loại A–E; không phân loại được → hỏi, tối đa 3 câu.
3. Chốt phạm vi: file nào được sửa, file nào không.
4. Chọn agent theo `registry.json`; agent/skill không tồn tại → báo thiếu, không tự làm thay.
5. Ghi 1 dòng vào `projects/<slug>/decisions.md`: prompt · nhánh · agent · node.

### 0.3 Agent chuyên môn

- Chỉ nhận việc từ `pm-orchestrator`, kèm `node id · input · output · success_criteria · phạm vi`.
- Không tự gọi agent khác, không tự chấm gate, không mở rộng phạm vi.
- Nếu bị gọi trực tiếp (`/agent/<id>`): làm đúng phần được nêu, ghi rõ "chạy ngoài điều phối", trả kết quả ngắn để orchestrator cập nhật run state.
- Thiếu input bắt buộc → dừng và báo orchestrator, không tự bịa.

### 0.4 Dấu hiệu workflow bị bỏ qua (coi là lỗi)

- Có deliverable mới nhưng `decisions.md` không có dòng phân loại.
- Một gate không có quyết định PASS/REVISE/ESCALATE của orchestrator.
- Hai agent cùng sửa một file mà không có Revision Task.

### 0.5 Vẽ trên canvas Figma — ai được vẽ

| Loại việc | Agent | Ví dụ |
|---|---|---|
| Trong phạm vi Design System | `ui-design-system` | token, variable, collection, mode, component set, variant, theme, sửa master |
| Trình bày / vẽ trên canvas, **ngoài** phạm vi DS | `ui-designer` | board sitemap, bảng tài liệu, flow/workflow diagram, wireframe, mockup, section trình bày |
| Nội dung chữ, không vẽ | agent sở hữu nội dung (`ux-architect`, `ux-product-research`, …) | `.md`, bảng trong repo |

- `pm-orchestrator` **không được** gọi `use_figma` / `create_*` / `upload_assets` để dựng, vẽ hay sửa canvas. Phân tích xong mà cần trình bày lại trên Figma → tạo việc cho `ui-designer`, kèm spec: node/section đích · bố cục · token + text style được dùng · nguồn dữ liệu.
- Việc vẽ phải đọc từ **artifact đã chốt** (`projects/<slug>/ux|ui|motion/*.md`), không vẽ theo trí nhớ của orchestrator.
- `ui-designer` load `figma-designer` + `ui-naming` trước khi gọi `use_figma`; token/thang chữ lấy từ DS của file (`design-router` §Luật phạm vi), không lấy từ skill.
- Thiếu token/component → `ui-designer` ghi Handoff, `ui-design-system` làm; không tự tạo token mới.
- **Components-first:** trước khi vẽ phải quét master **toàn file** (`figma.root`) và lập bảng `phần tử → component id + variant`. Phần tử đã có master (chip/tag, tab, badge, ô bảng, button, card, input) mà dựng tay = **blocker**, kể cả khi trông giống. Không có master → frame + token + tên `⚠ NoMaster · …` + Handoff. Chi tiết: `design-system/references/components-first.md`; đo bằng `figma-designer/scripts/audit-component-usage.js`.
- **Một khối một nền + không lạm dụng clip:** card/section/block chỉ 1 lớp fill ở container ngoài cùng, container con `fills = []` (ngoại lệ: tag/chip component · table header row · input · overlay · row state · media). `clipsContent` mặc định `false`, chỉ bật khi mask thật — component có `strokeAlign = OUTSIDE` sẽ bị cắt viền. Ngưỡng: `maxBgDepth ≤ 1`, `rawFills = 0`, `clippedParents = 0`, `outsideStrokeInsideClip = 0`. Chi tiết: `design-system/references/background-and-clipping.md`; đo bằng `figma-designer/scripts/audit-containers.js`.
- **Property, không ký tự:** đọc `componentPropertyDefinitions`, set qua `setProperties` với key nguyên văn; `BOOLEAN` để bật/tắt (`Icon Left`, `Show Icon`, `Grid`…), `INSTANCE_SWAP` để đổi icon (truyền id icon trong page Icon). Cấm gõ `✔ ✕ ⚠ ? → ├ └ │` thay icon, cấm override node con thay property. Ngưỡng: `glyphIconCount = 0`, `silentFailProps = 0`. Chi tiết: `design-system/references/component-properties.md`; đo bằng `figma-designer/scripts/audit-icon-props.js`.
- Báo cáo của `ui-designer` phải có bằng chứng số: id section · kích thước · số node text thiếu `textStyleId` (phải = 0) · số fill/stroke thô (phải = 0) · tên layer mặc định (phải = 0) · screenshot.

## 1. Trước khi bắt đầu

1. Đọc `workflow.json` (nodes + edges + phases).
2. Đọc `rules/quality-gates.md` và `rules/revision-loop.md`.
3. Đọc `projects/<slug>/AGENTS.md` → `design_system` → tra `design-systems/registry.md`.
4. Tạo run state: `projects/<slug>/review/run-<YYYY-MM-DD>.md` từ `templates/step-report.md`.

Không tự đặt lại thứ tự node. Không bỏ phase. Không gộp 2 node làm một.

## 2. Chạy một node

Chuỗi bắt buộc:

```
node → agent (subagent) → output → tự kiểm success_criteria → ghi run state → gate
```

- Truyền cho agent: `node id · input · output bắt buộc · success_criteria · phạm vi được sửa`.
- Agent phải load skill trong `node.skills` trước khi làm.
- Thiếu output bắt buộc → node **chưa xong**, kể cả khi agent báo "done".
- Việc chạm component/token/style trong Figma: chỉ nhận báo cáo có **bằng chứng sửa ở component gốc** (master 0 lỗi + override loại (a) = 0 + instance mới tạo từ master khớp 100%, theo `.opencode/skills/design-system/references/fix-at-source.md`). Báo cáo chỉ toàn số liệu instance = **chưa xong**, trả lại agent.
- Node `research`/`arch`: báo cáo phải kèm **bằng chứng dữ liệu** — `research/<system>-fields.md` (bảng trường thô) và `ux/data-model/` với kết quả `audit-data-dictionary.py`. Agent báo "đã khảo sát" mà không có bảng trường = **chưa xong**.

## 3. Gate

Gate là node `type: condition`, do `pm-orchestrator` quyết định, **không** do agent tự chấm.

| Kết quả | Hành động |
|---|---|
| PASS | đi `pass` |
| REVISE | tạo Revision Task (`templates/revision-task.md`), đi `failure_route.to` |
| ESCALATE | đi `escalate` (thường là Human Approval) |

Gate chỉ PASS khi: 0 blocker · 0 major · đủ `success_criteria` · báo cáo có bằng chứng số.

## 4. Không chạy lại

- Node đã PASS và không bị ảnh hưởng bởi thay đổi → không chạy lại.
- Một node bị sửa → chỉ chạy lại node đó + các node **phụ thuộc trực tiếp** (theo `edges`).
- Revision không xoá output cũ; ghi phiên bản mới + lý do.

## 5. Cấm agent tự gọi nhau

Agent con không được gọi agent khác ngoài luồng. Ngoại lệ duy nhất: `pm-figma-comment-orchestrator` khi user yêu cầu xử lý comment (luồng riêng, không thay workflow).

## 6. Báo cáo cho user

Báo cáo ở 4 điểm: hết Phase 01 · hết Phase 03 · hết Phase 04 · Human Approval.
Mỗi báo cáo: node đã xong · output · lỗi còn · cần user quyết · node tiếp theo.

## 7. Dừng khẩn

Dừng và hỏi user khi: thiếu tài liệu gốc · DS không tồn tại trong registry · revision vượt cap · 2 agent cho kết quả mâu thuẫn.
