---
name: UI Data Table
description: Thiết kế bảng dữ liệu trong Figma: khung và co giãn, nền theo row, header state bằng property, action, filter, phân trang.
---

# UI Data Table

> **Dùng khi:** dựng hoặc sửa bảng dữ liệu trong Figma — danh sách bản ghi, bảng giá, nhật ký sự kiện, bảng kê… Gồm kiến trúc component, cách lắp một bảng đúng chuẩn DS, cách lọc/phân trang/tổng dòng, căn chỉnh, vị trí action, và bộ kiểm tra trước khi báo xong.
>
> **Đường dẫn:** `.opencode/skills/ui-design/ui-data-table/SKILL.md` · **Nhóm:** UI Design · **Tên gốc:** `ui-data-table`
>
> **Tiền đề:** DS của file thắng skill này (xem `.opencode/skills/design-router/SKILL.md` §Luật phạm vi). File đang dùng: `JOaZeaPAZTGAT25QL9GgLm` (Hải Vân Control Tower) — page `   ↳  Data Table`.

---

## 1. Không tự vẽ — chỉ lắp component

Bảng = **100% instance**. Không có frame tự vẽ cho ô, header, hay phân trang. Mọi thứ dưới đây là component có thật trong file:

| Thành phần | Component | Ghi chú |
|---|---|---|
| Ô dữ liệu | `Table/Cell` (`2129:7987`) — 18 `Type`: Text, Number, Product, Tag, Status, Trend Up, Trend Down, Rating, Bar, Checkbox, Avatar, Image, File, Link, Action, Date, Switch, Input | property `Value`; text của Tag nằm ở `label`; Status có `Status Dot`; Bar có `Bar > Fill` |
| Ô header | `Table/Header Cell` (`2129:7879`) | `State = Text · Default · SortAsc · SortDesc`, `Align = Left · Right`, boolean `Show Filter · Filtered · Show Checkbox · Show Search · Grid`, text `Label` |
| Phân trang | `Pagination` (`13:337`) | `Style = Full · Simple · Numbered`, `Size = Small`; text bên trong: `RowsInfo`, `RowsInfo`→`Label`, `RangeInfo` |
| Chip lọc | `Tag` (`2062:96`) | `Style=Soft, Color=Default, Type=Square, Size=Small` + `Icon Right = true` → ra nút **×** (icon Phosphor X) |
| Ô tìm kiếm | `Form Field` (`8073:42809`) | `Type=Search Input, Size=28px`; ẩn `label-row`, chữ hướng dẫn nằm ở placeholder |
| Menu lọc | `Filter` (`3979:264592`) | popover mở từ icon phễu ở header |
| Chi tiết bản ghi | `↳ ✅ Dialogs` (`2197:18503`) / drawer | **không** dùng expanded row |
| Nút | `Components/Button` (`2048:5766`) | `Type=Primary|Secondary|Outline|Neutral|Ghost`, `Size=28|32|40px`, `Only Icon` |

**Thứ tự lắp một bảng:** `Block header` → `Search Row (ô tìm + Toolbar)` → `Quick filter (chips)` → `Table (Header Row → Row × n → Total Row)` → `Pagination`.

---

## 2. Khung & co giãn (bắt buộc)

- `Block → Body → table wrap → Table → Header Row / Row` đều **FILL** theo trục ngang.
- **Đúng 1 cột FILL** trong mỗi row (cột nội dung dài: tên, tuyến đường, công việc). Các cột còn lại FIXED theo nội dung.
- Header row và body row phải có **cùng bộ width + cùng cột FILL**, nếu không header sẽ lệch khỏi dữ liệu.
- **Không đặt `minWidth`** trên Table: khi thu nhỏ, min-width sẽ ép auto-layout cha phình ra (đã gặp: 1192 → 1497). Muốn chặn bảng quá hẹp thì giảm width các cột FIXED.
- `layoutSizingHorizontal` phải set **sau** `appendChild`; `resize()` sẽ reset sizing về `FIXED`, nên set FILL **sau cùng**.
- Tắt `clipsContent` cho các frame của bảng — stroke kiểu *outside* bị cắt thành viền khuyết. Chỉ bật khi thật cần (ảnh, vùng scroll).
- Chiều cao: header **32**, row **36**, total row **36**. Page size 10 / 20 / 50.

