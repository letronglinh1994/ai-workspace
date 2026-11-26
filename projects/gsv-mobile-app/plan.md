# GSV Mobile App — Plan UX (Staff App)

| Trường | Giá trị |
|---|---|
| Dự án | `gsv-mobile-app` |
| Người lập | Orchestrator |
| Ngày | 2026-11-26 (cập nhật) |
| Design System | `my-design-system` (DS mặc định) + Figma DS thật của dự án |
| Figma file | `MoRZoglm5QBEAMhABK607c` — đã kiểm tra truy cập được |
| Workflow | `workflows/ux-ui` v2.2.0 — mọi prompt qua node `intake` |
| Trạng thái | `Đang chạy` — xong Research + IA, tiếp theo User Flow |

## 1. Mục tiêu đợt này

Chốt **UX MVP cho App Nội bộ (Staff App)**: user flow · IA · sitemap · wireframe low-fidelity dựng trong Figma — làm nền cho UI ở đợt sau.

**Kết quả bàn giao**

1. `research.md` — persona/JTBD/requirements bổ trợ, **chỉ dựa trên BA**, không thêm số liệu thị trường.
2. `research/web-system/` — dữ liệu thật trích từ hệ thống web GSV: 14 màn, 6 form, enum, phân quyền, menu 40 mục, `gap-vs-ba.md`.
3. `ux/IA-Architecture.md` — kiến trúc IA 3 shell, Staff App S-00…S-63, Patient App P-00…P-60, ma trận quyền, 10 gap chặn.
4. `ux/flows.md`, `ux/sitemap.md` — bước tiếp theo (agent `ux-architect`).
5. `ux/wireframe.md` + page Figma `✔︎ UX – Staff App` (page mới trong file `MoRZoglm5QBEAMhABK607c`), kèm flow diagram native Figma.
6. `review/ux-audit-*.md` — audit D1/D2/D3 + final theo workflow, không dùng file review cũ.

## 2. Phạm vi

**Trong phạm vi (MVP Staff App, theo brief §11)**

| Nhóm | Màn hình dự kiến |
|---|---|
| A. Nền tảng | Đăng nhập · Quên mật khẩu · Sinh trắc học · Shell/tab bar · Dashboard · Thông báo · Tài khoản/Cài đặt |
| B. Tiếp đón & Hồ sơ KH | Danh sách KH · Tạo KH mới · Chi tiết KH (8 tab) · Lịch hẹn hôm nay · Đặt lịch (grid giờ) · Sửa/huỷ lịch |
| C. CSKH | Worklist hôm nay · Chi tiết công việc · Ghi nhận kết quả · Khiếu nại (list/detail) |
| D. Phòng khám | Danh sách chờ khám · Khám bệnh (form tối giản, lưu nháp) · Kê đơn · Chỉ định dịch vụ · Đính kèm ảnh cận lâm sàng · Đơn thuốc trong ngày |
| E. Bệnh án điện tử | Tra cứu · Chi tiết bệnh án (trạng thái ký) · Tải PDF |
| F. Chỉ xem | Danh sách thanh toán (trạng thái) · Cảnh báo kho (chỉ push + list) |

**Ngoài phạm vi đợt này**

- App Khách hàng (Patient App) — **IA có mô tả** để chốt kiến trúc chung, nhưng **không dựng wireframe/UI** đợt này.
- Thu tiền nhanh, hoa hồng, nhập liệu bệnh án nâng cao, ký số từ xa (Giai đoạn 2 trong BA).
- UI high-fidelity, màu/font/icon chi tiết, motion spec.
- Mọi phân hệ BA đánh **Không**: Kho thuốc, Kế toán, Báo cáo chi tiết, Quản trị hệ thống, Đồng bộ HĐĐT.

## 3. Các bước thực hiện

