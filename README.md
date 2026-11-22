# AI Workspace

Workspace quản lý **AI Agent** và **AI Skill** cho công việc thiết kế sản phẩm, dùng cấu hình native của OpenCode (V2): Markdown + JSONC, không framework riêng.

## Bắt đầu

1. Mở OpenCode **tại thư mục này** (hoặc `File → Open Folder` trong VS Code rồi mở OpenCode).
2. Session mới sẽ tự chọn agent **`orchestrator`**.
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
  agents/            7 agent (1 primary + 6 subagent)
  commands/          workflow dạng /command
  skills/            skill riêng của workspace
references/          tiêu chuẩn dùng chung
projects/
  _template/         mẫu context dự án
  <slug>/            context từng dự án
```

## Agents

| Agent | Dùng khi |
| --- | --- |
| `orchestrator` | Mọi đầu việc mới — phân tích, lập plan, điều phối |
| `product-research` | Cần research, persona, đối thủ, DVF, requirements |
| `ux-architect` | Cần flow, IA, sitemap, wireframe |
| `ui-designer` | Cần concept thị giác, layout, typography, đặc tả UI |
| `design-system` | Cần token, variable, component, theme |
| `motion-designer` | Cần motion, micro-interaction, interaction spec |
| `design-reviewer` | Cần review UI/UX, accessibility, QA |

Subagent không tự chạy: orchestrator (hoặc bạn) gọi qua tool `subagent`.

## Tạo dự án mới

```powershell
Copy-Item -Recurse projects\_template projects\<slug>
# sửa projects\<slug>\AGENTS.md và brief.md
```

Sau đó mở OpenCode **tại `projects/<slug>`** nếu muốn context chỉ của dự án đó — agent và skill vẫn được thừa hưởng từ workspace.

## Kiểm tra agent đã được nhận diện

Trong OpenCode:

1. Gõ `/agent` (hoặc mở danh sách agent) → phải thấy `orchestrator` + 6 subagent.
2. Hoặc hỏi trực tiếp: `Liệt kê các agent bạn thấy và mô tả ngắn từng cái.`
3. Kiểm tra subagent chạy được:
   ```
   Dùng subagent design-reviewer để review projects/_template/brief.md
   ```
4. Xem log nếu agent không xuất hiện: `~/.local/share/opencode/log/opencode.log`.

## Skills

- Skill riêng: `.opencode/skills/<id>/SKILL.md`
- Skill dùng chung (repo ngoài): `~/Documents/skills/skills` — khai báo trong `opencode.jsonc` → `skills`
- Gọi skill trong prompt: `@skill-id` hoặc để agent tự load theo `description`.

## Quy ước an toàn

- Không commit `.env*`, `service.json`, token.
- `git push` và `rm -rf` đang đặt `ask` trong `opencode.jsonc`.
- Agent chuyên môn bị chặn `shell`; orchestrator chỉ đọc/ghi trong `projects/`.