---

## 3. Nền (BG) thuộc về ROW, không thuộc cell

- Body row: `Background/Surface`. Total row: `Background/Surface Subtle`. Header row: `Components/Table/Header/Background`.
- **Cell không có fill.** `Table/Header Cell` trước đây tự tô nền nên nền row bị che → đổi zebra không ăn. Đã bỏ fill ở cả 8 variant; nền header do **Header Row** bind.
- Nhờ vậy muốn zebra chỉ cần đổi fill của row lẻ. Không đặt fill lên cell để "làm zebra".
- Bind màu bằng paint có bound variable, không set `node.setBoundVariable("fills", …)`:
```js
const tok = figma.variables.getLocalVariables().find(v => v.name === "Components/Table/Header/Background");
row.fills = [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 1, g: 1, b: 1 } }, "color", tok)];
```

---

## 4. Căn chỉnh — một đường canh cho cả cột

| Loại nội dung | Canh |
|---|---|
| Text (mã, tên, tuyến, đối tác, ghi chú) | Trái |
| Số, %, tiền, ngày, đếm | **Phải**, dùng chữ số tabular |
| Action (icon buttons) | **Phải** |
| Status / Tag (chấm + nhãn) | Trái |
| Bar | Theo số đi kèm (thường phải) |

**Header phải cùng căn với dữ liệu của cột** — nếu không, mắt phải nhảy giữa label và số. Cách đặt:

```js
// 1) đổi Align của variant…
cell.setProperties({ [hk("Align")]: "Right" });
// 2) …rồi set căn chữ của Label (Align không tự đổi textAlign bên trong instance)
labelText.textAlignHorizontal = "RIGHT";
```

Dòng **tổng** cũng phải theo luật này: ô số của total row canh phải, trùng đường canh với data (đã gặp lỗi: total canh trái trong khi data canh phải).

**Định dạng số:** `.` phân cách nghìn, `,` thập phân, `−` (U+2212) cho số âm, `—` cho ô rỗng. Không viết `-0.5` hay `1,234.5`.

---

## 5. Header cell: đổi trạng thái bằng property, không chồng layer

| Muốn gì | Đặt |
|---|---|
| Cột thường | `State=Text` |
| Cột sắp xếp tăng / giảm | `State=SortAsc` / `State=SortDesc` |
| Cột lọc được (chưa lọc) | `State=Text` + `Show Filter=true` |
| Cột **đang lọc** | `State=Text` + `Show Filter=true` + `Filtered=true` → hiện **badge đỏ** |
| Cột chọn tất cả | `Show Checkbox=true`, `Label=""` |
| Cột cuối | `Grid=false` (ẩn đường kẻ phải) |

- Cột lọc thì **không** dùng `SortAsc/SortDesc` — hai affordance đó không đứng cùng nhau.
- Không dán `Ellipse`/icon đè lên instance để làm badge (Figma còn không cho xoá children của instance). Nếu thấy overlay kiểu đó trong file → xoá và bật `Filtered`.
- Header cell **không** tự tô nền (xem §3). Khi dựng bảng mới, đặt nền ở Header Row.

---

## 6. Action: gần bảng, mỗi block 1 primary

| Vị trí | Được đặt |
|---|---|
| **Toolbar sát bảng** (cùng hàng với ô tìm kiếm) | Action của bảng: **Bộ lọc**, **Xuất Excel**, **Cột hiển thị** |
| **Block header** | Chỉ action chung của block: CTA tạo mới, tag trạng thái, `⋯` |
| Ô cuối row | `Table/Cell Type=Action` (icon Ghost 28px) |

- Mỗi block **đúng 1 primary**; còn lại `Neutral`. Primary là CTA của block (`Tạo task`, `Phân công`…). Block chỉ đọc thì primary có thể là `Bộ lọc`.
- Quá nhiều action → gom vào nút `⋯` (Button `Only Icon=true`, 28px), không nhồi hết ra header.
- Trạng thái/tổng quan (tag “2 CHUYẾN CHẬM”) đặt ở block header, không đặt ở toolbar.

---

## 7. Tìm kiếm & lọc

