# Field schema — quy ước chi tiết

> Dùng cùng `ux-data-dictionary/SKILL.md`. Mục đích: mọi người ghi cùng một cách, để bảng đọc được như schema SQL mà vẫn hiểu khi lên wireframe.

## 1. Cột trong bảng trường

| Cột | Bắt buộc | Ghi gì | Ví dụ |
|---|---|---|---|
| `#` | ✔ | Số thứ tự trong thực thể | `12` |
| `Trường (key)` | ✔ | `snake_case`, duy nhất trong thực thể | `full_name` |
| `Nhãn UI` | ✔ | Đúng nhãn người dùng thấy trên hệ thống thật | `Họ tên` |
| `Kiểu` | ✔ | Lấy từ §2 | `varchar(100)` |
| `Độ dài / định dạng` | ✔ với chuỗi/số/ngày | Độ dài, mask, format | `2–100`, `dd/MM/yyyy`, `10–11 số` |
| `Null` | ✔ | `NOT NULL` · `NULL` · `?` | `NOT NULL` |
| `Mặc định` | — | Giá trị mặc định của hệ thống | `Chưa thực hiện` |
| `Miền giá trị / FK` | ✔ khi enum/FK | Đủ giá trị enum, hoặc `FK customer.ma_kh` | `Nam` · `Nữ` |
| `Kiểm tra` | — | Rule kiểm tra hợp lệ | `không rỗng, không chứa số` |
| `Control UI` | ✔ | Control + dấu `*` nếu bắt buộc ở UI | `text*`, `select`, `date`, `searchable` |
| `Nguồn` | ✔ | Route / file / ảnh / API / BA | `Web /customer` · `forms.md §1` |
| `Trạng thái` | ✔ | `Đủ` · `Một phần` · `Mobile-only` · `[?] Q-xx` | `[?] Q-12` |

## 2. Danh sách kiểu dữ liệu

| Nhóm | Kiểu | Ghi chú |
|---|---|---|
| Định danh | `uuid` · `varchar(n)` · `char(n)` · `text` | `text` chỉ khi không giới hạn thật (ghi chú, mô tả) |
| Số | `smallint` · `integer` · `bigint` · `decimal(p,s)` · `double` | Tiền dùng `decimal(12,0)` (VND) trừ khi BA nói khác |
| Thời gian | `date` · `time` · `timestamp` · `timestamptz` | Lưu ISO; hiển thị `dd/MM/yyyy` |
| Logic | `boolean` | Không dùng `0/1` trừ khi hệ thống thật lưu vậy (ghi chú) |
| Enum | `enum(<tên>)` | Khai báo giá trị ở cột `Miền giá trị` |
| Quan hệ | `FK <entity>.<key>` | Ví dụ `FK customer.ma_kh` |
| Cấu trúc | `jsonb` · `array<kiểu>` | Chỉ khi API trả về thật |
| Tệp | `file(url)` · `image(url)` | Ghi loại tệp + giới hạn dung lượng nếu biết |

Không dùng: `string`, `number`, `chữ`, `số`, `text(100)`.

## 3. Quy ước key

- `snake_case`, không dấu, không viết hoa, không tiền tố bảng (`full_name`, không `customer_full_name`).
- Một khái niệm = một key. `Họ tên` ở mọi màn đều là `full_name`.
- Key hệ thống: `id` (uuid) hoặc mã nghiệp vụ (`ma_kh`, `ma_phieu`). Ghi rõ cái nào là khoá chính ở header.
- Trường suy ra thêm hậu tố: `_count`, `_total`, `_label`, `_display` (ví dụ `conlai_total`).
- Trường mobile-only thêm tiền tố `m_` hoặc ghi `Mobile-only` ở trạng thái — chọn một, ghi ở `index.md`.

## 4. Null và bắt buộc

- `Null` = mức dữ liệu (DB/API). `Control UI` có `*` = mức giao diện.
- Không suy `NOT NULL` từ dấu `*` trên form web; nếu không xác nhận được thì ghi `?`.
- Trường `NOT NULL` + có `Mặc định` thì ghi cả hai.

## 5. Enum

- Ghi đủ giá trị, đúng nhãn hiển thị, phân cách `·`.
- Có mã kỹ thuật thì ghi `Nhãn (code)`, ví dụ `Chưa thực hiện (pending)`.
- Danh mục trống trên hệ thống thật → `[?] Q-xx`, không tự điền giá trị nghiệp vụ.

## 6. Trạng thái

| Giá trị | Nghĩa |
|---|---|
| `Đủ` | Có bằng chứng đầy đủ: kiểu, độ dài, enum, control |
| `Một phần` | Có field nhưng thiếu kiểu/độ dài/enum — ghi rõ thiếu gì ở `Kiểm tra` |
| `Mobile-only` | Không có trên hệ thống thật, do BA/brief yêu cầu |
| `[?] Q-xx` | Chưa có dữ liệu; phải có mã câu hỏi trong `index.md` |

## 7. Mapping màn ↔ trường (`screens-fields.md`)

| Cột | Ghi gì |
|---|---|
| `Màn` | Mã màn theo sitemap (`S-21a`, `P-51`) + tên |
| `Trường` | Danh sách key, phân cách `·` |
| `Đọc/Ghi` | `R` · `W` · `RW` |
| `Control` | text, select, date, searchable, readonly… |
| `Ghi chú` | Ẩn theo quyền, chỉ hiện khi có dữ liệu, format đặc biệt |

## 8. Đối chiếu với wireframe

- Wireframe ghi `Field/<key>` cho từng ô.
- Bảng danh sách ghi thứ tự cột bằng key: `ma_kh · full_name · phone · gender · dob`.
- Sai lệch giữa từ điển và wireframe = blocker; sửa từ điển trước, không sửa wireframe cho khớp bằng cách bịa field.

## 9. PII

Đánh dấu `PII` trong `Kiểm tra` cho: họ tên, SĐT, email, địa chỉ, ngày sinh, số CCCD, dữ liệu bệnh án, ảnh. Không đưa dữ liệu thật vào ảnh chụp hay repo; dùng dữ liệu mẫu.
