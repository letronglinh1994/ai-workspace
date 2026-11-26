---
name: UX Data Dictionary
description: Lập từ điển dữ liệu dạng bảng kiểu SQL mỗi khi khảo sát hệ thống thật (web/app/API/DB) và trước khi vẽ wireframe — trường, kiểu, độ dài, null, enum/FK, quy tắc kiểm, control UI, nguồn, trạng thái; kèm mapping màn ↔ trường và script audit coverage.
---

# UX Data Dictionary

> **Đường dẫn:** `.opencode/skills/ux-design/ux-data-dictionary/SKILL.md` · **Nhóm:** UX Design · **Vai trò:** biến khảo sát hệ thống thật thành bảng dữ liệu đọc được, dùng làm checklist khi dựng wireframe.
> **Load cùng:** `ui-naming` (đặt tên khối/màn) · `ui-data-table` (khi dựng bảng trên Figma).

## Dùng khi

- Khảo sát hệ thống thật: crawl web, đọc app, đọc API/Swagger, xem DB, chụp màn hình có bảng/form.
- Chuẩn bị **wireframe**: mỗi ô nhập, mỗi cột danh sách phải có trường tương ứng trong từ điển.
- Người dùng nói: "thông tin người dùng có những dữ liệu gì", "định dạng là gì", "có bắt buộc không", "bảng dữ liệu", "data model", "schema", "từ điển dữ liệu".
- Ai dùng: `ux-product-research` (thu thập bằng chứng field) và `ux-architect` (chốt thực thể, kiểu, quan hệ).

## Không dùng khi

- Chỉ cần danh sách màn hình/điều hướng → IA (`ux/IA-Architecture.md`).
- Chỉ cần luồng → `flows-figmadesign`.
- Đã có DB schema chính thức do backend cung cấp → vẫn dùng skill này để **đối chiếu**, nhưng nguồn ghi là `Backend`, không suy diễn lại.

## Nguyên tắc bất biến

1. **Một dòng = một trường.** Không gộp "Họ tên / SĐT" vào một dòng.
2. **Không bịa.** Không thấy thì ghi `[?]` + mã câu hỏi (`Q-xx`). Không tự đặt độ dài, enum, kiểu nếu chưa có bằng chứng.
3. **Mỗi trường có nguồn.** Route web / file khảo sát / ảnh chụp / API / BA. Không có nguồn = chưa xong.
4. **Key là `snake_case`**, tiếng Anh không dấu (`ho_ten` → `full_name` hoặc giữ `ho_ten` nếu BA đã đặt; chọn **một** quy ước cho cả dự án và ghi ở `index.md`).
5. **Kiểu theo danh sách chuẩn** (xem `references/field-schema.md`), không viết "chữ", "số" chung chung.
6. **Enum phải đủ giá trị**, ghi đúng nhãn hiển thị; thiếu giá trị → `[?]`, không đoán.
7. **Phân biệt 3 loại trường:** lưu DB (`stored`) · suy ra/hiển thị (`derived`) · chỉ có trên mobile (`mobile-only`). Cột `Nguồn` ghi rõ.
8. **PII phải đánh dấu** (họ tên, SĐT, địa chỉ, ngày sinh, dữ liệu bệnh án) để không đưa dữ liệu thật vào ảnh/repo.
9. **Trường phải map được về màn.** Trường không thuộc màn nào trong phạm vi = không đưa vào từ điển (hoặc ghi rõ ngoài phạm vi).

## Output

```
projects/<slug>/ux/data-model/
├─ index.md              # danh mục thực thể · quy ước key · coverage · câu hỏi mở
├─ <entity>.md           # 1 file / thực thể (khach-hang.md, lich-hen.md, …)
└─ screens-fields.md     # mapping màn ↔ trường (màn nào đọc/ghi trường nào)
```

Tên file: slug tiếng Việt không dấu, gạch ngang (`khach-hang.md`). Tên thực thể trong bảng giữ tiếng Việt có dấu.

## Schema bắt buộc

### A. Header mỗi file thực thể

| Mục | Nội dung |
|---|---|
| Tên thực thể | Khách hàng |
| Mã | `customer` |
| Module | M-S3, M-P2 |
| Màn dùng | S-20, S-21a, S-22, P-50, P-51, P-52 |
| Khoá chính | `ma_kh` (text, hệ thống sinh) |
| Quan hệ | 1–n Lịch hẹn · 1–n Phiếu thu · n–n Gói dịch vụ |
| Mức đủ | Đủ / Một phần / Thiếu — kèm % và lý do |

### B. Bảng trường (bảng chính)

| # | Trường (key) | Nhãn UI | Kiểu | Độ dài / định dạng | Null | Mặc định | Miền giá trị / FK | Kiểm tra | Control UI | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `ma_kh` | Mã khách hàng | varchar(20) | `KH` + 6 số | NOT NULL | hệ thống sinh | unique | không sửa được trên mobile | read-only | Web `/customer` | Đủ |
| 2 | `full_name` | Họ tên | varchar(100) | 2–100, cho phép dấu | NOT NULL | — | — | không rỗng, không chứa số | text | Form `Thêm mới` | Đủ |
| 3 | `gender` | Giới tính | enum | 1 giá trị | NULL | — | `Nam` · `Nữ` | — | select | Form + `enums.md` | Đủ |
| 4 | `email` | Email | varchar(254) | RFC 5322 | NULL | — | — | regex email | text, keyboard email | `[?]` web không có field | `[?] Q-12` |

