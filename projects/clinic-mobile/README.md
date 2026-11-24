# Clinic Mobile — Product Discovery & Business Analysis

> **Phần mềm Phòng khám — phiên bản Mobile**: 2 ứng dụng độc lập (Staff App · Patient App) dùng chung backend với bản Desktop.
> Tài liệu này là **đầu vào cho bước Information Architecture / User Flow**. Không chứa Sitemap, User Flow, Wireframe hay UI.

| Trường | Giá trị |
|---|---|
| Dự án | `clinic-mobile` |
| Người lập | `ux-architect` (task: Product Discovery & Business Analysis) |
| Ngày | 2026-11-24 |
| Trạng thái | `Chờ khách hàng xác nhận` — 8 câu hỏi mức `Blocker` + 8 câu `High` (xem `03-ux-analysis/open-questions.md`) |
| Phạm vi task | Product Discovery · User & Stakeholder Analysis · Business Analysis · Module Analysis · Business Rules · UX Constraints |

---

## 1. Nguồn dữ liệu & mức độ tin cậy

| Nguồn | Vai trò | Ghi chú |
|---|---|---|
| `BA_Mobile_PhanMemPhongKham.docx` — *Tài liệu Phân tích nghiệp vụ (BA), Phạm vi chức năng ứng dụng Mobile*, Công ty CP Công nghệ GSV, 08–09/2026 | **Nguồn nghiệp vụ duy nhất** | File gốc nằm ngoài workspace: `%USERPROFILE%\Downloads\`. Đây là file nhị phân `.docx`; trong phiên làm việc này **không có công cụ đọc Word** (không có shell/Python, browser desktop không kết nối) nên nội dung BA được lấy từ bản tóm tắt đã đối chiếu `projects/gsv-mobile-app/brief.md` (§1–§13). |
| `projects/gsv-mobile-app/brief.md` | Bản tóm tắt BA đã dùng cho đợt trước | Mọi trích dẫn `brief §x` trong tài liệu này = mục tương ứng của bản tóm tắt BA, không phải suy diễn thêm. |
| URD Phần mềm Phòng khám · URD/SRD Bệnh án điện tử · URD/SRD Đồng bộ Hoá đơn điện tử | Tài liệu nền mà BA rà soát | Chỉ được BA dẫn chiếu (mã FR-xx); tài liệu này **không** đọc trực tiếp các URD/SRD. |
| Dữ liệu phỏng vấn người dùng, số liệu thị trường, danh sách đối thủ | **Không có** | Không được bịa. Mọi phát biểu về người dùng là **phân tích UX từ mô tả vai trò trong BA**, không phải kết quả nghiên cứu. |

**Quy ước nhãn trong toàn bộ tài liệu:**

| Nhãn | Nghĩa |
|---|---|
| `[BA]` | Nội dung có trong BA/brief — không được thay đổi khi thiết kế |
| `[UX]` | Nhận định/đề xuất của UX, **chưa** phải yêu cầu chính thức |
| `[?]` | Thiếu dữ liệu, cần khách hàng xác nhận (map tới `Q-xx`) |
| `Giả định:` | Giả định làm việc, phải được xác nhận trước khi dựng UI high-fidelity |

**Không có trong tài liệu này (do thiếu dữ liệu):** quy mô/thị phần, đối thủ cạnh tranh đã kiểm chứng, KPI kinh doanh, mức giá, số chi nhánh, thương hiệu.

---

## 2. Cấu trúc tài liệu

```text
projects/clinic-mobile/
├── README.md                       ← file này: nguồn, quy ước, chỉ mục ID, cách dùng
├── 01-product-discovery/
│   ├── product-overview.md         ← bối cảnh, vấn đề, mục tiêu, giá trị, giới hạn mobile vs desktop
│   ├── user-stakeholder-analysis.md← 7 vai trò dùng app (+1 chưa có trong BA) + 7 bên liên quan + proto-persona
│   └── product-scope.md            ← In / Partial / Out / Phase 2 cho 2 app + ưu tiên DVF
├── 02-business-analysis/
│   ├── staff-app-modules.md        ← 8 module Staff App, mỗi module 12 mục
│   ├── patient-app-modules.md      ← 10 module Patient App, mỗi module 12 mục
│   └── business-rules.md           ← BR-01…BR-30: nội dung · app · module · nguồn BA · ảnh hưởng UX
└── 03-ux-analysis/
    ├── ux-constraints.md           ← C-01…C-20: ràng buộc thiết kế suy ra từ BA + bối cảnh mobile
    └── open-questions.md           ← Q-01…Q-24: phân loại Confirmed / Partially Defined / Unspecified / UX Recommendation
