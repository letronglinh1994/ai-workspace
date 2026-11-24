# UX/UI Workflow

Workflow chuẩn để chạy một dự án thiết kế từ brief → bàn giao, do `pm-orchestrator` điều phối.

> OpenCode **không có workflow engine native**. File `workflow.json` là cấu hình máy đọc; `pm-orchestrator` đọc nó và thực thi tuần tự theo `rules/`. Không có gì tự chạy chỉ vì file tồn tại.

## Cấu trúc

```text
workflows/ux-ui/
├─ workflow.json          ← nguồn sự thật: 18 node, 29 edge, 5 phase
├─ README.md              ← file này
├─ rules/
│  ├─ orchestration.md    ← cách pm-orchestrator chạy node/gate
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
  A[P01-01 Project Setup] --> B[P01-02 Product Research]
  B --> C[P01-03 UX Audit D1]
  C --> D{P01-04 Gate}
  D -->|PASS| E[P02-05 UX Architecture]
  D -->|REVISE| B
  D -->|ESCALATE| R[P05-18 Human Approval]

  E --> F[P02-06 UX Audit D2]
  F --> G{P02-07 Gate}
  G -->|PASS| H[P03-08 Wireframe]
  G -->|REVISE| E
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
| P01-01 | Project Setup | pm-orchestrator | project-setup, design-router | AGENTS.md, brief.md |
| P01-02 | Product Research | ux-product-research | ux-app-audit | research.md |
| P01-03 | UX Audit D1 | qa-ux-ui-audit | ux-audit | review/ux-audit-discovery |
| P01-04 | Gate 1 | pm-orchestrator | — | PASS/REVISE/ESCALATE |
| P02-05 | UX Architecture | ux-architect | design-router, flows-figmadesign | ux/*.md |
| P02-06 | UX Audit D2 | qa-ux-ui-audit | ux-audit | review/ux-audit-architecture |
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

```text
/agent/pm-orchestrator chạy workflow ux-ui cho project <slug>, bắt đầu từ P01-01
```

Orchestrator sẽ:
1. Đọc `workflow.json` + `rules/`.
2. Tạo run state từ `templates/step-report.md`.
3. Gọi từng agent theo node, kiểm output, chấm gate.
4. Dừng ở 4 điểm báo cáo và ở Human Approval.

## Kiểm tra hợp lệ

```bash
node workflows/ux-ui/scripts/validate.mjs
```

Script kiểm: agent tồn tại · skill tồn tại · node có input/output/success_criteria · edge trỏ đúng node · gate có pass + failure · revision có cap 1–5 · mọi node đến được từ start · terminal là approval có nhánh APPROVED → END.

## Thiếu capability (đã map)

| Workflow yêu cầu | Thực tế | Xử lý |
|---|---|---|
| product-research, business-analysis | chỉ có agent | nằm trong prompt `ux-product-research`; ghi trong `capability_gaps` |
| sitemap, user-flow, information-architecture | chỉ có agent `ux-architect` | phương pháp trong prompt; vẽ flow dùng `flows-figmadesign` |
| motion | chỉ có agent | prompt `ui-motion-designer` |
| project-setup, UX audit | **đã bổ sung** | skill `project-setup`, `ux-audit` |

## Giới hạn

- Không có scheduler: pm-orchestrator chạy tuần tự trong session; dừng giữa phiên thì đọc run state để tiếp.
- Không có rollback tự động: revision quay về node, không khôi phục file đã ghi.
- Approval cuối là của user — workflow không tự đóng dự án.
