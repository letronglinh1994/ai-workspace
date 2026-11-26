---
name: UI Wireframe
description: Dựng wireframe low-fidelity (grayscale) cho SaaS Dashboard, ERP/CRM, LMS, Trading Terminal, Fintech, Admin Portal bằng cách tái sử dụng UI Kit / Design System có sẵn trong Figma, đủ nội dung và dữ liệu mẫu, không dựng khung demo trống.
---

# UI Wireframe

## Khi nào dùng

- Cần dựng **wireframe** một màn hình / một luồng cho sản phẩm phần mềm: dashboard quản trị, ERP/CRM, LMS, trading, fintech, admin portal.
- Cần bản low-fi để review nghiệp vụ **trước** khi làm UI Design.
- Cần tái sử dụng component có sẵn thay vì vẽ tay từng khối.

**Không dùng** cho: UI final, design system, illustration, landing page marketing.

## Nguyên tắc bất biến

1. **Wireframe = cấu trúc + nội dung thật + dữ liệu mẫu**, không phải các khung ghi tên component.
2. **Grayscale, low-fidelity**: không màu thương hiệu, không gradient, không shadow trang trí, không icon minh hoạ.
3. **Tái sử dụng component**: mọi thứ đã có trong kit thì dùng instance, không dựng lại bằng Rectangle + Text.
4. **Không suy diễn nghiệp vụ** chưa được cung cấp. Thiếu dữ liệu → hỏi, hoặc dùng placeholder có đánh dấu `[cần xác nhận]`.
5. **Không tạo UI Kit mới** khi đã có kit tương thích.

## Skill tham chiếu

Skill này **không lặp lại** nội dung của các skill khác; chỉ gọi khi cần:

| Skill | Dùng để |
|---|---|
| `figma-designer` | Quy tắc bắt buộc khi ghi vào Figma: variable, text style, auto layout, component. **Đọc trước khi viết code `use_figma`.** |
| `design-router` | Xác định design system phạm vi project khi chưa rõ. |
| `ui-data-table` | Chi tiết dựng bảng dữ liệu (sort, filter, pagination, row action). |
| `ds-typography` | Chọn đúng text style khi kit thiếu style phù hợp. |
| `ux-writing` | Chữ thật cho từng state: CTA, empty, error, loading, success. |
| `references/pattern-selection.md` | Chọn sheet / dialog / trang; thời điểm validate; cấu trúc form. |

---

## 1. Preflight (bắt buộc, làm trước khi vẽ)

### 1.1 Xác định Design System và nạp skill

1. Đọc `AGENTS.md` của workspace.
2. Đọc `design-systems/registry.md` → lấy `design_system` của project (không khai báo → `my-design-system`).
3. Đọc `design-systems/<id>/profile.md`.
4. Đọc skill `figma-designer` và các skill liên quan ở bảng **Skill tham chiếu** trước khi viết code Figma.

### 1.2 Xác định UI Kit

Tìm theo thứ tự:

1. **Wireframe kit / Low-fi kit** riêng trong file Figma (ưu tiên — đúng style low-fi).
2. **Design System components** (dùng instance nhưng style grayscale).
3. Chỉ khi cả hai không có → mới dựng khối tối giản bằng token grayscale, và **báo rõ** là thiếu kit.

### 1.3 Kiểm kê component — tìm theo **page + chức năng**, không theo tên chính xác

Quét tất cả page liên quan tới Components/Pattern, rồi đối chiếu chức năng:

| Chức năng | Từ khoá tìm (không phân biệt hoa thường) |
|---|---|
| Button | `button`, `btn` |
| Input / Text Field | `form field`, `input`, `textbox` |
| Select / Combobox | `dropdown`, `select`, `combobox` |
| Tabs | `tab` (số ít **và** số nhiều) |
| Table | `table`, `data table`, `grid` |
| Table Header | `header cell`, `table header` |
| Table Row | `row` |
| Table Cell | `cell` |
| Card | `card` (kiểm tra cả card chuyên dụng: KPI/Stat/Metric) |
| Badge / Tag | `badge`, `tag`, `chip`, `status` |
| Checkbox / Radio / Switch | `checkbox`, `radio`, `switch`, `toggle` |
| Slider | `slider`, `range` |
| Dialog / Modal | `dialog`, `modal`, `sheet` |
| Tooltip | `tooltip`, `popover` |
| Pagination | `pagination`, `pager` |
| Search | `search` |
| Filter | `filter`, `sort` |
| Date / Time Picker | `date picker`, `calendar`, `time picker` |

