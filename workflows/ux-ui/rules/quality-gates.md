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
- [ ] **Sitemap tối giản, lấy người dùng làm trọng tâm** (`ux-sitemap`): ≤ 3 tầng (tab → tab con → detail) · tab con ≤ 4 + có tab mặc định · việc chính mỗi vai trò ≤ 3 chạm · 0 màn trung gian/hub rỗng · cùng nghiệp vụ = 1 mã + 1 frame · section/shortcut/filter **không** đếm là màn · số liệu khớp output `count-sitemap.py` · không tự đổi mô hình đã chốt.
- [ ] Sitemap đã qua `P02-05b Sitemap Review` và được user duyệt ở `H3a`.
- [ ] Mỗi vai trò chính (lễ tân · bác sỹ · CSKH…) có ≥1 flow happy path + ≥1 edge case.
- [ ] Mỗi flow có nhánh lỗi/huỷ/quay lại.
- [ ] Mỗi màn có trạng thái default/empty/loading/error (nếu áp dụng).
- [ ] **Data Dictionary đủ**: `projects/<slug>/ux/data-model/` có `index.md` + 1 file/thực thể + `screens-fields.md`; 100% thực thể trong phạm vi có file riêng; 100% trường có kiểu · độ dài/định dạng · null · nguồn · trạng thái; enum/FK ghi rõ miền giá trị; `[?]` nào cũng có `Q-xx`; chạy `audit-data-dictionary.py` → **PASS**.
- [ ] Audit D2 PASS, điểm ≥ 18/25; user đã duyệt flows ở `H3b`.

## Gate 3 — Wireframe (P03-10)

- [ ] Đủ màn theo flow; không thiếu màn trung gian.
- [ ] 0 placeholder (`Label`, `Text`, `Lorem`); mỗi state (default/empty/loading/error) có **chữ thật** theo `ux-writing`: CTA gọi kết quả, error 2 phần, empty 3 dòng.
- [ ] Layout/hierarchy/responsive đạt; có reuse kit.
- [ ] **Mọi field trên wireframe có key trong data dictionary**: ô nhập/ô hiển thị/cột danh sách ghi `Field/<key>`; field không có trong từ điển = blocker, phải bổ sung từ điển trước (không bịa field cho khớp wireframe).
- [ ] Độ dài/mask/keyboard/validation trên wireframe khớp cột `Độ dài / định dạng` + `Kiểm tra` của từ điển.
- [ ] Screen spec đủ để UI Design dựng.

## Gate 4 — UI (P04-14)

- [ ] `ui-audit` mode A: 0 blocker/major, điểm ≥ 18/25.
- [ ] Contrast đạt trên 3 nhóm nền × 5 state.
- [ ] **A11y mobile**: target ≥ 40×40 (bậc `Button` Medium của DS; hành động chính 48) · state không chỉ bằng màu · input có label hiển thị · chịu 200% text — `ui-audit/references/a11y-checklist.md`.
- [ ] Lỗi usability trong báo cáo đều gắn mã `H1…H7` — `ui-audit/references/usability-heuristics.md`.
- [ ] 0 fill thô ngoài ảnh; 100% text **trên frame màn** có style (text `NO_STYLE` nằm trong master = DS debt: ghi Handoff `ui-design-system`, không tính blocker cho màn); **vai trò chữ khớp `ui/type-roles.md`** (ngữ cảnh trước, số sau); mọi chỗ snap có ghi `snap: <vai trò> X → Y`; **0 text dùng style legacy chữ thường** (`caption`, `button`, `nav-link`, `code`, `stepper-*`); mỗi khối ≤ 5 bậc chữ; layer naming đạt.
- [ ] **Màu ngữ nghĩa**: mọi nhãn trạng thái/quyền dùng đúng nhóm nghĩa (`semantic-color-roles.md` §1); `solidSemanticTagCount = 0` (Solid chỉ cho `Color=Default`) · `bannedColorCount = 0` (`Yellow` · `Brown`) · `Brand/*` ≤ 10% diện tích · ≤ 3 bậc `Brand/*` · ≤ 3 cấp chữ · `colorOnlyStateCount = 0`; `audit-semantic-colors.js` là bằng chứng.
- [ ] **Components-first**: 0 phần tử tự dựng thuộc loại đã có master (chip/tag, tab, badge, ô bảng, button, card, input); báo cáo có bảng mapping `phần tử → component id + variant`; `audit-component-usage.js` → `handBuiltCount = 0`. Xem `design-system/references/components-first.md`.
- [ ] **Container sạch**: `maxBgDepth ≤ 1` (mỗi khối 1 nền, con để trống), `rawFills = 0`, `clippedParents = 0` trừ mask có chủ đích, `outsideStrokeInsideClip = 0`; `audit-containers.js` là bằng chứng. Xem `design-system/references/background-and-clipping.md`.
- [ ] **Property, không ký tự**: `glyphIconCount = 0` (không gõ `✔ ✕ ⚠ ? → ├ └ │` thay icon), `silentFailProps = 0`, báo cáo có bảng `instance → property (key + value)`; `audit-icon-props.js` là bằng chứng. Xem `design-system/references/component-properties.md`.
- [ ] Lỗi style/token được sửa ở **component gốc**: master 0 lỗi, override loại (a) = 0, instance mới tạo từ master khớp 100% (bằng chứng: `audit-master-inheritance.js`). Vá ở instance thay cho master = blocker.
- [ ] DS compliance: không token/component ngoài DS đã chốt.
- [ ] **Trang tài liệu** (doc page, sitemap doc): đạt checklist 11 điểm của `design-system/references/doc-page-structure.md` — khung 1950 · header instance · 1 section mỗi loại · cấp màn hình (cấp 1 = tab bottom nav) · số liệu khớp `ux/sitemap-metrics.md`. Số bịa hoặc chép doc cũ = blocker.
- [ ] Nếu lỗi thuộc token/DS → route về P04-11; lỗi màn hình → P04-12.

## Bằng chứng bắt buộc

Mỗi gate phải có trong run state: báo cáo audit (đường dẫn) · số liệu chính · verdict · người chấm · thời điểm.
