# Nhật ký quyết định

Mỗi quyết định quan trọng một dòng. Không xoá dòng cũ — nếu đổi ý thì thêm dòng mới ghi rõ thay thế dòng nào.

| Ngày | Quyết định | Lý do | Ai / Agent |
|---|---|---|---|
| 2026-11-24 | Đợt UX này chỉ làm **Staff App** (App Nội bộ), Patient App để đợt sau | User chọn ưu tiên app nội bộ | User |
| 2026-11-24 | Wireframe **dựng trong Figma** | User chọn; cần bản xem được, không chỉ spec chữ | User |
| 2026-11-24 | Dùng file Figma `MoRZoglm5QBEAMhABK607c`, tạo page mới `✔︎ UX – Staff App` | File đã có DS + brand thật; không sửa page có sẵn | Orchestrator |
| 2026-11-24 | Phạm vi MVP theo brief §11; thu tiền nhanh/hoa hồng/bệnh án nâng cao để Giai đoạn 2 | Bám BA, tránh tràn scope | Orchestrator |
| 2026-11-24 | Chia 3 lô, duyệt từng lô trước khi sang lô tiếp | ~28 màn hình, giảm rủi ro sửa lan | Orchestrator |
| 2026-11-24 | Dùng Mobbin làm nguồn reference pattern; Shopify admin là proxy cho app staff-facing | Tài khoản Mobbin user cấp; Mobbin không có app quản lý phòng khám | User + Orchestrator |
| 2026-11-24 | Không lưu ảnh Mobbin vào repo, chỉ lưu link + ghi chú pattern | Tránh commit nội dung có bản quyền | Orchestrator |
| 2026-11-24 | Ảnh Mobbin **không commit** (thêm vào `.gitignore`); bản research chính thức là board trên Figma — file `MoRZoglm5QBEAMhABK607c`, node `10052:43878` | Đã có nguồn trên Figma, repo chỉ cần link | User |
| 2026-11-26 | Mọi prompt phải qua `pm-orchestrator` (node `intake`, workflow `ux-ui` v2.2.0); agent chuyên môn không nhận prompt trực tiếp | User yêu cầu có người điều phối agent cho đúng | User |
| 2026-11-26 | Luật điều phối đặt trong `workflows/ux-ui/` (workflow dùng chung), không đặt trong project | Workflow này là chung cho mọi dự án | User |
| 2026-11-26 | IA dùng tên file `ux/IA-Architecture.md`, không dùng `ux/ia.md` | User chỉ định tên | User |
| 2026-11-26 | Dữ liệu trích từ hệ thống web GSV là nguồn tham chiếu, không thay BA; ảnh chụp phải che PII | BA vẫn là nguồn nghiệp vụ gốc; tránh lộ dữ liệu bệnh nhân | User + Orchestrator |
| 2026-11-26 | Tách `Sitemap` + `User Flows` khỏi `UX Architecture`; thêm `qa-sitemap` và 2 human checkpoint `H3a` (sitemap) / `H3b` (flows) | Hai bước quan trọng, cần QA + con người duyệt từng bước | User |
| 2026-11-26 | Duyệt trên canvas Figma trước, OK rồi mới cập nhật `workflows/ux-ui/` (workflow dùng chung) | Tránh sửa file khi board còn thay đổi | User |
| 2026-11-26 | `Text/Link` Light đổi `Blue/500` (#2388FF, 3.48:1 fail) → `Blue/600` (#0958D9, 6.16:1). Dark giữ `Blue/300` | User duyệt; link 12px phải đạt AA 4.5:1 | User + `ui-design-system` |
| 2026-11-26 | Text dữ liệu trong `Table/Cell` dùng `Components/Table/Cell/Text`; chỉ `Type=Link` dùng `Text/Link` | Variant nhân bản từ ô Text kế thừa nhầm màu link | User + `ui-design-system` |
| 2026-11-26 | Hiển thị agent: mọi câu trả lời mở đầu bằng route header (`nhánh · node · agent · DS`); việc chuyên môn luôn giao qua subagent để user thấy child session trong TUI; ghi vết vào `decisions.md` + `review/run-*.md` | User không biết agent nào đang thực thi khi nhập prompt | User |
| 2026-11-26 | **Luật cứng: 0 text rời** — mọi TEXT node phải có `textStyleId`; đo bằng `figma-designer/scripts/audit-text-styles.js`, `unstyled > 0` = blocker. Áp vào `figma-designer`, `ds-component-builder`, `ui-data-table`, `ui-audit` + gate node `ds` | User báo đây là lỗi nghiêm trọng, phải chặn ở skill chứ không sửa tay từng lần | User |
| 2026-11-26 | **Luật cứng: sửa ở component gốc, instance chỉ kế thừa** — cấm set style/fill/token trên instance để chữa lỗi master; override loại (a) = 0; bằng chứng bắt buộc là instance mới tạo từ master khớp 100%. Skill mới: `design-system/references/fix-at-source.md` + `ds-component-builder/scripts/audit-master-inheritance.js`; áp vào `ds-component-builder`, `figma-designer`, `ui-data-table`, `ui-audit`, `ds-token-builder`, Gate 4, `success_criteria` node `ds` | Đợt sửa trước vá 109 text + 135 fill trên instance trong khi lỗi gốc `Avatar.initial` (45 text không style) vẫn còn ở master → master đổi lần sau sẽ lệch lại. User gọi đây là lỗi rất nghiêm trọng | User |
| 2026-11-26 | `validate.mjs` thêm **guard điều phối**: thiếu `intake`/`sitemap`/`qa-sitemap`/`h3a`/`flows`/`h3b`, thiếu `entry_rule`, hoặc `start.next ≠ intake` → INVALID | `workflow.json` từng bị ghi đè về v2.0.0, mất cổng intake và tách sitemap/flows mà không ai phát hiện vì validator vẫn PASS | Orchestrator |
| 2026-11-26 | Thêm skill `ux-data-dictionary` (từ điển dữ liệu kiểu SQL) và biến nó thành **bắt buộc**: `research` phải nộp `research/<system>-fields.md`, `arch` phải nộp `ux/data-model/` + audit PASS, `wire` phải map `Field/<key>` | User: "khi UX check hệ thống thật thì phải lập bảng thông tin data, giống SQL, để tôi nhìn được và check khi lên wireframe". Thiếu lớp này thì wireframe chỉ là khung, không biết ô nào field gì, dài bao nhiêu, bắt buộc không | User + `pm-orchestrator` |
| 2026-11-26 | Pilot data dictionary chỉ làm **1 thực thể Khách hàng** (17 trường) để user duyệt schema trước khi nhân ra 9 thực thể còn lại; nội dung chỉ ghi bằng chứng từ `research/web-system/`, chỗ thiếu ghi `?` + `Q-xx` | Tránh làm 10 file sai schema rồi sửa 10 lần; user cần thấy mẫu trước | `ux-architect` + `pm-orchestrator` |
