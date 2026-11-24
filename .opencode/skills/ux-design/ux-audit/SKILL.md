---
name: UX Audit
description: Audit tài liệu UX (brief, research, sitemap, user flow, IA, wireframe spec) trước khi chuyển phase — đủ/thiếu, bám nghiệp vụ, trạng thái, nhất quán, truy vết yêu cầu. Thang điểm + severity + verdict, ghi báo cáo review; không sửa tài liệu.
---

# UX Audit — audit tài liệu & kiến trúc trải nghiệm

> **Dùng khi:** kết thúc Phase 01/02/03 của workflow UX/UI, cần quyết định "đủ điều kiện sang bước tiếp hay trả về".
> **Không dùng cho:** audit màn hình/DS (→ `ui-audit`), research đối thủ (→ `ux-app-audit`).

Người thực thi: agent `qa-ux-ui-audit`. Chỉ ghi `projects/<slug>/review/`.

## 1. Ba chế độ

| Mode | Audit cái gì | Input | Output |
|---|---|---|---|
| **D1 — Discovery** | brief, research, business rules | `brief.md`, `research.md` | `review/ux-audit-discovery-<date>.md` |
| **D2 — Architecture** | sitemap, user flow, IA, UX spec | `ux/*.md` | `review/ux-audit-architecture-<date>.md` |
| **D3 — Wireframe** | wireframe + screen spec + component requirements | `ux/wireframe.md`, `ui/screens/*` | `review/ux-audit-wireframe-<date>.md` |

## 2. Nguyên tắc

1. **Truy vết được.** Mỗi phát hiện trỏ tới file + mục; mỗi yêu cầu phải map được sang flow/màn hình.
2. **Không sửa.** Chỉ ghi lỗi + đề xuất tối thiểu.
3. **Không tự thêm nghiệp vụ.** Thiếu thông tin → ghi `[cần xác nhận]`, không đoán.
4. **Đo bằng số:** số màn, số flow, số trạng thái, % yêu cầu có flow, % màn có spec.

## 3. Checklist theo mode

### D1 — Discovery

| Nhóm | Kiểm |
|---|---|
| Mục tiêu | vấn đề, kết quả, cách đo thành công có đủ? |
| Phạm vi | mỗi phân hệ có quyết định `Có/Một phần/Không` + lý do? |
| Đối tượng | vai trò, quyền, nhu cầu chính, bối cảnh dùng? |
| Ràng buộc | kỹ thuật, dữ liệu, bảo mật, thời gian, thương hiệu? |
| Yêu cầu | mỗi yêu cầu Must có nguồn + tiêu chí chấp nhận? |
| Nghiệp vụ | business rules có mâu thuẫn / thiếu? |
| Câu hỏi mở | có danh sách, có người trả lời? |

### D2 — Architecture

| Nhóm | Kiểm |
|---|---|
| Phủ yêu cầu | 100% yêu cầu Must có flow hoặc màn hình tương ứng |
| Navigation | mọi màn đến được, không màn mồ côi, không vòng lặp chết |
| Flow | entry → success có đủ bước; có nhánh lỗi/huỷ/quay lại? |
| Trạng thái | mỗi màn có default/empty/loading/error (nếu áp dụng) |
| Phân quyền | mỗi vai trò thấy đúng màn/action |
| Nhất quán | cùng hành động cùng tên; cùng đối tượng cùng thuật ngữ |
| Dữ liệu | input/output mỗi màn khớp business rules |

### D3 — Wireframe

| Nhóm | Kiểm |
|---|---|
| Phủ màn | đủ màn theo flow, không thiếu màn trung gian |
| Bám nghiệp vụ | action chính đúng quy trình; không thêm chức năng ngoài phạm vi |
| Nội dung | dữ liệu mẫu thật ≥ 3 dòng/bảng; 0 `Label/Text/Lorem` |
| Thành phần | dùng instance/kit có sẵn; thiếu thì ghi rõ |
| Layout | hierarchy, spacing theo token, responsive |
| Chuyển bước | đủ thông tin để UI Design dựng, không cần hỏi lại |

## 4. Thang điểm & verdict

5 nhóm × 0–5 = 25: `Phủ yêu cầu` · `Nghiệp vụ` · `Điều hướng/Flow` · `Trạng thái & nhất quán` · `Tài liệu hoá`.

| Điều kiện | Verdict |
|---|---|
| Có lỗi `blocker` (thiếu nghiệp vụ, flow không đến được success, yêu cầu Must không có flow) | **FAIL** → Revision Task |
| Không blocker nhưng có `major` hoặc < 18 điểm | **PASS có điều kiện** → sửa trong phase, ghi điều kiện |
| Không blocker/major và ≥ 18 | **PASS** → sang phase tiếp |

Severity: `blocker` · `major` · `minor` · `nit` (định nghĩa như `ui-audit`).

## 5. Mẫu báo cáo

```md
# UX Audit — <Phase> · <slug> · <date>

Mode: D1 / D2 / D3 · Phạm vi: <file đã đọc> · Verdict: PASS / PASS có điều kiện / FAIL
Điểm: <x>/25

## Lỗi
| # | Mức | Nhóm | File · Mục | Vấn đề | Bằng chứng | Đề xuất | Owner |
|---|---|---|---|---|---|---|---|

## Đã kiểm (checklist)
- [x] … / [ ] …

## Revision Task (nếu FAIL)
- Trả về: <agent> · Sửa: <danh sách> · Tiêu chí đạt lại: <điều kiện>
```

## 6. Quality gate

- [ ] Mỗi lỗi có file + mục + owner.
- [ ] Có số liệu phủ (yêu cầu → flow/màn).
- [ ] Verdict khớp bảng lỗi.
- [ ] FAIL → có Revision Task rõ, không chỉ "làm lại".
- [ ] Không sửa file của agent khác.
