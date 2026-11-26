# UX/UI Workflow

Workflow chuẩn để chạy một dự án thiết kế từ brief → bàn giao, do `pm-orchestrator` điều phối.

> OpenCode **không có workflow engine native**. File `workflow.json` là cấu hình máy đọc; `pm-orchestrator` đọc nó và thực thi tuần tự theo `rules/`. Không có gì tự chạy chỉ vì file tồn tại.

## Cổng vào — mọi prompt đi qua orchestrator

Mọi prompt người dùng nhập vào workspace (việc mới · chạy tiếp · sửa 1 màn hình · hỏi đáp cần chuyên môn) đều vào node **`intake`** do `pm-orchestrator` chấm, trước khi agent chuyên môn nhận việc. Không gọi thẳng agent chuyên môn để bắt đầu task.

Orchestrator phân loại A–E rồi mới route:

| Nhánh | Tình huống | Route |
|---|---|---|
| A | Dự án mới | `intake → setup` (chạy đủ workflow) |
| B | Chạy tiếp dự án | Vào node đang dở theo run state |
| C | Một deliverable trong dự án có sẵn | Vào node sở hữu, vẫn qua gate |
| D | Việc ngoài 7 phase | Giao 1 agent + phạm vi, ghi `decisions.md` |
| E | Comment Figma | `pm-figma-comment-orchestrator` |

Luật chi tiết + dấu hiệu workflow bị bỏ qua: `rules/orchestration.md` §0.

## Cấu trúc

```text
workflows/ux-ui/
├─ workflow.json          ← nguồn sự thật: 31 node, 50 edge, 6 phase
├─ README.md              ← file này
├─ rules/
│  ├─ orchestration.md    ← cổng vào, cách pm-orchestrator chạy node/gate
│  ├─ quality-gates.md    ← tiêu chí từng gate
│  └─ revision-loop.md    ← vòng sửa, cap, escalate
├─ templates/
│  ├─ step-report.md
│  ├─ revision-task.md
│  └─ gate-checklist.md
└─ scripts/validate.mjs   ← kiểm agent/skill/route/cap có thật
```

## Sơ đồ

```mermaid
flowchart LR
  S[P00-00 Intake & Triage] --> A[P01-01 Project Setup]
  A --> B[P01-02 Product Research]
  B --> C[P01-03 UX Audit D1]
  C --> D{P01-04 Gate}
  D -->|PASS| E[P02-05 UX Architecture]
  D -->|REVISE| B
  D -->|ESCALATE| R[P05-18 Human Approval]

  E --> E1[P02-05a Sitemap]
  E1 --> E2[P02-05b Sitemap Review]
  E2 --> E3[P02-05c H3a Duyệt Sitemap]
  E3 -->|APPROVED| E4[P02-05d User Flows]
  E3 -->|CHANGES| E1
  E4 --> F[P02-06 UX Audit D2]
  F --> F2[P02-06a H3b Duyệt User Flows]
  F2 --> G{P02-07 Gate 2}
  F2 -->|CHANGES| E4
  G -->|PASS| H[P03-08 Wireframe]
  G -->|REVISE flows| E4
  G -->|REVISE sitemap| E1
  G -->|REVISE IA| E
  G -->|ESCALATE| R

  H --> I[P03-09 Wireframe Review]
  I --> J{P03-10 Gate}
  J -->|PASS| K[P04-11 DS Prep]
  J -->|REVISE| H
  J -->|ESCALATE| R

  K --> L[P04-12 UI Design]
  L --> M[P04-13 UI Review]
  M --> N{P04-14 Gate}
  N -->|PASS| O[P05-15 Motion optional]
  N -->|REVISE DS| K
  N -->|REVISE UI| L
  N -->|ESCALATE| R

  O --> P[P05-16 Final Audit]
  O -.->|SKIP| P
  P --> Q[P05-17 Final Report]
  Q --> R
  R -->|APPROVED| Z[END]
  R -->|CHANGES| Q
```

## Bảng node