**Quy tắc chống kết luận sai:** một component có tên khác nhưng đúng chức năng vẫn tính là có. Ví dụ thực tế đã gặp: component Tabs tên là **`Tab`** (số ít), không phải `Tabs`; component Segment tên **`Segment`** nhưng là **FRAME** (không tạo instance được).

### 1.4 Test khả năng dùng (bắt buộc với component quan trọng)

Với mỗi component sẽ dùng, thử ngay trong frame nháp (không sửa library):

- [ ] Tạo được instance (`mainComponent.createInstance()`).
- [ ] Đổi được variant.
- [ ] Đổi được text property (nếu có).
- [ ] Resize / FILL được.
- [ ] Bind được variable cho fill/stroke.

Nếu instance không tạo được (node là FRAME/GROUP) → ghi vào danh sách **thiếu**, dựng khối thay thế và báo cáo.

### 1.5 Báo cáo preflight (3 dòng)

```
UI Kit: <tên kit / DS> — <số component dùng được>
Thiếu: <danh sách chức năng không có component>
Sẽ dựng tay: <danh sách khối> — lý do
```

---

## 2. Wireframe Architecture (trước khi vẽ)

Xác định và ghi ra giấy trước:

| Mục | Câu hỏi |
|---|---|
| User role | Ai dùng màn này? (admin / kế toán / trader / học viên…) |
| Mục tiêu màn hình | Một câu: người dùng vào đây để làm gì? |
| Nghiệp vụ chính | 3–5 tác vụ chính, theo thứ tự ưu tiên |
| IA | Nhóm nội dung theo khu vực, mức ưu tiên |
| Hành động | 1 primary + các secondary/tertiary cho từng khu vực |
| Trạng thái | default / rỗng / loading / lỗi / disabled / phân quyền |
| Mã + tên frame | `<Code> <Tên màn>` lấy từ `ux/sitemap.md` (bắt buộc — xem `ui-naming`) |

Không có đủ 7 mục trên → **hỏi trước khi vẽ**.

**Naming layer (bắt buộc):** trước khi vẽ, đọc `.opencode/skills/design-system/references/layer-naming.md`. Frame màn phải mang mã khớp sitemap (`B4 Đặt lịch`), khối dùng `Section/Header` · `Section/Body`, text/icon/image dùng `Label` · `Icon/<Name>` · `Img/<Vai trò>`; không để `Frame 123`, `Rectangle 45`, `image 4`. Đo lại bằng `ui-naming/scripts/audit-naming.js`.

---

## 3. Quy tắc component

### Button

| Loại | Dùng cho |
|---|---|
| Primary | Hành động chính của **từng khu vực nghiệp vụ** (không nhất thiết cả màn chỉ 1) |
| Secondary / Outline | Hành động phụ (xuất, lọc, xem thêm) |
| Ghost / Tertiary | Hành động ít ưu tiên, action trong row |
| Destructive | Xoá / đóng vị thế / huỷ — phải khác biệt rõ và có xác nhận |

Không đặt 2 hành động phá huỷ cạnh nhau mà không phân biệt. Không dùng màu đỏ để trang trí.

### Input

- Luôn có **Label** phía trên; placeholder mô tả dữ liệu.
- Phân biệt Text / Number / Search / Password / Date.
- Thể hiện `Required`, `Disabled`, `Error` khi nghiệp vụ có.
- Input số tiền/khối lượng: có đơn vị (USDT, BTC…) và định dạng thống nhất.

### Tabs

- Chỉ dùng khi chuyển giữa nội dung **cùng cấp**.
- Không giả lập tab bằng Button rời.
- Có trạng thái active rõ.

### Table

- Bắt buộc **Header + Row + Column** (dùng cell/header cell của kit).
- Tên cột mô tả dữ liệu; căn phải cho số/tiền/%, căn trái cho text.
- Có **dữ liệu mẫu thật** (không `Lorem`, không `Text`).
- Thể hiện đúng kiểu: text, number, currency, percentage, status (badge/tag).
- Sorting/filtering/pagination/row action **nếu nghiệp vụ cần**.
- Không dùng Card hoặc Text rời để giả lập bảng.

### Select / Filter

- Dùng đúng điều khiển: chọn 1 → Select; nhiều → Multi-select; khoảng → Range/Date range.
- Hiển thị giá trị đang chọn, không để trống.
- Không biến mọi filter thành Button.