| # | Bước | Node workflow | Agent | Output | Trạng thái |
|---|---|---|---|---|---|
| 0 | Intake, đọc context, kiểm tra Figma | `intake` → `setup` | `pm-orchestrator` | `plan.md`, `AGENTS.md` | Xong |
| 1 | Research bổ trợ từ BA | `research` | `ux-product-research` | `research.md` | Xong (2026-11-24) |
| 2 | Trích dữ liệu thật từ hệ thống web | `research` (bổ sung) | `ux-product-research` | `research/web-system/` | Xong (2026-11-26) |
| 3 | Kiến trúc IA 2 app | `arch` | `ux-architect` | `ux/IA-Architecture.md` | Xong (2026-11-26) |
| 3b | Data dictionary từ dữ liệu web đã trích | `arch` (bổ sung) | `ux-architect` | `ux/data-model/index.md` + `<entity>.md` + `screens-fields.md` | **Chưa làm — bắt buộc trước wireframe** (Gate 2) |
| 4 | Sitemap + mã màn + template/instance | `sitemap` | `ux-architect` | `ux/sitemap.md` | **Tiếp theo** |
| 5 | QA review sitemap | `qa-sitemap` | `qa-ux-ui-audit` | `review/ux-audit-sitemap-*.md` | Chờ bước 4 |
| 6 | **H3a — user duyệt sitemap** | `h3a` | `user` | sitemap approved | Chờ bước 5 |
| 7 | User flows theo vai trò + edge case | `flows` | `ux-architect` | `ux/flows.md` + flow diagram | Chờ bước 6 |
| 8 | QA flows + **H3b duyệt flows** | `qa-arch` → `h3b` | `qa-ux-ui-audit`, `user` | `review/ux-audit-architecture-*.md` | Chờ bước 7 |
| 9 | Wireframe spec + dựng Figma | `wire` | `ui-designer` | `ux/wireframe.md` + page Figma | Chờ bước 8 |
| 10 | QA wireframe | `qa-wire` → `h4` | `qa-ux-ui-audit` | `review/ux-audit-wireframe-*.md` | Chờ |

**Chia lô để kiểm soát chất lượng** (mỗi lô: flow → wireframe spec → Figma → user duyệt):

| Lô | Nội dung | Số màn hình |
|---|---|---|
| Lô 1 | A. Nền tảng + B. Tiếp đón & Hồ sơ KH | ~13 |
| Lô 2 | C. CSKH + D. Phòng khám | ~10 |
| Lô 3 | E. Bệnh án + F. Chỉ xem | ~5 |

> Lô 1 phải được duyệt trước khi sang Lô 2 để tránh sửa lan.

## 4. Quyết định đã chốt

| Ngày | Quyết định | Nguồn |
|---|---|---|
| 2026-11-24 | Làm **App Nội bộ (Staff App) trước**, Patient App để đợt sau | User |
| 2026-11-24 | Wireframe **dựng trong Figma**, không chỉ markdown | User |
| 2026-11-24 | Dùng file Figma `MoRZoglm5QBEAMhABK607c`, tạo **page mới**, không sửa page có sẵn | Orchestrator (chờ user xác nhận) |
| 2026-11-24 | Ưu tiên MVP theo brief §11; thu tiền nhanh & Giai đoạn 2 để sau | Orchestrator (suy ra từ brief) |
| 2026-11-26 | Mọi prompt đi qua `pm-orchestrator` (node `intake`); luật tại `workflows/ux-ui/rules/orchestration.md` §0 | User |
| 2026-11-26 | File IA đặt tên `ux/IA-Architecture.md` (không dùng `ux/ia.md`) | User |
| 2026-11-26 | Dữ liệu trích từ hệ thống web là nguồn tham chiếu nghiệp vụ/UI; không thay thế BA | Orchestrator |
| 2026-11-26 | Che PII ảnh chụp web (blur `table tbody`); không commit credential/token | User |
| 2026-11-26 | Tách `Sitemap` và `User Flows` khỏi `UX Architecture` thành 2 node riêng (`sitemap`, `flows`); thêm QA riêng cho sitemap (`qa-sitemap`) | Hai bước quan trọng, cần review độc lập trước khi viết tiếp | User |
| 2026-11-26 | Thêm 2 human checkpoint: `H3a` duyệt Sitemap, `H3b` duyệt User Flows | User yêu cầu con người duyệt cả 2 bước | User |
| 2026-11-26 | Duyệt trên canvas Figma trước, sau khi user OK mới cập nhật `workflow.json` + md | Tránh sửa file khi thiết kế còn thay đổi | User |

