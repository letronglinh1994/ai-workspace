# Quality Gates

Gate chỉ do `pm-orchestrator` chấm. Không agent nào tự chấm node của mình.

## Ngưỡng chung

| Điều kiện | Kết quả |
|---|---|
| 0 blocker, 0 major, đủ success_criteria | PASS |
| có major nhưng sửa được trong phase | REVISE (tối đa 2 lần) |
| có blocker, hoặc hết lượt revision | ESCALATE → Human Approval |

## Gate 1 — Discovery (P01-04)

- [ ] `brief.md` đủ 6 mục, không mục rỗng.
- [ ] Mỗi yêu cầu Must có nguồn (tài liệu hoặc user).
- [ ] Business rules không mâu thuẫn; câu hỏi mở có danh sách.
- [ ] Audit D1 có verdict + điểm + bảng lỗi.

## Gate 2 — Architecture (P02-07)

- [ ] 100% yêu cầu Must map được sang flow hoặc màn hình.
- [ ] Sitemap: 100% màn có mã duy nhất + template/instance; mọi màn đến được từ entry; không màn mồ côi.
- [ ] Sitemap đã qua `P02-05b Sitemap Review` và được user duyệt ở `H3a`.
- [ ] Mỗi vai trò chính (lễ tân · bác sỹ · CSKH…) có ≥1 flow happy path + ≥1 edge case.
- [ ] Mỗi flow có nhánh lỗi/huỷ/quay lại.
- [ ] Mỗi màn có trạng thái default/empty/loading/error (nếu áp dụng).
- [ ] **Data Dictionary đủ**: `projects/<slug>/ux/data-model/` có `index.md` + 1 file/thực thể + `screens-fields.md`; 100% thực thể trong phạm vi có file riêng; 100% trường có kiểu · độ dài/định dạng · null · nguồn · trạng thái; enum/FK ghi rõ miền giá trị; `[?]` nào cũng có `Q-xx`; chạy `audit-data-dictionary.py` → **PASS**.
- [ ] Audit D2 PASS, điểm ≥ 18/25; user đã duyệt flows ở `H3b`.

## Gate 3 — Wireframe (P03-10)

- [ ] Đủ màn theo flow; không thiếu màn trung gian.
- [ ] 0 placeholder (`Label`, `Text`, `Lorem`).
- [ ] Layout/hierarchy/responsive đạt; có reuse kit.
- [ ] **Mọi field trên wireframe có key trong data dictionary**: ô nhập/ô hiển thị/cột danh sách ghi `Field/<key>`; field không có trong từ điển = blocker, phải bổ sung từ điển trước (không bịa field cho khớp wireframe).
- [ ] Độ dài/mask/keyboard/validation trên wireframe khớp cột `Độ dài / định dạng` + `Kiểm tra` của từ điển.
- [ ] Screen spec đủ để UI Design dựng.

## Gate 4 — UI (P04-14)

- [ ] `ui-audit` mode A: 0 blocker/major, điểm ≥ 18/25.
- [ ] Contrast đạt trên 3 nhóm nền × 5 state.
- [ ] 0 fill thô ngoài ảnh; 100% text có style; layer naming đạt.
- [ ] Lỗi style/token được sửa ở **component gốc**: master 0 lỗi, override loại (a) = 0, instance mới tạo từ master khớp 100% (bằng chứng: `audit-master-inheritance.js`). Vá ở instance thay cho master = blocker.
- [ ] DS compliance: không token/component ngoài DS đã chốt.
- [ ] Nếu lỗi thuộc token/DS → route về P04-11; lỗi màn hình → P04-12.

## Bằng chứng bắt buộc

Mỗi gate phải có trong run state: báo cáo audit (đường dẫn) · số liệu chính · verdict · người chấm · thời điểm.
