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
