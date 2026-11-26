# AI Workspace

Workspace quản lý **AI Agent** và **AI Skill** cho công việc thiết kế sản phẩm, dùng cấu hình native của OpenCode (V2): Markdown + JSONC, không framework riêng.

## Bắt đầu

1. Mở OpenCode **tại thư mục này** (hoặc `File → Open Folder` trong VS Code rồi mở OpenCode).
2. Session mới sẽ tự chọn agent **`pm-orchestrator`**. Mọi prompt đều phải qua orchestrator: nó phân loại, chốt phạm vi, giao agent và chấm gate (`workflows/ux-ui/rules/orchestration.md` §0).
3. Giao việc bằng tiếng Việt, ví dụ:

```
Tôi cần thiết kế app học tập cho doanh nghiệp.
Đọc projects/_template, tạo project mới tên "tri-nam" rồi lập plan.
```

## Cấu trúc

```
AGENTS.md            luật chung (tự nạp)
opencode.jsonc       cấu hình: default_agent, skills ngoài, permissions
.opencode/
  agents/            8 agent (pm-orchestrator · 6 subagent · pm-figma-comment-orchestrator mode all)
  commands/          workflow dạng /command
  skills/            skill riêng, chia nhóm:
    design-router/   định tuyến skill (cấp cao nhất)
    design-system/   ds-* (token, component, theme, typography, doc)
    ui-design/       figma-designer, ui-data-table, ui-audit, ui-naming
    ux-design/       flows-figmadesign, ux-app-audit
references/          tiêu chuẩn dùng chung
design-systems/      nguồn dữ liệu Design System DUY NHẤT
  registry.md        danh sách DS + trạng thái + DS mặc định
  my-design-system/  DS mặc định
  third-party/       thư viện ngoài (chỉ tham chiếu)
  projects/<slug>/   DS riêng của dự án
projects/
  _template/         mẫu context dự án
  <slug>/            context & kết quả công việc (không chứa DS)
workflows/
  ux-ui/             workflow chuẩn: intake → H1..H7 → END (pm-orchestrator chạy)
```

## Design System

- Mọi agent đọc DS từ `design-systems/`, **không** từ `projects/<slug>/design-system/` (đã bỏ).
- Dự án khai báo trong `projects/<slug>/AGENTS.md`:
  ```
  design_system: my-design-system
  ```
- Không khai báo → dùng `my-design-system`, và phải ghi rõ "DS mặc định" trong plan/báo cáo.
- Trình tự đọc: project `AGENTS.md` → `design-systems/registry.md` → `design-systems/<id>/profile.md` → tài liệu liên quan nhiệm vụ.
- Thiếu dữ liệu trong profile → báo thiếu, **không tự bịa** token/component/guideline.

## Agents

| Agent | Dùng khi |
| --- | --- |
| `pm-orchestrator` | **Mọi prompt** — phân loại, lập plan, giao việc, chấm gate |
| `ux-product-research` | Cần research, persona, đối thủ, DVF, requirements |
| `ux-architect` | Cần flow, IA, sitemap, wireframe |
| `ui-designer` | Cần concept thị giác, layout, typography, đặc tả UI |
| `ui-design-system` | Cần token, variable, component, theme |
| `ui-motion-designer` | Cần motion, micro-interaction, interaction spec |
| `qa-ux-ui-audit` | Cần review UI/UX, accessibility, QA |
| `pm-figma-comment-orchestrator` | Cần xử lý comment Figma: triage → giao agent → kiểm lại → đánh `✔︎` |

Subagent không tự chạy và không tự nhận prompt trực tiếp: chỉ `pm-orchestrator` gọi qua tool `subagent` (trừ luồng comment Figma).

## Tạo dự án mới

```powershell
Copy-Item -Recurse projects\_template projects\<slug>
# sửa projects\<slug>\AGENTS.md và brief.md
```

Sau đó mở OpenCode **tại `projects/<slug>`** nếu muốn context chỉ của dự án đó — agent và skill vẫn được thừa hưởng từ workspace.

## Kiểm tra agent đã được nhận diện

Trong OpenCode:

1. Gõ `/agent` (hoặc mở danh sách agent) → phải thấy `pm-orchestrator` + 6 subagent.
2. Hoặc hỏi trực tiếp: `Liệt kê các agent bạn thấy và mô tả ngắn từng cái.`
3. Kiểm tra subagent chạy được:
   ```
   Dùng subagent qa-ux-ui-audit để review projects/_template/brief.md
   ```
4. Xem log nếu agent không xuất hiện: `~/.local/share/opencode/log/opencode.log`.

## Skills

- Skill riêng: `.opencode/skills/<nhóm>/<id>/SKILL.md` — `<nhóm>` = `design-system` · `ui-design` · `ux-design`; `design-router` nằm trực tiếp dưới `.opencode/skills/`. ID skill = tên thư mục cuối, không đổi khi thêm nhóm.
- Skill dùng chung (repo ngoài): `~/Documents/skills/skills` — khai báo trong `opencode.jsonc` → `skills`
- Gọi skill trong prompt: `@skill-id` hoặc để agent tự load theo `description`.

## Naming layer

Chuẩn duy nhất: `.opencode/skills/design-system/references/layer-naming.md` (cách dùng: skill `ui-naming`, lệnh `/skills/ui/ui-naming`).

- Áp dụng **bắt buộc** khi dựng UI, wireframe, component, sửa layer, và khi audit.
- Tên theo vai trò, tiếng Anh, `/` phân cấp: `Section/Header`, `Header Cell`, `Components/Card`, `Icon/Chevron Down`.
- Trạng thái dùng variant property (`State=`), không nhồi vào tên. Cấm `Frame 123`, `Group 45`, `Rectangle 12`, `image 4`.
- Đo trước khi báo xong: `ui-naming/scripts/audit-naming.js` (3 số: `defaultNameRate` · `screenCodeCoverage` · `componentPathCoverage`).

## Quy ước an toàn

- Không commit `.env*`, `service.json`, token.
- `git push` và `rm -rf` đang đặt `ask` trong `opencode.jsonc`.
- Agent chuyên môn bị chặn `shell`; orchestrator chỉ đọc/ghi trong `projects/`.