| ID | Node | Agent | Skill | Output chính |
|---|---|---|---|---|
| P00-00 | Intake & Triage | pm-orchestrator | design-router | phân loại + route |
| P01-01 | Project Setup | pm-orchestrator | project-setup, design-router | AGENTS.md, brief.md |
| P01-02 | Product Research | ux-product-research | ux-app-audit, ux-data-dictionary | research.md + research/<system>-fields.md |
| P01-03 | UX Audit D1 | qa-ux-ui-audit | ux-audit | review/ux-audit-discovery |
| P01-04 | Gate 1 | pm-orchestrator | — | PASS/REVISE/ESCALATE |
| P02-05 | UX Architecture | ux-architect | ui-naming, ux-data-dictionary | ux/ia.md + ux/data-model/ |
| P02-05a | Sitemap | ux-architect | ui-naming | ux/sitemap.md |
| P02-05b | Sitemap Review | qa-ux-ui-audit | ux-audit | review/ux-audit-sitemap |
| P02-05c | H3a — Duyệt Sitemap | user | — | APPROVED / CHANGES |
| P02-05d | User Flows | ux-architect | flows-figmadesign, ui-naming | ux/flows.md + flow diagram |
| P02-06 | UX Audit D2 | qa-ux-ui-audit | ux-audit | review/ux-audit-architecture |
| P02-06a | H3b — Duyệt User Flows | user | — | APPROVED / CHANGES |
| P02-07 | Gate 2 | pm-orchestrator | — | PASS/REVISE |
| P03-08 | Wireframe | ui-designer | ui-wireframe, ui-naming, figma-designer | wireframe + spec |
| P03-09 | Wireframe Review | qa-ux-ui-audit | ux-audit, ui-audit | review/ux-audit-wireframe |
| P03-10 | Gate 3 | pm-orchestrator | — | PASS/REVISE |
| P04-11 | DS Preparation | ui-design-system | ds-* | DS delta |
| P04-12 | UI Design | ui-designer | figma-designer, ui-naming, ui-data-table | UI frames |
| P04-13 | UI Review | qa-ux-ui-audit | ui-audit | review/ui-audit |
| P04-14 | Gate 4 | pm-orchestrator | — | PASS/REVISE DS/UI |
| P05-15 | Motion (optional) | ui-motion-designer | — | motion/spec.md |
| P05-16 | Final Audit | qa-ux-ui-audit | ui-audit, ux-audit | review/final-audit |
| P05-17 | Final Report | pm-orchestrator | — | review/final-report |
| P05-18 | Human Approval | user | — | APPROVED / CHANGES |

## Chạy workflow

Chỉ cần nhập prompt bình thường. `pm-orchestrator` là agent mặc định (`opencode.jsonc` → `default_agent`) và nhận mọi prompt ở node `intake`.

```text
<yêu cầu của bạn>
```

Hoặc gọi tường minh khi cần:

```text
/agent/pm-orchestrator chạy workflow ux-ui cho project <slug>, bắt đầu từ P01-01
```

Orchestrator sẽ:
0. Phân loại prompt (A–E) và chốt phạm vi — không giao việc trước bước này.
1. Đọc `workflow.json` + `rules/`.
2. Tạo run state từ `templates/step-report.md`.
3. Gọi từng agent theo node, kiểm output, chấm gate.
4. Dừng ở 4 điểm báo cáo và ở Human Approval.

## Kiểm tra hợp lệ

```bash
node workflows/ux-ui/scripts/validate.mjs
```

Script kiểm: agent tồn tại · skill tồn tại · node có input/output/success_criteria · edge trỏ đúng node · gate có pass + failure · revision có cap 1–5 · mọi node đến được từ start · terminal là approval có nhánh APPROVED → END · **guard điều phối**: bắt buộc có `intake` · `sitemap` · `qa-sitemap` · `h3a` · `flows` · `h3b`, có `entry_rule`, `start.next = intake` — thiếu bất kỳ mục nào = INVALID.

> Không ghi đè `workflow.json` bằng một bản cũ (đã xảy ra: v2.2.0 bị ghi đè về v2.0.0, mất node `intake` + tách sitemap/flows). Sửa bằng `edit` theo từng node rồi chạy `validate.mjs`; nếu số node **giảm**, dừng và khôi phục trước khi làm tiếp.

## Thiếu capability (đã map)

| Workflow yêu cầu | Thực tế | Xử lý |
|---|---|---|
| product-research, business-analysis | chỉ có agent | nằm trong prompt `ux-product-research`; ghi trong `capability_gaps` |
| sitemap | node riêng `P02-05a` (ux-architect · ui-naming); QA ở `P02-05b`, user duyệt ở `P02-05c H3a` | `ux-architect.md` + `flows-figmadesign` |
| user-flow | node riêng `P02-05d` (ux-architect · flows-figmadesign); QA + user duyệt ở `P02-06` / `P02-06a H3b` | flow diagram vẽ bằng `flows-figmadesign` |
| information-architecture | nằm trong `P02-05 UX Architecture` | `ux/ia.md` (dự án có thể đặt tên khác, xem `decisions.md`) |
| motion | chỉ có agent | prompt `ui-motion-designer` |
| project-setup, UX audit | **đã bổ sung** | skill `project-setup`, `ux-audit` |

## Giới hạn

- Không có scheduler: pm-orchestrator chạy tuần tự trong session; dừng giữa phiên thì đọc run state để tiếp.
- Không có rollback tự động: revision quay về node, không khôi phục file đã ghi.
- Approval cuối là của user — workflow không tự đóng dự án.
