# Thông báo

| Mục | Nội dung |
|---|---|
| Tên thực thể | Thông báo |
| Mã | notification |
| Module | M-P10 (Trung tâm thông báo, Cài đặt thông báo) · push cho cả 2 app (Staff + Patient) |
| Màn dùng | P-10 · P-54 · P-60 · S-10 · S-62 |
| Khoá chính | `id` — chưa có bằng chứng: bundle API **không có** resource thông báo (api-notes.md §3), web chỉ có `Chuông thông báo` + badge ở header (modules.md §2) → Q-86 |
| Quan hệ | n–1 Người nhận (Nhân viên **hoặc** Khách hàng) · 0–1 bản ghi liên quan (Lịch hẹn / Khiếu nại / Việc CSKH / Phiếu thu / Gói dịch vụ) · 1–n Cài đặt nhận thông báo (chưa có) |
| Mức đủ | Một phần — 7% trường Đủ (1/14) · 11 trường Mobile-only · 2 trường `[?]`. Lý do: **không có backend thông báo** (api-notes.md §3 không có resource; gap-vs-ba M-P10 ghi "Mẫu thông báo, đánh giá dịch vụ — web không có"); danh mục loại thông báo chỉ suy từ **danh sách push mà brief §7/§9 yêu cầu**, chưa phải enum của hệ thống |

> **Cách đọc bảng:** `Kiểu = ?` nghĩa là **chưa có bằng chứng** về kiểu/độ dài — không suy diễn `varchar(n)`. Mỗi `?` đều có mã `Q-xx` ở cột `Kiểm tra` hoặc `Trạng thái`, chi tiết ở `index.md` §4.
> **Mobile-only:** hầu hết trường ở đây thuộc loại "chưa có trên hệ thống thật, do brief yêu cầu" → cột `Trạng thái` ghi `Mobile-only`, cột `Nguồn` ghi rõ `Brief §7` / `Brief §9` / `api-notes.md §3 (chỉ có tên resource)`. **Không** coi đây là schema đã chốt; wireframe P-60 chỉ dựng khung + trạng thái rỗng cho tới khi trả lời Q-86…Q-90.

