# Command System — AI Workspace

Lớp gọi tắt cho Agent và Skill. Chỉ là lệnh gọi, **không** thay thế Agent/Skill và không chứa nội dung chuyên môn.

## Cú pháp

```text
/agent/<agent-id>                   gọi agent
/skills/<category>/<skill-id>       load skill rồi thực hiện yêu cầu
/skills/<skill-id>                  skill không thuộc nhóm nào (design-router)
```

Tham số sau tên lệnh được truyền vào `$ARGUMENTS`, ví dụ:

```text
/skills/design-system/ds-rebrand rebrand DS cho project gsv-mobile-app theo brand-guideline.md
```

Bỏ trống tham số với lệnh `/agent/*` → agent hỏi lại trước khi làm.

> **Luật điều phối:** mọi prompt (kể cả không dùng `/command`) đều vào `pm-orchestrator` trước — agent này phân loại và giao việc. Gọi thẳng `/agent/<chuyên môn>` chỉ dùng khi bạn chủ động override cho một việc đã rõ phạm vi; agent đó phải ghi rõ "chạy ngoài điều phối" và trả kết quả để orchestrator cập nhật run state. Chi tiết: `workflows/ux-ui/rules/orchestration.md` §0.

## Agent

| Lệnh | Agent | Mode | Việc |
| --- | --- | --- | --- |
| `/agent/pm-orchestrator` | pm-orchestrator | primary | Phân tích, lập kế hoạch, điều phối |
| `/agent/ux-product-research` | ux-product-research | subagent | Research, DVF, Product Requirements |
| `/agent/ux-architect` | ux-architect | subagent | Business logic, flow, IA, sitemap, wireframe |
| `/agent/ui-designer` | ui-designer | subagent | Visual concept, layout, đặc tả UI |
| `/agent/ui-design-system` | ui-design-system | subagent | Foundation, token, component, theme |
| `/agent/ui-motion-designer` | ui-motion-designer | subagent | Motion, animation, interaction spec |
| `/agent/qa-ux-ui-audit` | qa-ux-ui-audit | subagent | Review UI/UX, accessibility, QA |
| `/agent/pm-figma-comment-orchestrator` | pm-figma-comment-orchestrator | all | Điều phối công việc theo comment Figma |

Agent `mode: subagent` chạy trong session con (background), kết quả trả về session hiện tại.
`/agent/pm-orchestrator` chạy ngay trong session hiện tại. `pm-figma-comment-orchestrator` dùng được cả hai cách.

## Skill

| Nhóm | Lệnh | Skill ID |
| --- | --- | --- |
| — | `/skills/design-router` | `design-router` |
| design-system | `/skills/design-system/ds-component-builder` | `ds-component-builder` |
| design-system | `/skills/design-system/ds-component-documentation` | `ds-component-documentation` |
| design-system | `/skills/design-system/ds-dark-mode` | `ds-dark-mode` |
| design-system | `/skills/design-system/ds-rebrand` | `ds-rebrand` |
| design-system | `/skills/design-system/ds-token-builder` | `ds-token-builder` |
| design-system | `/skills/design-system/ds-typography` | `ds-typography` |
| ui | `/skills/ui/figma-designer` | `figma-designer` |
| ui | `/skills/ui/ui-data-table` | `ui-data-table` |
| ui | `/skills/ui/ui-wireframe` | `ui-wireframe` |
| ui | `/skills/ui/ui-audit` | `ui-audit` |
| ui | `/skills/ui/ui-naming` | `ui-naming` |
| ux | `/skills/ux/flows-figmadesign` | `flows-figmadesign` || ux | `/skills/ux/ux-app-audit` | `ux-app-audit` |
| figma | `/skills/figma/figma-asset-export` | `figma-asset-export` |
| figma | `/skills/figma/figma-detail-page` | `figma-detail-page` |

Lệnh skill **không** đổi agent: skill được load bằng tool `skill` ngay trong agent đang chạy.

## Làm theo comment Figma

```text
/agent/pm-figma-comment-orchestrator file MoRZoglm5QBEAMhABK607c — xử lý comment chưa resolve
```

Quy trình + quy ước dấu check: `.opencode/skills/design-system/references/figma-comment-workflow.md`.
`✅` chỉ dùng cho user; AI đánh `✔︎` xám/tím.

## Quy ước

- Command định nghĩa tại `.opencode/commands/` — tên lệnh = đường dẫn file (bỏ `.md`).
- Thêm skill mới → thêm 1 file `.opencode/commands/skills/<nhóm>/<skill-id>.md` cùng mẫu.
- Thêm agent mới → thêm 1 file `.opencode/commands/agent/<agent-id>.md` với `agent: <agent-id>`.
- Không đặt `README.md` trong `.opencode/commands/` (sẽ thành lệnh `/README`).

## `@` so với `/`

- `@` trong composer: mention file / agent / skill của OpenCode (native), phụ thuộc gợi ý của giao diện.
- `/`: lệnh tất định, gõ đúng tên là chạy đúng agent/skill, không cần chọn trong danh sách.