### Navigation

- Phân cấp rõ (level 1 / level 2), có trạng thái **Active**.
- Phân biệt **Navigation** (điều hướng) và **Action** (thực thi).
- Breadcrumb khi có từ 2 cấp.

### Card

- Chỉ dùng cho một nhóm thông tin trọn vẹn (KPI, tổng quan, chi tiết).
- Không bọc mọi thứ trong card; bảng dùng table, thông số dùng inline layout.

---

## 4. Nội dung & dữ liệu (bắt buộc)

Mỗi màn hình phải có **đủ**:

- [ ] Tiêu đề màn hình + mô tả ngắn (1 dòng).
- [ ] Nội dung thật của từng khu vực.
- [ ] Nhãn cho mọi điều khiển.
- [ ] Dữ liệu mẫu: ≥3 dòng cho bảng, ≥4 chỉ số cho dashboard.
- [ ] Trạng thái: tối thiểu trạng thái mặc định + 1 trạng thái đặc biệt (rỗng/lỗi/disabled).
- [ ] Hành động chính + phụ.
- [ ] Thông tin bổ trợ: cập nhật lúc, người thực hiện, đơn vị tiền tệ.

### Với màn hình nhiều dữ liệu (Trading / Fintech)

Bắt buộc đủ các vùng: header thị trường (Symbol, Last/Mark/Index price, 24h High/Low, Volume, Funding + countdown), chart, order book 2 phía + spread, order form, positions, open orders, account risk.

Định dạng số thống nhất:

- Giá: `97,842.50` (2 decimals, phân cách nghìn).
- Khối lượng: `0.250` (3 decimals) + đơn vị.
- Tiền: `12,500.00 USDT`.
- %: `+2.84%` / `30.0%` (1 decimal).
- PnL: luôn có dấu `+` / `−`.

Dữ liệu chỉ là **mẫu cho wireframe**, không trình bày như dữ liệu thị trường trực tiếp.

---

## 5. Layout

- Grid 12 cột cho desktop, container và padding cố định theo DS.
- **Auto Layout mọi nhóm**; Hug cho nội dung, Fill cho cột co giãn, Fixed cho cột/kích thước xác định.
- Không dùng absolute position trừ chart (nến, trục) và các phần tử vẽ theo toạ độ.
- Không để tràn khung, không chồng lấn; kiểm tra chiều cao cộng dồn **trước** khi chốt.
- Ưu tiên dựng **trọn một màn hình** trong một lần, không để nhiều khung demo rời.

### Ba bẫy layout đã gặp (tránh lặp lại)

1. `figma.createFrame()` mặc định **100×100** → luôn `resize()` hoặc set hug ngay sau khi tạo. Frame 100px là nguyên nhân phổ biến làm form/bảng cao đột biến.
2. `layoutSizingHorizontal = 'FILL'` chỉ ăn khi **parent ở FIXED** và đúng trục. Set FILL trước khi parent cố định → phần tử co còn vài chục px.
3. Text trong auto layout cần `textAutoResize = 'HEIGHT'` trước khi set `layoutSizingHorizontal = 'FILL'`.

---

## 6. Visual style (wireframe)

- Grayscale: nền `Background/Page` / `Surface`, viền `Border/Subtle|Default|Divider`, chữ `Text/Primary|Secondary|Tertiary`.
- Màu trạng thái chỉ dùng ở mức tối thiểu (success/warning/error) để phân biệt dữ liệu, không dùng làm trang trí.
- Không gradient, không shadow, không icon minh hoạ, không ảnh thật (dùng khối xám có nhãn).
- Hierarchy đạt được bằng **cỡ chữ + khoảng cách + độ đậm**, không bằng màu.

---

## 7. Workflow tối ưu tốc độ

1. **Preflight** (mục 1) — 1 lượt, ghi ra danh sách component dùng được.
2. **Chốt nội dung** (mục 2 + 4) — viết danh sách khu vực + dữ liệu mẫu trước khi chạm Figma.
3. **Dựng khung**: frame + grid + các vùng lớn (nav / header / nội dung / footer).
4. **Dựng từng vùng bằng component instance** — xong vùng nào kiểm tra vùng đó.
5. **Kiểm tra** (mục 8) — đo cấu trúc, không chỉ nhìn ảnh.
6. **Báo cáo** — component đã dùng, component thiếu, khối dựng tay.

