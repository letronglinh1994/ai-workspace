# Từ điển dữ liệu — GSV Mobile App

> **Phạm vi:** 10 thực thể Must-have suy ra từ `ux/IA-Architecture.md` §3 và `research/web-system/`.
> **Đợt này (pilot):** chỉ **Khách hàng** — để user duyệt schema trước khi làm 9 thực thể còn lại.
> **Nguồn:** `research/web-system/` (khảo sát web 26/11/2026) · `brief.md` · `IA-Architecture.md` · tài liệu BA (M-S1…M-S8, M-P1…M-P10).
> **Trạng thái:** bản nháp chờ duyệt — mọi ô `?` / `[?]` là chỗ **chưa có bằng chứng**, không phải chỗ bỏ trống.

## 1. Danh mục thực thể

| # | Thực thể | Mã | Module | Mức đủ | File | Trạng thái |
|---|---|---|---|---|---|---|
| 1 | Khách hàng | `customer` | M-S3 · M-S4 · M-P2 | Một phần (29% trường Đủ) | `khach-hang.md` | Đủ file |
| 2 | Lịch hẹn | `appointment` | M-S4 · M-P3 · M-P4 | Chưa đánh giá | `lich-hen.md` | Chưa làm |
| 3 | Ca khám | `examination` | M-S6 · M-P5 | Chưa đánh giá | `ca-kham.md` | Chưa làm |
| 4 | Đơn thuốc | `prescription` | M-S6 · M-P6 | Chưa đánh giá | `don-thuoc.md` | Chưa làm |
| 5 | Phiếu thu | `payment_voucher` | M-S7 · M-P8 | Chưa đánh giá | `phieu-thu.md` | Chưa làm |
| 6 | Việc CSKH | `care_task` | M-S5 · M-P10 | Chưa đánh giá | `viec-cskh.md` | Chưa làm |
| 7 | Khiếu nại | `complaint` | M-S5 · M-P10 | Chưa đánh giá | `khieu-nai.md` | Chưa làm |
| 8 | Gói dịch vụ | `service_package` | M-S3 · M-P7 | Chưa đánh giá | `goi-dich-vu.md` | Chưa làm |
| 9 | Nhân viên / Chi nhánh / Vai trò | `staff` / `branch` / `role` | M-S1 · M-S2 · toàn hệ thống | Chưa đánh giá | `nhan-vien-chi-nhanh.md` | Chưa làm |
| 10 | Thông báo | `notification` | M-P10 · push cả 2 app | Chưa đánh giá | `thong-bao.md` | Chưa làm |

> Thực thể #9 gộp 3 bảng vì luôn được dùng cùng nhau (chọn chi nhánh, người tạo, người xử lý, phân quyền menu). Khi làm sẽ tách bảng trường theo từng bảng, giữ một file.

## 2. Quy ước key của dự án

1. **`snake_case`**, tiếng Anh không dấu, không viết hoa, không tiền tố tên bảng (`full_name`, không `customer_full_name`).
2. **Không dùng tiền tố `m_` cho trường mobile-only.** Chọn cách thứ hai của skill: đánh dấu bằng cột `Trạng thái = Mobile-only` + ghi `Mobile-only` ở cột `Nguồn`. Lý do: mobile và Desktop dùng chung backend, tiền tố sẽ tạo cảm giác "hai bộ dữ liệu".
3. **Hậu tố quy ước:** `_id` cho khoá ngoại (`branch_id`, `care_staff_id`) · `_at` cho thời điểm (`created_at`, `last_transaction_at`) · `_label` / `_display` cho giá trị suy ra để hiển thị · `_count` / `_total` cho số tổng hợp.
4. **Key giữ theo tên nghiệp vụ web** khi web đã có khái niệm: `ma_kh`, `hang`, `nguon_kh`. Không đổi sang `customer_code` / `tier` để dev đối chiếu API `customer` nhanh.
5. **Nhãn UI** giữ nguyên văn của web (`Họ tên`, `Điện thoại`, `Hạng`…), trừ chỗ `glossary.md §4` yêu cầu đổi (`Số điện thoại` ở màn có chỗ rộng, `Điện thoại` trong bảng hẹp).
6. **Enum** đặt tên `enum(<nhóm_snake_case>)` theo nhóm nghiệp vụ, không theo bảng: `enum(gioi_tinh)`, `enum(tinh_thanh)`.
7. **Kiểu `?`** = chưa có bằng chứng về kiểu/độ dài. Không suy diễn `varchar(n)`, `text`, `char(n)`. Trường có kiểu `?` bắt buộc có `Q-xx` ở `Kiểm tra` hoặc `Trạng thái`.
8. **`Null = ?`** = web không công bố ràng buộc DB. Dấu `*` trên form web chỉ ghi vào `Control UI` (mức giao diện), không suy ra `NOT NULL`.
9. **PII** ghi ở cột `Kiểm tra`: họ tên, SĐT, email, địa chỉ, ngày sinh, dữ liệu bệnh án. Không dùng dữ liệu khách thật trong ảnh chụp / file mẫu.
10. **Mã câu hỏi:** `Q-01…Q-21` đã dùng trong `IA-Architecture.md`. Từ điển dữ liệu dùng **từ `Q-30`** để không trùng; khi cần tham chiếu câu hỏi của IA thì ghi rõ `IA Q-12`.