## Trường

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `id` | Khoá thông báo | ? | ? | NOT NULL | Hệ thống sinh | unique | Chưa có resource/endpoint thông báo trong bundle (api-notes.md §3) → khoá, nơi lưu lịch sử chưa xác nhận (Q-86) | read-only (không hiện) | api-notes.md §3 (không có resource) · modules.md §2 (`Chuông thông báo`) | [?] Q-86 |
| 2 | `audience` | Đối tượng nhận | enum(doi_tuong_nhan) | 1 giá trị | NOT NULL | — | `Nhân viên` · `Khách hàng` | Mobile-only: quyết định bộ lọc + loại thông báo được phép nhận; brief §9 tách 2 danh sách push riêng cho Staff và Patient | segmented · filter | Brief §9 (Push notification — Staff / Patient) · IA §5.2 P-60 · IA §4.2 | Mobile-only |
| 3 | `type` | Loại thông báo | enum(loai_thong_bao) | 1 giá trị | NOT NULL | — | Staff: `Việc CSKH đến hạn` · `Khiếu nại mới` · `Lịch hẹn sắp tới` · `Cảnh báo hết hàng` · `Cảnh báo hết hạn`. Patient: `Xác nhận đặt lịch` · `Nhắc lịch hẹn` · `Sinh nhật` · `Nhắc tái khám` · `Kết quả xử lý khiếu nại` · `Khuyến mãi` | Mobile-only: 11 giá trị **suy trực tiếp** từ câu chữ brief §7/§9, chưa phải enum hệ thống; mã kỹ thuật từng loại chưa có (Q-86) | chip · icon · toggle (P-54) | Brief §9 · Brief §7 (nhận thông báo nhắc lịch, tái khám, sinh nhật, khuyến mãi) | Mobile-only |
| 4 | `title` | Tiêu đề | ? | ? | ? | — | — | Mobile-only: chưa có mẫu thông báo nào (gap-vs-ba M-P10) → độ dài bị giới hạn bởi push payload (Q-87) | text · 1 dòng | Brief §9 · IA §5.2 P-60 · gap-vs-ba.md M-P10 | Mobile-only |
| 5 | `body` | Nội dung | text | ? | ? | — | — | Mobile-only · có thể chứa **dữ liệu y tế** (nhắc tái khám, kết quả khiếu nại) → phải che khi dựng wireframe; độ dài + có biến thể ngắn/dài chưa có (Q-87) | text · 2–3 dòng | Brief §9 · IA §5.2 P-60 | Mobile-only |
| 6 | `recipient_id` | Người nhận | ? | ? | NOT NULL | — | ? — FK `staff.staff_id` khi `audience = Nhân viên`, FK `customer.ma_kh` khi `audience = Khách hàng` (khoá đa hình, chưa chốt) — Q-88 | Không cho phép nhận thông báo của người khác (brief §9: mỗi tài khoản chỉ thấy dữ liệu của chính mình) | read-only (không hiện) | Brief §9 · IA §5.2 P-60 · api-notes.md §2 (`profile.user_id`) | [?] Q-88 |
| 7 | `ref_type` | Loại bản ghi liên quan | enum(loai_ban_ghi_lien_quan) | 1 giá trị | NULL | — | `Lịch hẹn` · `Khiếu nại` · `Việc CSKH` · `Phiếu thu` · `Gói dịch vụ` | Mobile-only · dùng để chạm thông báo mở **đúng bản ghi** (IA §4.4 "Từ push → mở đúng bản ghi"); danh sách giá trị suy từ các màn đích, chưa có ở backend (Q-88) | read-only (không hiện) | IA §4.4 (quy tắc điều hướng từ push) · IA §5.3 (chạm thông báo → bản ghi liên quan) | Mobile-only |
| 8 | `ref_id` | Bản ghi liên quan | ? | ? | NULL | — | ? — khoá của bản ghi đích theo `ref_type` (đa hình) — Q-88 | Nếu bản ghi đã bị xoá/huỷ → mở màn danh sách tương ứng kèm thông báo ngắn | read-only (không hiện) | IA §4.4 · IA §5.3 | Mobile-only |
| 9 | `channel` | Kênh gửi | enum(kenh_thong_bao) | 1 giá trị | ? | `Push` | `Push` · `Trong app` | Mobile-only · brief chỉ nói "push notification"; chưa rõ có thông báo trong app (chuông) song song push hay không (Q-89) | read-only (không hiện) | Brief §9 · modules.md §2 (`Chuông thông báo`) | Mobile-only |
| 10 | `sent_at` | Thời điểm gửi | timestamptz | dd/MM/yyyy HH:mm | ? | Thời điểm gửi | — | Mobile-only · P-60 sắp xếp giảm dần theo trường này (nhóm Hôm nay / Trước đó) — Q-89 | read-only | IA §5.2 P-60 · Brief §9 | Mobile-only |
| 11 | `read_at` | Đã đọc lúc | timestamptz | dd/MM/yyyy HH:mm | NULL | — | — | Mobile-only · NULL = chưa đọc; hành vi đánh dấu đã đọc (mở thông báo hay bấm "Đánh dấu đã đọc tất cả") chưa có trong brief (Q-89) | read-only (không hiện) | IA §5.2 P-60 · Brief §9 | Mobile-only |
| 12 | `is_read` | Đã đọc | boolean | true / false | NOT NULL | `false` | — | Mobile-only · trường suy ra (derived) từ `read_at` để danh sách hiển thị chấm "chưa đọc" không phải so sánh thời gian | chấm trạng thái · filter | IA §5.2 P-60 | Mobile-only |
| 13 | `delivery_status` | Trạng thái gửi | enum(trang_thai_gui) | 1 giá trị | ? | `Chờ gửi` | `Chờ gửi` · `Đã gửi` · `Gửi lỗi` | Mobile-only: **chưa có trong brief** — chỉ cần nếu phải gửi lại khi khách không nhận được push; chốt trước khi đưa vào wireframe (Q-89) | read-only (không hiện) | Brief §9 (chỉ nêu "push notification") · IA §7 (lỗi mạng / thử lại) | Mobile-only |
| 14 | `unread_count` | Số thông báo chưa đọc | integer | Số nguyên ≥ 0 | NOT NULL | 0 | — | Trường suy ra (derived) đếm theo `is_read = false`; hiển thị badge trên chuông header — web đã có `Chuông thông báo` + badge (modules.md §2) | badge · read-only | modules.md §2 (`Chuông thông báo` có badge) · IA §5.2 P-60 · IA §4.2 | Đủ |

