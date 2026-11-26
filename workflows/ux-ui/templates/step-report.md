# Step Report — <slug> · <YYYY-MM-DD>

Run: `<run id>` · Workflow `ux-ui v2.2.0`

## Phân loại prompt (bắt buộc)

| Mục | Giá trị |
|---|---|
| Prompt gốc | <nguyên văn, 1 dòng> |
| Slug | <slug> |
| Nhánh | A dự án mới · B chạy tiếp · C một deliverable · D ngoài workflow · E comment Figma |
| Node vào | `<node id>` hoặc `—` (D) |
| Phạm vi được sửa | <file/folder> |
| Agent được giao | <agent id> |

## Trạng thái node

| Node | Tên | Agent | Trạng thái | Output | Gate |
|---|---|---|---|---|---|
| P01-01 | Project Setup | pm-orchestrator | DONE | brief.md | — |

Trạng thái hợp lệ: `PENDING · RUNNING · DONE · REVISE · BLOCKED · SKIPPED`.

## Chi tiết node vừa chạy

```
Node: <id> — <name>
Agent: <agent>
Skills: <ids>
Input:
  - ……
Output:
  - <path hoặc figma node id>
Success criteria:
  - [x] ……
  - [ ] ……  (nếu fail → REVISE)
Bằng chứng: <số liệu / report path>
  - Nếu chạm Figma component/token: master 0 lỗi · override loại (a) = 0 · instance mới tạo từ master khớp 100% (kèm số)
```

## Bộ đếm revision

| Gate | Lượt đã dùng | Tối đa |
|---|---|---|
| P01-04 | 0 | 2 |

## Việc tiếp theo

- Node: `<id>`
- Cần user quyết: có / không — `<nội dung>`
