# Sửa ở component gốc — instance chỉ được kế thừa

> Chuẩn dùng chung (không phải skill). Đọc **trước khi sửa bất kỳ component nào** trong Figma: `ds-component-builder` · `figma-designer` · `ui-data-table` · `ui-audit` · `ds-token-builder` · `ux-data-dictionary`.
>
> Đọc cùng: `figma-designer/scripts/audit-text-styles.js` (luật 0 text rời) — hai luật đi thành cặp: **style phải có** và **style phải đến từ master**.

## 1. Luật

**Component master là nguồn duy nhất của style, token và cấu trúc.** Instance phải kế thừa.

- Sửa **master trước**. Instance chỉ được sửa khi nó mang **giá trị riêng hợp lệ** (mục 3).
- Cấm set `textStyleId`, `fills`, `strokes`, `boundVariables`, size/font trên instance để "chữa" một lỗi mà master vẫn còn. Làm vậy là chữa triệu chứng: master đổi lần sau, các chỗ đã override sẽ không ăn theo và lệch vĩnh viễn.
- Cấm kết luận PASS khi chỉ instance đúng còn master sai.

Lỗi này đã xảy ra thật: một đợt sửa đã gán style cho 109 text và rebind 135 fill **trên instance**, trong khi lỗi gốc (`Avatar.initial` 45/45 text không có style) vẫn còn ở master.

## 2. Bằng chứng duy nhất được chấp nhận

> Tạo **instance mới** từ master ở vùng nháp → đọc style/fill bên trong → so với master → xoá instance tạm.

Instance mới khớp master = master đã đúng; instance cũ đúng nhưng instance mới sai = chưa sửa gốc. Không có bảng so sánh này thì không được báo xong, và **không được chuyển sang dọn instance trước khi verdict là PASS**.

Đo bằng `.opencode/skills/design-system/ds-component-builder/scripts/audit-master-inheritance.js` (đặt `CREATE_TEST_INSTANCE = true`).

Script trả `verdict` — đọc đúng nghĩa rồi mới kết luận:

| Verdict | Nghĩa | Được báo xong? |
|---|---|---|
| `PASS — master đúng, instance mới kế thừa` | master 0 lỗi + instance mới khớp 100% | Có |
| `FAIL — lỗi ở master, phải sửa ở gốc` | master còn text rời / fill thô | Không |
| `FAIL — master đúng nhưng instance mới không kế thừa` | có cơ chế override làm mất kế thừa (thường là slot/nested) | Không — tìm đúng gốc |
| `CHƯA KIỂM` / `CHƯA KIỂM ĐƯỢC` | chưa chạy instance mới, hoặc không tạo được | Không |

## 3. Ba loại "instance có giá trị riêng"

| Loại | Ví dụ | Xử lý |
|---|---|---|
| **(a) Override do lỗi / do ai đó set tay** | `textStyleId` bị xoá, fill bind token khác master | **Reset** cho kế thừa lại. Không set lại giá trị tay. |
| **(b) Nội dung dữ liệu từng instance** | text "81%" trong slot, số dòng trong Pagination, tên khách hàng | Hợp lệ. Nhưng **style phải đến từ master/slot master**, không set tay từng node. |
| **(c) Lựa chọn hợp lệ qua API** | variant, instance swap, component property, boolean | Hợp lệ. Không tính là override bẩn. |

Chỉ loại (a) là lỗi. Mục tiêu: **số override loại (a) = 0**.

## 4. Quy trình 5 bước (không được đảo)

1. **Chẩn đoán gốc vs instance** — với từng component: master có `textStyleId`/token đúng chưa? bao nhiêu instance mang override? node id mẫu?
2. **Sửa master** — text thiếu style → gán style ở master; fill sai token → bind ở master. Style chọn phải trùng `fontSize` + `lineHeight` + weight hiện tại để không lệch hình; file thiếu style cùng size → tạo style mới đúng quy ước `layer-naming.md`, không gán style khác size.
3. **Dọn override loại (a)** — reset để kế thừa.
4. **Chứng minh bằng instance mới** (mục 2).
5. **Quét lại toàn file**, tách rõ số ở master và số ở instance.

## 5. Cạm bẫy đã gặp

- **Slot content không kế thừa style.** `SLOT` trong component sinh text node riêng cho từng instance; nhập nội dung vào slot **không** tạo override nhưng cũng **không** lấy style của text mặc định trong slot master. Gốc cần đúng là **text mặc định của slot master**; text người dùng nhập vẫn phải set style tại chỗ (loại (b)). Muốn hết hẳn thì đổi kiến trúc: dùng **text property** thay slot content — việc này phải xin duyệt vì đổi component.
- **Nested instance phải sửa ở component của chính nó.** Text trong `Tag` / `Button` / `Avatar` lồng trong `Table/Cell` không thuộc `Table/Cell`. Sửa ở `Tag`/`Button`/`Avatar` master, rồi reset instance lồng.
- **`removeOverrides()` xoá mọi override của node**, gồm cả `characters`. Trước khi gọi: kiểm nội dung có trùng master không. Nội dung riêng từng instance → không gọi.
- **Node ẩn vẫn giữ binding cũ.** `visible = false` không làm fill/style sai biến mất; vẫn phải sửa ở master.
- **Sửa master có thể đổi hình instance cũ.** Nếu style/cấu trúc mới làm lệch size thì đó là thay đổi thiết kế, phải báo trước, không lặng lẽ áp.

## 6. Checklist trước khi báo xong

- [ ] Có bảng chẩn đoán master vs instance (số liệu, không mô tả).
- [ ] Master: text rời = 0 trong phạm vi; fill/stroke bind đúng token.
- [ ] Override loại (a) = 0; loại (b)/(c) có lý do ghi kèm.
- [ ] Có bảng chứng minh bằng instance mới, mọi dòng PASS.
- [ ] Instance tạm đã xoá.
- [ ] Báo cáo tách số master và số instance; không gộp thành một con số "đã sửa".