## 5. Giả định

1. BA `BA_Mobile_PhanMemPhongKham.docx` là nguồn nghiệp vụ gốc; dữ liệu web thật (`research/web-system/`) chỉ dùng đối chiếu, không thay BA.
2. Wireframe làm **low-fidelity grayscale**, không cần brand guideline được duyệt.
3. Bộ UI kit/DS trong file Figma đủ để dựng wireframe; nếu thiếu component sẽ ghi lại, không tự tạo mới.
4. Người dùng cuối duyệt từng lô trước khi chuyển lô tiếp theo.

## 6. Rủi ro & câu hỏi mở

| # | Rủi ro / câu hỏi | Ảnh hưởng | Xử lý |
|---|---|---|---|
| 1 | Phân quyền chi tiết chưa rõ (quản lý xem doanh thu? bác sỹ thấy lịch bác sỹ khác?) — brief §12.5 | Cấu trúc tab bar, dashboard | Ghi `[cần xác nhận]`, thiết kế theo quyền tối thiểu |
| 2 | Quy trình duyệt lịch hẹn của lễ tân — brief §12.4 | Flow đặt lịch, trạng thái chờ duyệt | Thiết kế trạng thái "Chờ xác nhận" như BA mô tả, không tự thêm bước |
| 3 | Ngưỡng X phút tự khoá phiên — brief §12.3 | Flow auth | Dùng placeholder cấu hình được |
| 4 | Dữ liệu mẫu thật (dịch vụ, bác sỹ, khung giờ) — brief §12.8 | Độ tin cậy wireframe | Dùng dữ liệu mẫu giả định, ghi rõ |
| 5 | `my-design-system` trong workspace **trống dữ liệu** | Không có token để tham chiếu | Chỉ dùng để dựng wireframe grayscale; UI high-fi sau |
| 6 | `brand-guideline.md` còn `TBD` (logo, font, tagline) và chưa duyệt | Ảnh hưởng UI, không ảnh hưởng wireframe | Chặn ở bước UI, không chặn UX |
| 7 | ~~Agent `ux-architect` khai báo skill `user-flow`/`information-architecture`/`sitemap`/`wireframe` không tồn tại~~ | — | **Đã xử lý**: agent chỉ còn `ui-wireframe`, `flows-figmadesign`, `ui-naming`, `design-router` |
| 8 | Khối lượng ~28 màn hình | Tràn scope | Chia 3 lô, duyệt từng lô |
| 9 | Hệ thống web **không có portal khách hàng** | Patient App không có nguồn UI thật | IA Patient App dựa trên BA + suy luận có nhãn `Giả định:`; cần user xác nhận |
| 10 | Danh sách lịch hẹn/khám/đơn thuốc/khiếu nại trên web **0 dòng** | Giá trị trạng thái chưa xác minh | Dùng trạng thái BA mô tả; ghi rõ chưa đối chiếu |
| 11 | Web thiếu field: email, `Hạng` KH, `Nguồn KH`, `Mẫu khám`, dị ứng/bệnh nền, gói dịch vụ, ICD-10, EMR | Không thể chốt form chỉ từ web | Lấy BA làm gốc, đánh dấu `[cần xác nhận]` |
| 12 | Chưa lấy được enum `Hình thức thu` của phiếu thu | Màn thanh toán thiếu nhãn | Không tự đặt giá trị; chờ user/BA |