## 3. Coverage đợt pilot

| Chỉ số | Giá trị |
|---|---|
| Thực thể có file | 1 / 10 |
| Trường đã ghi (Khách hàng) | 17 |
| Trường `Đủ` | 5 — `dob` · `gender` · `province` · `created_at` · `stt` |
| Trường `Một phần` | 8 — `ma_kh` · `full_name` · `phone` · `branch_id` · `address` · `created_by` · `last_transaction_at` · `care_staff_id` |
| Trường `Mobile-only` | 1 — `email` |
| Trường `[?]` | 3 — `ward` (Q-34) · `hang` (Q-32) · `nguon_kh` (Q-33) |
| Màn có mapping | 15 mã màn / 17 dòng mapping — S-20 · S-21 · S-21a · S-22 · S-24 · S-30 · S-40 · S-45 · S-46 · P-02 · P-03 · P-50 · P-51 · P-52 · P-53 |
| Phủ hết cột danh sách web `/customer` | 14/14 `tableHeaders` có trường tương ứng |
| Phủ hết field form `Thêm mới` web | 9/9 (khối `Thông tin chi tiết` mở ra trống → Q-39) |

Kiểm tra schema:

```bash
python3 .opencode/skills/ux-design/ux-data-dictionary/scripts/audit-data-dictionary.py projects/gsv-mobile-app/ux/data-model
```

## 4. Câu hỏi mở (gom từ toàn bộ file thực thể)

| Mã | Câu hỏi | Ảnh hưởng trường | Cần ai |
|---|---|---|---|
| Q-30 | Độ dài tối đa + định dạng của `ma_kh`, `full_name`, `phone`, `address` (maxLength, ký tự cho phép, mask)? | `ma_kh` · `full_name` · `phone` · `address` | Backend/BA |
| Q-31 | Hệ thống trung tâm có field email khách hàng không; độ dài, chuẩn xác thực, có bắt buộc? | `email` | Backend |
| Q-32 | `Hạng` khách hàng: bao nhiêu bậc, tên gọi, ai gán, có hiển thị trên mobile? | `hang` | BA |
| Q-33 | Danh mục `Nguồn KH` gồm giá trị nào? | `nguon_kh` | BA |
| Q-34 | Danh mục `Xã/Phường` lấy từ API nào, phụ thuộc mã tỉnh, có cần offline? | `ward` | Backend |
| Q-35 | `Ngày giao dịch` định nghĩa là gì, kiểu date hay timestamp? | `last_transaction_at` | BA |
| Q-36 | `Nhân viên chăm sóc` có trùng `Tele phụ trách` / `Telesale` không, khoá nối bảng nào? | `care_staff_id` | BA/backend |
| Q-37 | Ràng buộc DB: trường nào `NOT NULL`; mobile có được bắt buộc thêm SĐT / chặn ngày sinh tương lai? | `full_name` · `phone` · `dob` · `address` | Backend/BA |
| Q-38 | Cho phép trùng số điện thoại không; SĐT lưu `0xxxxxxxxx` hay `+84…`? | `phone` | Backend |
| Q-39 | Khối `Thông tin chi tiết` của form web (mở ra trống) là gì, có lên mobile? | (toàn thực thể) | BA |
| Q-40 | "Phân loại KH" ở brief §7 có phải `Hạng` không; "phân loại VIP" là trường nào? | `hang` | BA |
| Q-41 | `Mã KH` unique toàn hệ thống hay theo chi nhánh; bảng `branch`/`staff` dùng khoá `id` hay mã nghiệp vụ? | `ma_kh` · `branch_id` · `created_by` · `care_staff_id` | Backend |
| Q-42 | Hồ sơ khách có trạng thái (hoạt động / ngưng / xoá mềm) không; S-20 có lọc trạng thái? | (toàn thực thể) | BA/backend |
| Q-43 | Liên kết tài khoản Patient App ↔ hồ sơ khách nằm ở trường nào; 1 khách có nhiều tài khoản? | (chưa có trường) | Backend/BA |

## 5. Việc tiếp theo

1. User duyệt schema của `khach-hang.md` (đặc biệt cột `Kiểu = ?` — có chấp nhận cách ghi này không).
2. Trả lời Q-30…Q-38 trước khi dựng wireframe S-20/S-21a/S-22 (độ dài + mask quyết định `maxLength` và keyboard).
3. Làm 9 thực thể còn lại theo cùng mẫu; thứ tự ưu tiên: Lịch hẹn → Ca khám → Phiếu thu → Việc CSKH → Khiếu nại → Đơn thuốc → Gói dịch vụ → Nhân viên/Chi nhánh → Thông báo.