```

**Quan hệ với `projects/gsv-mobile-app/`:** cùng một nguồn BA. Thư mục đó chứa artifact của đợt trước (chỉ Staff App MVP: `brief.md`, `plan.md`, `research.md`, `ux/`). Thư mục `clinic-mobile/` là bản phân tích **đầy đủ cả 2 ứng dụng** theo cấu trúc Product Discovery → Business Analysis → UX Analysis. Khi có mâu thuẫn, **ưu tiên BA/brief**, sau đó tới tài liệu này.

---

## 3. Chỉ mục ID

| Loại ID | Định dạng | Dùng ở đâu |
|---|---|---|
| Module Staff App | `M-S1` … `M-S8` | `staff-app-modules.md`, `business-rules.md`, `open-questions.md` |
| Module Patient App | `M-P1` … `M-P10` | `patient-app-modules.md`, `business-rules.md`, `open-questions.md` |
| Feature | `F-S<module>.<n>`, `F-P<module>.<n>` (vd `F-S6.3`) | chỉ trong file module tương ứng |
| Business Rule | `BR-01` … `BR-30` | `business-rules.md` là **nguồn duy nhất**; file khác chỉ tham chiếu ID |
| UX Constraint | `C-01` … `C-20` | `ux-constraints.md` |
| Câu hỏi mở | `Q-01` … `Q-24` | `open-questions.md` là **nguồn duy nhất** |

**Nguyên tắc chống lặp:** nội dung quy tắc chỉ viết đầy đủ một lần trong `business-rules.md`; module chỉ ghi `BR-xx` + hệ quả thiết kế. Câu hỏi chỉ viết đầy đủ một lần trong `open-questions.md`; module chỉ ghi `Q-xx`.

**Danh sách module:**

| Staff App (8) | Patient App (10) |
|---|---|
| `M-S1` Authentication & Security | `M-P1` Authentication |
| `M-S2` Dashboard | `M-P2` Personal Profile |
| `M-S3` Patient Management (Hồ sơ khách hàng) | `M-P3` Appointment Booking |
| `M-S4` Reception (Quản lý tiếp đón) | `M-P4` My Appointments |
| `M-S5` Customer Care (CSKH) | `M-P5` My Medical History |
| `M-S6` Clinical / Examination (Phòng khám) | `M-P6` My Prescriptions |
| `M-S7` Payment (Thanh toán) | `M-P7` My Services |
| `M-S8` Electronic Medical Records (Bệnh án điện tử) | `M-P8` My Payments |
| | `M-P9` My Medical Records |
| | `M-P10` Notifications & Support |

**Hai ứng dụng không dùng chung sitemap, không dùng chung user flow, không dùng chung ngôn ngữ UI** — chỉ dùng chung backend. Không có module nào của Staff App xuất hiện trong Patient App (kể cả ở dạng "thu gọn").

---

## 4. Cách dùng tài liệu này ở bước tiếp theo

1. `ux-architect` đọc `product-scope.md` để biết chức năng nào được phép dựng, ở mức nào (`Có` / `Một phần`).
2. Đọc `business-rules.md` trước khi vẽ trạng thái: mỗi `BR-xx` là một điều kiện hiển thị/cho phép, thường sinh ra 1–3 state bắt buộc (khoá, chờ, lỗi, offline).
3. Đọc `ux-constraints.md` như checklist ràng buộc layout/điều hướng.
4. **Không dựng màn hình cho `Q-xx` đang ở mức `Blocker`** — phải có câu trả lời của khách hàng trước, hoặc dựng theo phương án an toàn đã ghi trong câu hỏi.

## 5. Skill & giới hạn phương pháp

- Workspace **không có** skill `product-research`, `user-persona`, `competitor-analysis`, `dvf-evaluation`, `product-requirements` (đã kiểm tra `.opencode/skills/**/SKILL.md`). Vì vậy tài liệu được viết theo cấu trúc output mô tả trong agent `product-research` + brief của task này, **không tự đặt phương pháp mới**.
- Không tạo skill mới. Không sửa file BA gốc. Không sửa file của `projects/gsv-mobile-app/`.