**Ô tìm kiếm:** không bật label. Ẩn `label-row`, đưa hướng dẫn vào placeholder, ví dụ “Tìm mã chuyến, tuyến đường, đối tác...”. Placeholder là câu hỏi người dùng đang có, không phải tên field.

**Bốn kiểu lọc, chọn theo số lượng điều kiện:**

| Kiểu | Dùng khi | Đặt ở đâu |
|---|---|---|
| Page header filter | ≤ 3 điều kiện, áp cho cả trang | header màn hình |
| Filter tại cell header | lọc theo cột (icon phễu) | trong `Table/Header Cell` |
| Quick filter chips | vài điều kiện đang bật, cần thấy ngay | dải chip dưới Search Row |
| Bộ lọc chi tiết | nhiều điều kiện, nhiều nhóm | nút mở panel/popover (`Filter`) |

**Dải chip “đã lọc”** — mỗi chip là **instance `Tag`** (`Style=Soft`, `Icon Right=true` cho nút ×), đừng tự vẽ frame bo góc. Cuối dải: link “Xoá lọc” + tổng kết quả canh phải (“10 / 128 chuyến”).

```js
const tag = tagSet.createInstance();
tag.setProperties({ [tk("Text")]: "Trạng thái: Chậm chuyến", [tk("Icon Right")]: true });
```

---

## 8. Phân trang

- Luôn dùng instance `Pagination` `Style=Full` cho bảng (Số dòng/trang · khoảng bản ghi · ‹ ›), width **FILL**.
- `Style=Simple` khi bảng hẹp/card nhỏ; `Style=Numbered` khi cần nhảy trang xa.
- Luôn hiển thị **tổng số bản ghi** cạnh khoảng đang xem: “1–10 / 128 bản ghi”.
- Không tự dựng pager bằng frame + nút rời: trước sau sẽ lệch nhãn và không theo DS.
- Nhãn tiếng Việt: `Số dòng/trang`, `Trước`, `Sau`, `Trang x / y`.

---

## 9. Chi tiết bản ghi = Drawer / Dialog

Một quy tắc duy nhất để hệ thống scale được: **click row → mở Drawer (hoặc Dialog) chi tiết**, không mở rộng row tại chỗ.

- Không dựng “expanded row” chen giữa các row dữ liệu: phá nhịp 36px, phá cột FILL, khó in/xuất, khó phân trang.
- Drawer dùng layout 1 cột, action dàn hàng dưới; Dialog dùng `↳ ✅ Dialogs`.
- Row có thể có affordance (hover, con trỏ) nhưng **không** biến row thành accordion.

---

## 10. Trạng thái bảng — chưa có trong DS

`Table/Cell` mới có 18 `Type`, **chưa có `State`**. Khi cần, dựng theo đúng các luật trên và ghi rõ đây là phần bổ sung:

| Trạng thái | Cách dựng |
|---|---|
| Hover | đổi fill row sang `Background/Surface Hover` (nền ở row, không ở cell) |
| Selected | fill row `Background/Surface Selected` + checkbox ở cột đầu = checked |
| Empty | thay phần body bằng khối rỗng: icon + 1 câu giải thích + 1 action gợi ý; **giữ** header + toolbar |
| Loading | skeleton cùng số cột/dòng, giữ nguyên width cột để không nhảy layout |
| Error | khối lỗi có nút “Thử lại”; không xoá dữ liệu đã hiển thị nếu chỉ lỗi một phần |

Không bịa component mới cho từng trạng thái nếu DS chưa có; mô tả bằng frame tạm và đề xuất bổ sung variant `State` cho `Table/Cell`.

---

## 11. Ngôn ngữ & nội dung

- Toàn bộ nhãn **tiếng Việt**; giữ thuật ngữ kỹ thuật khi cần: IP, RSI, MITRE, MTTR, SOC, DEFCON, RBAC, HOSE, FX, GL, Run ID.
- Không đặt câu giải thích/quy tắc vào trong UI (annotation, comment).
- Tên cột là danh từ ngắn: “Doanh thu (tr.đ)”, “Đúng giờ”, “Thay đổi”. Đơn vị để trong ngoặc.
- Không placeholder kiểu “Column”, “Text”, “Label”.
- **Dữ liệu null/trống luôn hiển thị `-`** (gạch ngang), không để ô trống, không “N/A”, không “--”. Áp dụng cho mọi ô text/số/ngày trong bảng, KPI và card.
- Mỗi chuỗi ancestor → descendant **chỉ một lớp được fill**; các lớp bọc bên trong để trong suốt (nếu không, mỗi lần đổi theme phải sửa N lớp thay vì 1).

