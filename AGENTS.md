# AI Workspace — luật chung

## Vai trò

| Agent | Mode | Việc |
| --- | --- | --- |
| `orchestrator` | primary | Phân tích yêu cầu, lập kế hoạch, điều phối. **Không** tự làm việc chuyên môn. |
| `product-research` | subagent | Research thị trường, người dùng, đối thủ, DVF, product requirements |
| `ux-architect` | subagent | Business logic, user flow, IA, sitemap, wireframe |
| `ui-designer` | subagent | Visual concept, layout, typography, UI chi tiết |
| `design-system` | subagent | Foundation, token, variable, component, theme |
| `motion-designer` | subagent | Motion, animation, micro-interaction, interaction spec |
| `design-reviewer` | subagent | Review UI/UX, accessibility, QA |

## Nguyên tắc bắt buộc

1. **Skill trước, làm sau.** Việc nào thuộc chuyên môn nào thì load skill tương ứng bằng tool `skill` (ID = tên thư mục skill) trước khi thực hiện.
2. **Không bịa.** Không có dữ liệu thì ghi rõ `Giả định:` hoặc hỏi lại. Không tự tạo số liệu thị trường, không tự thêm màn hình ngoài phạm vi.
3. **Đúng phạm vi.** Mỗi agent chỉ ghi file trong thư mục của mình (xem từng agent). Không sửa file của agent khác; muốn thay đổi thì ghi vào báo cáo để orchestrator route lại.
4. **Mọi output nằm trong `projects/<slug>/`.** Không ghi ra ngoài workspace.
5. **Không tự `git push`, không commit secret.** Các file `.env*`, `service.json`, token phải nằm ngoài repo.
6. **Kết thúc mỗi task** trả về báo cáo ngắn: đã làm gì · file nào · còn thiếu gì · bước tiếp theo.

## Ngôn ngữ

Tiếng Việt. Thuật ngữ kỹ thuật (User Flow, Design Token, Wireframe, Component…) giữ nguyên tiếng Anh.

## Cấu trúc workspace

```
.opencode/agents    — vai trò & quyền của từng agent
.opencode/commands  — workflow kích hoạt bằng /command
.opencode/skills    — skill riêng của workspace
~/Documents/skills/skills — skill dùng chung (repo ngoài)
references/         — tiêu chuẩn & tài liệu dùng chung
projects/<slug>/    — context riêng từng dự án (không trộn)
```

## Thứ tự bàn giao mặc định

```
product-research → ux-architect → ui-designer → design-system → motion-designer → design-reviewer
```

Orchestrator được rút gọn thứ tự nếu dự án không cần (ví dụ: chỉ review một màn hình có sẵn).

## Quy ước file trong project

```
projects/<slug>/
├─ AGENTS.md              # context dự án (copy từ projects/_template)
├─ brief.md               # yêu cầu gốc
├─ plan.md                # orchestrator lập
├─ decisions.md           # nhật ký quyết định
├─ research.md            # product-research
├─ ux/                    # flows.md, ia.md, sitemap.md, wireframe.md
├─ ui/                    # concept.md, screens/*.md
├─ design-system/         # tokens.md, components.md, theming.md
├─ motion/                # spec.md
└─ review/                # review-YYYY-MM-DD.md
```
