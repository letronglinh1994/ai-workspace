# Điều phối workflow UX/UI

Áp dụng cho agent `pm-orchestrator` khi chạy `workflows/ux-ui/workflow.json`.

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