---

## 12. Checklist trước khi báo xong

- [ ] Mọi ô là instance `Table/Cell` / `Table/Header Cell`; 0 frame tự vẽ trong bảng.
- [ ] Mọi text trong ô/header/pagination dùng **text style của file** — 0 text rời (`textStyleId` null), kể cả text trong component master. Đo bằng `.opencode/skills/ui-design/figma-designer/scripts/audit-text-styles.js` với node `Table/Cell`, `Table/Header Cell`, `Pagination`; `unstyled > 0` = blocker.
- [ ] Style/fill của ô được sửa ở **component gốc** (`Table/Cell`, `Table/Header Cell`, `Pagination`, hoặc `Tag`/`Button`/`Avatar` nếu lỗi nằm ở component lồng) — **không** gán tay trên instance của bảng. Đo bằng `.opencode/skills/design-system/ds-component-builder/scripts/audit-master-inheritance.js`: master `unstyled = 0`, override loại (a) = 0, instance mới tạo từ master khớp 100% (xem `.opencode/skills/design-system/references/fix-at-source.md`).
- [ ] Text nằm trong `SLOT` (ví dụ `Bar > content`) là **nội dung từng instance**, không kế thừa style: text mặc định của slot master phải đúng style; text người dùng nhập phải được gán style tại chỗ và ghi rõ là ngoại lệ.
- [ ] Header row và body row có cùng width từng cột; đúng **1 cột FILL**.
- [ ] Cả chuỗi `Block → Body → wrap → Table → Row` là FILL; không set `minWidth`.
- [ ] Nền nằm ở row (header/body/total), cell không có fill.
- [ ] Số canh phải, text canh trái, action canh phải — **header và total row cùng căn với data**.
- [ ] Header trạng thái chỉ dùng property (`Show Filter`, `Filtered`, `SortAsc/Desc`, `Show Checkbox`), không overlay.
- [ ] Action của bảng nằm ở toolbar sát bảng; block header chỉ còn CTA chung + tag + `⋯`.
- [ ] Đúng 1 primary trong block.
- [ ] Ô tìm kiếm không label, hướng dẫn ở placeholder.
- [ ] Chip lọc là instance `Tag` có `Icon Right` (×); có “Xoá lọc” và tổng kết quả.
- [ ] Phân trang là instance `Pagination` (`Style=Full`), có tổng số bản ghi.
- [ ] Không expanded row — chi tiết đi Drawer/Dialog.
- [ ] `clipsContent` chỉ bật ở nơi thật cần.
- [ ] Số đúng format: `.` nghìn, `,` thập phân, `−` âm, `—` rỗng.

---

## 13. Bẫy API đã gặp (đừng thử lại)

| Bẫy | Cách đúng |
|---|---|
| `findAll` không đi vào instance | tự đệ quy `children` khi cần tìm bên trong instance |
| Không xoá được node là con của instance | ẩn (`visible=false`) hoặc tạo instance mới; muốn sạch thì sửa component master |
| Sublayer bị ẩn trong component không xuất hiện ở instance | bật bằng **component property** (`Show Filter`…), không thêm layer |
| `setProperties` với key không tồn tại | lấy key thật từ `componentPropertyDefinitions` (có hậu tố `#…`) rồi `setProperties({[fullKey]: value})` |
| `setBoundVariable("fills", …)` lỗi | dùng `figma.variables.setBoundVariableForPaint(paint, "color", variable)` |
| `resize()` reset sizing | set `layoutSizingHorizontal` sau cùng; không resize lại sau đó |
| `minWidth` làm cha phình | không dùng; giảm width cột FIXED nếu bảng quá hẹp |
| Text U+2028/U+2029 phá JSON của MCP | đọc `charCodeAt` và thay bằng `\n` khi cần |
