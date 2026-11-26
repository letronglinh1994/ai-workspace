> **Đường dẫn:** `.opencode/skills/ux-design/ux-sitemap/SKILL.md` · **Nhóm:** UX Design · **Tên:** Sitemap tối giản

# Sitemap tối giản — lấy người dùng làm trọng tâm

## 1. Mục tiêu

Sitemap **không phải** sơ đồ để kiến trúc sư khoe cấu trúc. Nó là **bản đồ người dùng đi**:
mở app → thấy việc của mình → chạm ít nhất → xong.

**Một câu chuẩn để tự kiểm:** *"Một nhân viên mới, chưa được training, nhìn sitemap này có biết
bấm vào đâu để làm việc không?"* Nếu phải giải thích thêm → sitemap sai, không phải người dùng sai.

**Luật gốc: đơn giản trước, đủ sau.** Không thêm tầng, không thêm màn, không thêm mã để "cho đầy đủ".
Thiếu thông tin thì bổ sung **nội dung của màn đã có**, không sinh màn mới.

## 2. Bảy nguyên tắc bắt buộc

| # | Nguyên tắc | Nghĩa cụ thể | Dấu hiệu vi phạm |
|---|---|---|---|
| 1 | **Một tab = một việc** | Nhãn tab là **danh từ người dùng nói** (`Trang chủ` · `Khách hàng` · `Khám bệnh` · `Kho` · `Tài khoản`). Không đặt theo tên phân hệ kỹ thuật | Tab tên `Quản lý` · `Nghiệp vụ` · `Tiện ích` |
| 2 | **Tối đa 3 tầng** | `tab` → `tab con` → `detail`. Tầng 4 = phải gộp, tách tab, hoặc chuyển thành state | Có màn cấp 4 trong cây |
| 3 | **Ít chạm** | Việc chính của vai trò ≤ **3 chạm** từ lúc mở app; việc phụ ≤ 4 | Việc hằng ngày phải đi 4–5 lần chạm |
| 4 | **Không màn trung gian** | Chỉ tạo màn khi có **nghiệp vụ riêng** (dữ liệu riêng · hành động riêng · quyền riêng). Màn chỉ để "chọn tiếp" = bỏ | "Màn chọn loại", "màn giới thiệu", "màn hub" rỗng |
| 5 | **1 màn dùng chung** | Cùng nghiệp vụ → **1 mã + 1 frame**, khác nhau bằng **quyền/variant**, không nhân bản theo vai trò | Cùng tên màn xuất hiện 2 mã |
| 6 | **Section không phải màn** | Preview/section/thẻ trên Trang chủ **không có mã, không có frame**, "Xem tất cả" mở đúng màn nguồn đã lọc sẵn | Đặt mã cho section, đếm section vào số màn |
| 7 | **Đếm được** | Mỗi màn **1 mã · 1 frame**. Tab trong màn **không phải màn**. Filter **không phải màn**. Con số trong tài liệu phải khớp 100% script | Tài liệu ghi một số, script ra số khác |

## 3. Ba loại — không được trộn khi đếm

| Loại | Có mã | Frame riêng | Có cấp | Đếm vào "màn" | Ví dụ |
|---|---|---|---|---|---|
| **Màn** | có | **có** | có | **có** | `S-20` Danh sách khách hàng |
| **Tab trong màn** | có (kế thừa) | không | **không** | **không** | `S-21a…h` nằm trong 1 frame `S-21` |
| **Filter / state** | **không** | không | không | **không** | `Chờ khám` · `Đang khám` · `Đã khám` |
| **Section trên Trang chủ** | **không** | không | không | **không** | khối "Ca chờ khám" |

Đếm sai loại là nguồn gốc của mọi con số lệch. Trước khi viết bất kỳ số nào, phân loại **từng dòng**.

## 4. Khi nào được tạo màn mới

Chỉ tạo khi trả lời **có** cho ≥ 1 câu:

1. Có **dữ liệu riêng** chưa hiển thị ở màn nào (bảng/trường mới)?
2. Có **hành động riêng** không đặt được ngay trên màn hiện có (form nhiều bước, ký, thanh toán)?
3. Có **quyền riêng** khiến một nhóm vai trò thấy còn nhóm khác không được thấy?

Không thoả cả 3 → **không tạo màn**: dùng section, tab trong màn, sheet/dialog, hoặc state lọc.
Ghi lý do vào bảng cấp màn (cột `Vì sao là màn`).

## 5. Chống phức tạp hoá — bảng thay thế

| Thấy dấu hiệu | Đừng làm | Làm thay |
|---|---|---|
| Màn chỉ để chọn tiếp | Tạo "màn hub" | Đưa lựa chọn thành tab con hoặc action trên màn danh sách |
| Nhiều màn cùng dữ liệu, khác bộ lọc | Nhân màn theo bộ lọc | **1 màn + filter/state** |
| Nhiều vai trò dùng cùng màn | Nhân bản theo vai trò | **1 master + quyền** (ẩn/hiện khối, disable action) |
| Cần nhóm 4–6 mục trong 1 tab | Thêm tầng thứ 3 nữa | Tab con (≤ 4) hoặc section có "Xem tất cả" |
| Cần lối tắt tới việc hay làm | Tạo màn "Truy cập nhanh" | **Shortcut** trên Trang chủ → đúng màn đích |
| Cần hiển thị 1 con số | Tạo màn "Báo cáo" | Thẻ thống kê trên Trang chủ → drill xuống danh sách |
| Một việc có 2 cửa vào | Nhân bản màn | **1 màn + link chéo** ghi rõ ở bảng link |