Cột `Null` ghi **NOT NULL / NULL / `?`** (mức DB). Bắt buộc ở UI ghi bằng dấu `*` trong `Control UI` (ví dụ `text*`) — DB và UI có thể khác nhau, không được lẫn.

Cột `Trạng thái` chỉ nhận: `Đủ` · `Một phần` · `Mobile-only` · `[?] Q-xx`.

### C. Bảng phụ (nếu cần)

- **Quan hệ:** `Từ thực thể` · `Kiểu (1-1/1-n/n-n)` · `Đến thực thể` · `Khoá nối` · `Ghi chú`.
- **Câu hỏi mở:** `Q-xx` · `Câu hỏi` · `Ảnh hưởng trường` · `Cần ai` (BA/backend/user).

## Quy trình 6 bước

1. **Thu bằng chứng.** Đọc `screens.json` (`tableHeaders`), `forms.json`/`forms.md`, `enums.md`, `options.json`, `filter-options.json`, `api-notes.md`, ảnh chụp form/bảng. Mỗi field ghi lại nguồn ngay khi thấy.
2. **Gom theo thực thể**, không theo màn. Cùng một field xuất hiện ở 5 màn vẫn là 1 dòng; mapping nằm ở `screens-fields.md`.
3. **Chuẩn hoá.** Đặt key, chọn kiểu, ghi độ dài/định dạng, null, enum/FK. Không suy ra độ dài từ ảnh chụp.
4. **Đánh dấu thiếu.** `[?]` + `Q-xx`; thêm dòng vào bảng câu hỏi mở của `index.md`.
5. **Mapping màn ↔ trường.** Với từng màn trong sitemap: trường nào đọc, trường nào ghi, control gì, trạng thái empty/error dùng field nào.
6. **Audit** bằng `scripts/audit-data-dictionary.py`, sửa tới khi đạt ngưỡng.

## Ngưỡng audit (báo xong khi đạt hết)

| Chỉ số | Ngưỡng |
|---|---|
| Tỷ lệ trường có `Nguồn` | 100% |
| Trường có `Kiểu` hợp lệ | 100% |
| `[?]` có mã `Q-xx` | 100% |
| Trường trùng key trong cùng thực thể | 0 |
| Màn trong phạm vi có ≥1 dòng trong `screens-fields.md` | 100% màn Must-have |
| Thực thể trong phạm vi có file riêng | 100% |

Chạy:

```bash
python3 .opencode/skills/ux-design/ux-data-dictionary/scripts/audit-data-dictionary.py projects/<slug>/ux/data-model
```

Script in bảng coverage + danh sách lỗi; exit code `1` nếu dưới ngưỡng.

## Đối chiếu khi lên wireframe (bắt buộc)

- Mỗi khối trong `wireframe.md` ghi **key trường** thay vì mô tả mơ hồ: `Field/ho_ten`, `Field/gender`.
- Field xuất hiện trên wireframe mà **không có** trong từ điển = **blocker**, dừng và bổ sung từ điển trước.
- Trường trong từ điển mà không màn nào dùng = ghi rõ `ngoài phạm vi mobile` hoặc xoá khỏi phạm vi, không để lửng lơ.
- Độ dài/định dạng trong từ điển là căn cứ cho `maxLength`, keyboard, mask, validation của wireframe và UI.

## Dựng bảng trên Figma

- Dùng component bảng sẵn có của file (`Table/Header Cell`, `Table/Cell`), **không vẽ lại bằng rectangle + text tay**.
- Section: `Section/<Tên dự án> · Data Dictionary`; mỗi thực thể một card, tên `Card/<Entity>`; bảng `Table/<Entity>`.
- Mọi text dùng text style của DS; fill/viền bind token; 0 hex thô.
- **Không override ở instance** để né lỗi của master (truncation, maxLines, màu chữ…). Sửa ở master/component property rồi instance dùng property — theo `.opencode/skills/design-system/references/fix-at-source.md`.
- Layer naming theo `layer-naming.md`.

## Checklist trước khi báo xong

- [ ] Đủ file cho 100% thực thể trong phạm vi + `index.md` + `screens-fields.md`
- [ ] 100% trường có kiểu, độ dài/định dạng, null, nguồn, trạng thái
- [ ] Enum ghi đủ giá trị thật; FK ghi rõ thực thể đích
- [ ] `[?]` nào cũng có `Q-xx` và nằm trong danh sách câu hỏi mở
- [ ] 100% màn Must-have có mapping trường
- [ ] Chạy `audit-data-dictionary.py` → 0 lỗi
- [ ] Nếu dựng Figma: 0 text rời, 0 hex thô, 0 tên layer mặc định, 0 override né master

## File trong skill

| File | Dùng cho |
|---|---|
| `references/field-schema.md` | Định nghĩa từng cột, danh sách kiểu dữ liệu, quy ước key, ví dụ enum/FK, cách ghi trạng thái |
| `templates/entity.md` | Template copy ra `ux/data-model/<entity>.md` |
| `scripts/audit-data-dictionary.py` | Đo coverage + bắt lỗi schema, in bảng markdown |