Không đọc toàn bộ tài liệu không liên quan; chỉ đọc phần phục vụ nhiệm vụ.

---

## 8. QA Checklist (bắt buộc trước khi báo xong)

**Nội dung**

- [ ] Đúng cấu trúc nghiệp vụ đã chốt.
- [ ] Không còn khung demo trống / không còn `Label`, `Text`, `Lorem`.
- [ ] Mọi bảng có ≥3 dòng dữ liệu thật.
- [ ] Mọi input có label; mọi button có nhãn động từ rõ nghĩa.

**Component**

- [ ] Button phân cấp đúng (primary/secondary/ghost/destructive).
- [ ] Tabs đúng ngữ nghĩa, không giả lập bằng button.
- [ ] Table dùng header cell + cell thật, không phải text rời.
- [ ] Tỉ lệ instance / tổng node ≥ 60% với màn hình dày đặc component.

**Kỹ thuật (đo bằng số, không bằng mắt)**

- [ ] Naming: `defaultNameRate = 0%`, frame màn có mã khớp sitemap, 0 sibling trùng tên khác vai trò (`ui-naming/scripts/audit-naming.js`).
- [ ] `height` cộng dồn của các con ≤ chiều cao frame (không overflow).
- [ ] Số frame `layoutMode = 'NONE'` chỉ gồm chart/hàng order book; còn lại phải auto layout.
- [ ] 100% text có `textStyleId`.
- [ ] Không có text style nào chiếm > 60% tổng số text (dấu hiệu hierarchy phẳng).
- [ ] Mọi fill/stroke bind variable, không hex cứng.

**Bàn giao**

- [ ] Có thể dùng trực tiếp làm đầu vào cho bước UI Design.
- [ ] Báo cáo kèm: số instance, component thiếu, khối dựng tay, lỗi còn lại.

---

## 9. Báo cáo cuối (mẫu)

```
Wireframe: <tên màn> · <frame id> · <WxH>
UI Kit: <kit/DS> — <n> component dùng được
Instance: <n> (<tên> ×<n>, …)
Dựng tay: <khối> — lý do
Thiếu trong kit: <danh sách>
QA: overflow <không/có>, auto-layout <n>/<tổng>, text có style <n>/<n>, instance ratio <x>%
Chưa đáp ứng: <danh sách>
```

---

## 10. Snapshot kit đã kiểm kê (My Design System · cập nhật 2026-11-24)

Chỉ dùng để tăng tốc; **luôn kiểm tra lại** vì file có thể đổi.

| Chức năng | Component | Node ID | Ghi chú |
|---|---|---|---|
| Button | `Components/Button` | `2048:5766` | 200 variant |
| Input | `Form Field` | `8073:42809` | 180 variant; **không có TEXT props** → phải sửa text con |
| Tabs | `Tab` | `2074:4996` | 18 variant; props: `Label#2074:1`, `Show Icon#2074:20` |
| Table header | `Table/Header Cell` | `2129:7879` | `Label#2129:0` |
| Table cell | `Table/Cell` | `2129:7987` | `Value#2129:35` |
| Pagination | `Pagination` | `13:337` | 3 variant |
| Filter | `Filter` | `3979:264592` | component đơn |
| Badge | `Badge` | `2075:5023` | 3 variant |
| Tag | `Tag` | `2062:96` | 108 variant; `Text#2062:0` |
| Checkbox | `Checkbox` | `13:254` | `Label#2071:0` |
| Radio | `Radio` | `13:270` | 4 variant |
| Switch | `Switch` | `13:287` | 8 variant |
| Slider | `Slider` | `2081:615` | 12 variant |
| Dialog | `Dialog` | `2197:18503` | 7 variant |
| Date Picker | `Date Picker` | `2091:1226` | 2 variant |
| Time Picker | `Time Picker` | `8101:93534` | 1 variant |
| Dropdown | `Dropdown` | `2105:7495` | phải ghép với `Dropdown Item` `2105:381` |
| Search | `sidebar Search` | `8119:57281` | chỉ bản sidebar |
| Card chuyên dụng | KPI / Stat / Metric / Analytics | `2188:17` / `2206:10411` / `2206:10424` / `2206:18260` | không có Card tổng quát |

**Đã chứng minh thiếu (tính đến 2026-11-24):** `Tooltip`, `Table/Row`, `Table container`, `Card` tổng quát. `Segment` (`2078:5526`) tồn tại nhưng là **FRAME** → không tạo instance được.
