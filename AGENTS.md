# AI Workspace — luật chung

## Vai trò

| Agent | Mode | Việc |
| --- | --- | --- |
| `pm-orchestrator` | primary | Phân tích yêu cầu, lập kế hoạch, điều phối. **Không** tự làm việc chuyên môn. |
| `ux-product-research` | subagent | Research thị trường, người dùng, đối thủ, DVF, product requirements |
| `ux-architect` | subagent | Business logic, user flow, IA, sitemap, wireframe |
| `ui-designer` | subagent | Visual concept, layout, typography, UI chi tiết |
| `ui-design-system` | subagent | Foundation, token, variable, component, theme |
| `ui-motion-designer` | subagent | Motion, animation, micro-interaction, interaction spec |
| `qa-ux-ui-audit` | subagent | Review UI/UX, accessibility, QA |
| `pm-figma-comment-orchestrator` | all | Đọc comment Figma, phân loại, giao agent chuyên môn, kiểm lại, báo cáo |

## Nguyên tắc bắt buộc

1. **Điều phối trước, làm sau.** Mọi prompt người dùng nhập vào workspace — việc mới, chạy tiếp, sửa một màn hình, hay hỏi đáp cần chuyên môn — đều vào `pm-orchestrator` (node `intake` của `workflows/ux-ui/workflow.json`) trước. Orchestrator phân loại, chốt phạm vi, chọn agent, kiểm output và chấm gate. Agent chuyên môn không tự nhận prompt trực tiếp, không tự gọi agent khác, không tự mở rộng phạm vi. Luật chi tiết: `workflows/ux-ui/rules/orchestration.md` §0. Ngoại lệ duy nhất: `pm-figma-comment-orchestrator` khi user yêu cầu xử lý comment Figma.
2. **Skill trước, làm sau.** Việc nào thuộc chuyên môn nào thì load skill tương ứng bằng tool `skill` (ID = tên thư mục skill) trước khi thực hiện.
3. **Không bịa.** Không có dữ liệu thì ghi rõ `Giả định:` hoặc hỏi lại. Không tự tạo số liệu thị trường, không tự thêm màn hình ngoài phạm vi.
4. **Đúng phạm vi.** Mỗi agent chỉ ghi file trong thư mục của mình (xem từng agent). Không sửa file của agent khác; muốn thay đổi thì ghi vào báo cáo để orchestrator route lại.
5. **Đúng nơi ghi.** Kết quả công việc → `projects/<slug>/`. Dữ liệu Design System → `design-systems/<id>/` (dùng chung) hoặc `design-systems/projects/<slug>/` (riêng dự án). Không tạo bản sao DS trong `projects/`.
6. **Không tự `git push`, không commit secret.** Các file `.env*`, `service.json`, token phải nằm ngoài repo.
7. **Kết thúc mỗi task** trả về báo cáo ngắn: đã làm gì · file nào · còn thiếu gì · bước tiếp theo.

## Ngôn ngữ

Tiếng Việt. Thuật ngữ kỹ thuật (User Flow, Design Token, Wireframe, Component…) giữ nguyên tiếng Anh.

## Cấu trúc workspace

```
.opencode/agents    — vai trò & quyền của từng agent
.opencode/commands  — workflow kích hoạt bằng /command
.opencode/skills    — skill riêng, chia nhóm: design-system/ · ui-design/ · ux-design/ (+ design-router ở cấp cao nhất)
~/Documents/skills/skills — skill dùng chung (repo ngoài)
references/         — tiêu chuẩn & tài liệu dùng chung
design-systems/     — nguồn dữ liệu Design System DUY NHẤT
projects/<slug>/    — context & kết quả công việc của dự án (không chứa DS)
```

## Figma — dấu check & comment

**Dấu check trên canvas:**

| Trạng thái | Dấu | Ai đặt |
| --- | --- | --- |
| Đã duyệt | `✅` | **CHỈ user** |
| AI đã sửa, chờ duyệt | `✔︎` (xám `#8C8A88` / tím `#7C3AED`) | AI |
| AI không sửa được | `✕` | AI |

- AI **không bao giờ** dùng `✅`; không sửa/xoá `✅` của user.
- Tên page không set được màu → AI dùng `✔︎`, không dùng emoji xanh.

