# GSV Mobile App — Plan UX (Staff App)

| Trường | Giá trị |
|---|---|
| Dự án | `gsv-mobile-app` |
| Người lập | Orchestrator |
| Ngày | 2026-11-24 |
| Design System | `my-design-system` (DS mặc định) + Figma DS thật của dự án |
| Figma file | `MoRZoglm5QBEAMhABK607c` — đã kiểm tra truy cập được |
| Trạng thái | `Chờ duyệt` |

## 1. Mục tiêu đợt này

Chốt **UX MVP cho App Nội bộ (Staff App)**: user flow · IA · sitemap · wireframe low-fidelity dựng trong Figma — làm nền cho UI ở đợt sau.

**Kết quả bàn giao**

1. `research.md` — persona/JTBD/requirements bổ trợ, **chỉ dựa trên BA**, không thêm số liệu thị trường.
2. `ux/flows.md`, `ux/ia.md`, `ux/sitemap.md`, `ux/wireframe.md`.
3. Page wireframe trong Figma: `✔︎ UX – Staff App` (page mới trong file `MoRZoglm5QBEAMhABK607c`), kèm flow diagram native Figma.
4. `review/review-2026-11-24.md` — review UX/a11y/scope.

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

- App Khách hàng (Patient App) — làm đợt sau.
- Thu tiền nhanh, hoa hồng, nhập liệu bệnh án nâng cao, ký số từ xa (Giai đoạn 2 trong BA).
- UI high-fidelity, màu/font/icon chi tiết, motion spec.
- Mọi phân hệ BA đánh **Không**: Kho thuốc, Kế toán, Báo cáo chi tiết, Quản trị hệ thống, Đồng bộ HĐĐT.

## 3. Các bước thực hiện

| # | Bước | Agent | Output | Phụ thuộc |
|---|---|---|---|---|
| 0 | Đọc context, kiểm tra Figma | orchestrator | plan.md (file này) | — |
| 1 | Research bổ trợ từ BA | `product-research` | `research.md` | Bước 0 |
| 2 | Kiến trúc trải nghiệm | `ux-architect` | `ux/flows.md`, `ia.md`, `sitemap.md` | Bước 1 |
| 3 | Wireframe spec (markdown) | `ux-architect` | `ux/wireframe.md` | Bước 2 |
| 4 | Dựng wireframe + flow trong Figma | `ux-architect` (skill `ui-wireframe`, `flows-figmadesign`) | Page `✔︎ UX – Staff App` | Bước 3 |
| 5 | Review UX/a11y/scope | `design-reviewer` | `review/review-2026-11-24.md` | Bước 4 |
| 6 | Sửa theo review (tối đa 2 vòng) | agent sở hữu | file tương ứng | Bước 5 |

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

## 5. Giả định

1. BA `BA_Mobile_PhanMemPhongKham.docx` là nguồn nghiệp vụ duy nhất; không có thêm tài liệu phỏng vấn người dùng.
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
| 7 | Agent `ux-architect` khai báo skill `user-flow`/`information-architecture`/`sitemap`/`wireframe` **không tồn tại** trong workspace | Sai skill khi chạy | Dùng `ui-wireframe` + `flows-figmadesign`; ghi nhận để sửa agent sau |
| 8 | Khối lượng ~28 màn hình | Tràn scope | Chia 3 lô, duyệt từng lô |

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
- Sitemap phủ đủ 3 lô, ghi rõ template vs instance.
- Wireframe Figma: mỗi màn hình 1 frame đặt tên theo `sitemap.md`, có trạng thái rỗng/lỗi cho màn danh sách.
- Review không còn lỗi `blocker`; `major` đã xử lý hoặc ghi rõ lý do giữ.
- Không có màn hình nào thuộc danh sách **Không** của BA.