## 6. Trang chủ (tab 1) — luật riêng

- **Không có màn con.** Chỉ 3 khối cố định: ① thống kê của chính vai trò ② shortcut module ③ section theo tính năng.
- Khối **không có quyền thì ẩn** (ẩn cả tiêu đề), không disable, không để khối rỗng.
- Ô **chưa có nguồn** (`[?]`) thì **không hiện thẻ**, không hiện `0` giả. `0` chỉ hiện khi màn nguồn trả rỗng thật.
- Section/shortcut **không có ID**, không đếm vào số màn; "Xem tất cả" mở **màn nguồn đã lọc sẵn**.
- Shortcut (khối 2) và section (khối 3) **được trùng đích** — đó là 2 cách vào khác nhau, không phải lặp.
  Trong **cùng một khối** thì không lặp đích.

## 7. Test 3 câu cho mỗi màn (bắt buộc ghi vào sitemap)

| Câu hỏi | Ghi ở cột |
|---|---|
| Người dùng vào đây để làm gì? | `Mục đích` (1 câu, động từ) |
| Vào từ đâu, bằng mấy chạm? | `Entry` + `Chạm` |
| Làm xong thì đi đâu? | `Tiếp theo` |

Màn nào không trả lời được 1 trong 3 → chưa được đưa vào sitemap.

## 8. Luật bất biến — không tự đổi mô hình đã chốt

Sitemap đã được user chốt (mô hình tầng, tên tab, mã màn, số màn) là **hợp đồng**:

- **Cấm** tự đổi mô hình (thêm/bớt tầng, đổi tab thành tab nhóm, gộp/tách màn) khi chưa có quyết định mới của user.
- Muốn đổi → ghi **1 dòng `XĐ-xx`** (vấn đề · ảnh hưởng số nào · cần ai quyết) và **dừng chờ**, không sửa file trước.
- Quyết định mới phải ghi vào `decisions.md` (QĐ-xx) **trước** khi sửa tài liệu.
- Revision không xoá output cũ: ghi phiên bản mới + lý do + bảng "đổi so với bản trước".
- Không được **đổi nhãn này nhưng giữ số cũ** mà không nói rõ: mọi đổi tên phải kèm dòng "chỉ đổi nhãn, không đổi mã/cấp/số".

## 9. Bằng chứng trước khi báo xong

| # | Kiểm | Ngưỡng |
|---|---|---|
| 1 | Mỗi màn có **mã duy nhất**, đúng 1 dòng trong bảng của role sở hữu | 0 mã trùng, 0 mã thiếu |
| 2 | Mọi màn đến được từ entry; không màn mồ côi | 0 mồ côi |
| 3 | Số màn / số mã / số tab trong màn / số filter khớp **script đếm** | lệch = 0 |
| 4 | Tổng theo role = tổng union + trùng lặp giải thích được | khớp tuyệt đối |
| 5 | Section & shortcut **không** bị đếm thành màn | 0 |
| 6 | Bảng "đổi so với bản trước" có đủ dòng cho mọi thay đổi | không thiếu |
| 7 | Mọi `[?]` có mã `XĐ-xx` / `Q-xx` | 0 `[?]` trôi nổi |
| 8 | Cây trong tài liệu **khớp 1-1** bảng cấp màn | lệch = 0 |

Script đếm là bằng chứng, không phải cảm nhận. Chạy:
`python3 projects/<slug>/ux/count-sitemap.py` → số trong `.md` phải bằng đúng output.

## 10. Checklist 8 điểm (tick hết mới báo xong)

- [ ] Nhãn tab là danh từ người dùng nói, không phải tên phân hệ.
- [ ] Không có tầng thứ 4; tab con ≤ 4 và có tab mặc định.
- [ ] Việc chính của mỗi vai trò ≤ 3 chạm.
- [ ] Không có màn trung gian / màn hub rỗng.
- [ ] Cùng nghiệp vụ = 1 mã + 1 frame (khác quyền, không khác màn).
- [ ] Section/shortcut/filter **không** bị đếm là màn.
- [ ] Số liệu khớp script; `[?]` đều có mã; cây khớp bảng.
- [ ] Không tự đổi mô hình đã chốt; mọi đề xuất đổi đều thành `XĐ-xx`.

## 11. Liên quan

- `ux/data-model/` — từ điển dữ liệu (mỗi màn mapping `Field/<key>`, skill `ux-data-dictionary`).
- `design-system/references/doc-page-structure.md` — trang tài liệu sitemap 3 section + cấp màn.
- `ui-naming` — mã màn trong sitemap phải trùng tên frame Figma.
- `flows-figmadesign` — flows dùng **đúng mã màn** từ sitemap, không sinh mã mới.