**Naming layer:** mọi layer AI tạo/sửa theo `.opencode/skills/design-system/references/layer-naming.md` (cách dùng: skill `ui-naming`). Tên vai trò, tiếng Anh, `/` phân cấp: `Section/Header`, `Header Cell`, `Components/Card`, `Icon/Chevron Down`; trạng thái là variant property, không nằm trong tên. Cấm `Frame 123`, `Group 45`, `Rectangle 12`, `Text 01`, `image 4`. Đo bằng `ui-naming/scripts/audit-naming.js` trước khi báo xong.

**Sửa ở component gốc:** style/token/cấu trúc sửa ở **master**, instance chỉ kế thừa. Cấm gán `textStyleId`/`fills`/token trên instance để chữa lỗi master. Bằng chứng bắt buộc: tạo instance mới từ master → khớp 100% → xoá (`.opencode/skills/design-system/references/fix-at-source.md`, script `audit-master-inheritance.js`). Vá ở instance thay cho master = blocker.

**Làm theo comment:** đọc comment chưa resolve bằng `get_comments` (MCP), phân loại, giao agent chuyên môn, kiểm lại node rồi đánh dấu `✔︎`. Không resolve comment thay user. Quy trình đầy đủ: `.opencode/skills/design-system/references/figma-comment-workflow.md`. Agent điều phối: `pm-figma-comment-orchestrator` (`/agent/pm-figma-comment-orchestrator`).

## Design System

**Nguồn dữ liệu duy nhất: `design-systems/`.** Không có bản sao DS ở bất kỳ nơi nào khác.

```
design-systems/
├─ registry.md            — danh sách DS, trạng thái, DS mặc định
├─ my-design-system/      — DS mặc định (profile.md + foundations/tokens/components/guidelines)
├─ third-party/           — thư viện ngoài (chỉ tham chiếu, không copy)
└─ projects/<slug>/       — DS riêng của một dự án
```

### Chọn Design System cho một dự án

1. Đọc `projects/<slug>/AGENTS.md` → tìm trường `design_system:`.
2. **Không có trường này** → dùng `my-design-system` và **ghi rõ** "Đang dùng DS mặc định: my-design-system" trong plan/báo cáo.
3. Không tự chọn thư viện third-party khi chưa được yêu cầu.

### Trước khi làm việc UI / Design System / Motion / Review

1. Đọc `projects/<slug>/AGENTS.md`.
2. Xác định `design_system`.
3. Tra `design-systems/registry.md` — id phải tồn tại và có `status: active`.
4. Đọc `design-systems/<id>/profile.md`.
5. Chỉ đọc tài liệu liên quan nhiệm vụ (`foundations/`, `tokens/`, `components/`, `guidelines/`).
6. Thiếu dữ liệu → **báo thiếu**, không tự bịa token / component / guideline.

### Quy tắc

- Không trộn token, component, guideline giữa các Design System.
- `status: planned` → **không được dùng** để thiết kế.
- Một dự án dùng nhiều DS: chỉ khi khai báo rõ phạm vi trong `projects/<slug>/AGENTS.md`.
- DS mới phải đăng ký trong `registry.md` **trước** khi sử dụng.
- DS dùng chung ghi ở `design-systems/<id>/`; DS riêng dự án ghi ở `design-systems/projects/<slug>/`.

## Thứ tự bàn giao mặc định

```
pm-orchestrator (intake) → ux-product-research → ux-architect → ui-designer → ui-design-system → ui-motion-designer → qa-ux-ui-audit
```

Mọi prompt đều bắt đầu ở `pm-orchestrator`. Orchestrator được rút gọn thứ tự nếu dự án không cần (ví dụ: chỉ review một màn hình có sẵn), nhưng không được bỏ bước phân loại và chấm gate.

## Quy ước file trong project

```
projects/<slug>/
├─ AGENTS.md              # context dự án (copy từ projects/_template)
├─ brief.md               # yêu cầu gốc
├─ plan.md                # pm-orchestrator lập
├─ decisions.md           # nhật ký quyết định
├─ research.md            # ux-product-research
├─ ux/                    # flows.md, ia.md, sitemap.md, wireframe.md
├─ ui/                    # concept.md, screens/*.md
├─ motion/                # spec.md
└─ review/                # review-YYYY-MM-DD.md

Không có design-system/ trong project — DS nằm ở design-systems/ (xem mục Design System).
```