## 7. Mobbin — reference UX đã thu thập (2026-11-24)

Tài khoản Mobbin đã đăng nhập, truy cập được thư viện iOS screens. **Giới hạn:** Mobbin không có app quản lý phòng khám nội bộ; dùng **Shopify admin** làm proxy gần nhất cho app vận hành (staff-facing), Zocdoc/Fresha là phía khách nên chỉ lấy pattern chọn giờ.

| # | Pattern | App | Screen | Học gì | Không copy |
|---|---|---|---|---|---|
| 1 | Đặt lịch — chọn thông tin rồi chọn giờ | Zocdoc | `/screens/cb5374a7-017c-4eaf-8d35-7d1031d4f57f` | Gom "Scheduling details" thành các row dropdown (lý do khám, bảo hiểm, địa điểm) **trước** khi chọn giờ; ngày trống ghi rõ "No available appointments" | Luồng bệnh nhân tự đặt; app ta là lễ tân đặt hộ |
| 2 | Dashboard vận hành | Shopify | `/screens/2063df51-e95a-4a2d-a384-792cc2053144` | 3 KPI inline (Sessions / Total sales / Orders) + chip lọc thời gian + 1 biểu đồ + 1 action card ("1 Order to fulfill") | Không copy KPI doanh thu nếu vai trò không có quyền |
| 3 | Form dài chia section + lưu nháp | Shopify | `/screens/041b50f4-738c-443d-b2dd-28cd15a7b335` | Header Cancel/Save, section có tiêu đề + "View all/Edit", toast "Changes saved" nổi trên tab bar | Không copy mật độ field của e-commerce vào form khám |
| 4 | Chọn dịch vụ + thanh toán | Shopify | `/screens/529e6922-7507-444d-a06a-c32e1a6b375e` | Item dạng dòng + stepper số lượng + subtotal + CTA "Collect payment" dính đáy | Thu tiền nhanh thuộc Giai đoạn 2 — chỉ dùng cho chỉ định dịch vụ ở MVP |
| 5 | Lịch sử hoạt động / ghi chú | Shopify | `/screens/592a123a-d972-43cc-b1d6-33afaf47ca72` | Timeline nhóm theo ngày, mỗi mục có action inline, ô comment dính đáy | Không hiển thị log nội bộ cho Patient App sau này |
| 6 | Chọn nhiều mục có tìm kiếm | Shopify | `/screens/e5dabbff-f5ac-4c48-835e-a2838b816214` | Search + filter chip + checkbox theo nhóm + "1 selected" | Không copy checkbox vuông nhỏ khó chạm |
| 7 | Chọn ngày & khung giờ | Fresha | `/screens/56cfe9d3-57c1-4f2b-b8ad-5590b7eb940c` | Date strip cuộn ngang, ngày disabled mờ rõ | Slot dạng list dọc → ta đổi thành **grid 3 cột** theo yêu cầu BA |

Ảnh tham chiếu tải tạm ở `%TEMP%\opencode\mobbin\` (không commit vào repo vì là nội dung có bản quyền).

## 8. Tiêu chí hoàn thành (DoD)

- Mỗi flow có happy path + ≥1 edge case (rỗng/lỗi/mất mạng/quyền hạn).
- Mỗi vai trò chính (lễ tân · bác sỹ · CSKH) có ≥1 flow happy path + edge case.
- Sitemap phủ đủ 3 lô, ghi rõ template vs instance; đã qua `qa-sitemap` + user duyệt `H3a`.
- Flows đã qua `qa-arch` + user duyệt `H3b`.
- Wireframe Figma: mỗi màn hình 1 frame đặt tên theo `sitemap.md`, có trạng thái rỗng/lỗi cho màn danh sách.
- Review không còn lỗi `blocker`; `major` đã xử lý hoặc ghi rõ lý do giữ.
- Không có màn hình nào thuộc danh sách **Không** của BA.