**Ngoài phạm vi thực thể:** **Cài đặt nhận thông báo** (P-54, S-62 — bật/tắt theo loại) là thực thể riêng (bảng tuỳ chọn người dùng × loại thông báo), chưa có bằng chứng → Q-90, **không** tạo bảng khi chưa chốt. Nội dung marketing/khuyến mãi (mẫu, lịch gửi) giữ ở Desktop, ngoài phạm vi mobile.

## Quan hệ

| Từ thực thể | Kiểu | Đến thực thể | Khoá nối | Ghi chú |
|---|---|---|---|---|
| Thông báo | n–1 | Nhân viên | `recipient_id` → `staff.staff_id` | Khi `audience = Nhân viên` |
| Thông báo | n–1 | Khách hàng | `recipient_id` → `customer.ma_kh` | Khi `audience = Khách hàng`; khoá đa hình (Q-88) |
| Thông báo | 0–1 | Lịch hẹn | `ref_type = Lịch hẹn` + `ref_id` | Nhắc lịch, xác nhận đặt lịch (brief §9) |
| Thông báo | 0–1 | Khiếu nại | `ref_type = Khiếu nại` + `ref_id` | "Kết quả xử lý khiếu nại" cho khách, "Khiếu nại mới" cho nhân viên |
| Thông báo | 0–1 | Việc CSKH | `ref_type = Việc CSKH` + `ref_id` | Push nhắc việc CSKH cho Staff (brief §9) |
| Thông báo | 0–1 | Phiếu thu | `ref_type = Phiếu thu` + `ref_id` | Chưa thấy trong brief — để mở khi có nhắc công nợ (Q-88) |
| Thông báo | 0–1 | Gói dịch vụ | `ref_type = Gói dịch vụ` + `ref_id` | Nhắc tái khám / sắp hết buổi (brief §7) |
| Thông báo | 1–n | Cài đặt nhận thông báo | ? | Chưa có thực thể (Q-90) |

## Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-86 | Backend đã có bảng/endpoint thông báo chưa (bundle không có resource; web chỉ có chuông + badge); lịch sử thông báo lưu ở đâu, khoá gì; bộ **mã loại thông báo** chính thức gồm những gì? | `id` · `type` | Backend/BA |
| Q-87 | Giới hạn ký tự của `Tiêu đề` / `Nội dung` trên push (FCM/APNs); có **mẫu thông báo** soạn sẵn cho từng loại không; nội dung nào bị cấm đưa vào push (dữ liệu y tế nhạy cảm)? | `title` · `body` | BA/backend |
| Q-88 | `Người nhận` là nhân viên hay khách (khoá đa hình hay 2 bảng riêng); 1 thông báo gửi nhiều người thì mỗi người 1 bản ghi hay 1 bản ghi nhiều người nhận; `ref_type`/`ref_id` có tồn tại để mở đúng bản ghi không? | `recipient_id` · `ref_type` · `ref_id` | Backend |
| Q-89 | Có thông báo **trong app** song song push không; `Trạng thái gửi` + cơ chế gửi lại khi khách không nhận push có cần không; đánh dấu đã đọc theo hành vi nào (mở thông báo / nút "Đọc tất cả")? | `channel` · `delivery_status` · `sent_at` · `read_at` | BA/backend |
| Q-90 | Cài đặt nhận thông báo (P-54 của khách, S-62 của nhân viên): danh mục loại được bật/tắt, có bắt buộc nhận loại giao dịch (nhắc lịch, kết quả khiếu nại) không, lưu ở đâu? | (Cài đặt nhận thông báo) | BA/backend |
