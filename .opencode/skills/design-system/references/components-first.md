# Components-first — dựng UI bằng master có sẵn

Áp dụng cho mọi agent vẽ trên canvas Figma (`ui-designer`, `ui-design-system`, `ui-motion-designer`, `qa-ux-ui-audit` khi dựng bản vá). Bổ sung cho `fix-at-source.md`: file đó nói **sửa ở đâu**, file này nói **lấy gì để dựng**.

## 0. Luật

> Phần tử nào file đã có master thì **bắt buộc** dùng instance. Tự dựng frame + text cho một chip, tag, tab, badge, ô bảng, card, button = **blocker**, kể cả khi trông giống.

Ba lý do luật này cứng:

1. Master đổi (màu, padding, radius, font) → instance tự theo; bản dựng tay thì lệch âm thầm.
2. Bản dựng tay không có variant → không biểu diễn được state (`Default/Active/Disabled`, `Soft/Solid`, `Align`, `Size`).
3. Đếm được: `INSTANCE` vs frame tự dựng là số liệu chấm gate, không phải cảm nhận.

## 1. Trước khi vẽ — inventory (bắt buộc, làm trước mọi `use_figma` ghi)

```js
// Dán vào use_figma. Trả về master theo nhóm để chọn, không đoán tên.
const sets = figma.root.findAll(n => n.type === 'COMPONENT_SET' || n.type === 'COMPONENT');
const groups = { tag: [], tab: [], badge: [], button: [], table: [], card: [], input: [], nav: [] };
for (const s of sets) {
  const n = s.name.toLowerCase();
  if (/tag|chip|pill/.test(n)) groups.tag.push(s);
  else if (/\btab/.test(n)) groups.tab.push(s);
  else if (/badge/.test(n)) groups.badge.push(s);
  else if (/button/.test(n)) groups.button.push(s);
  else if (/table|cell/.test(n)) groups.table.push(s);
  else if (/card/.test(n)) groups.card.push(s);
  else if (/input|select|checkbox|radio|toggle/.test(n)) groups.input.push(s);
  else if (/nav|sidebar|menu|breadcrumb/.test(n)) groups.nav.push(s);
}
return Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.map(s => ({
  id: s.id, name: s.name, type: s.type,
  w: Math.round(s.width), h: Math.round(s.height),
  variants: s.type === 'COMPONENT_SET' ? s.children.length : 1,
}))]));
```

Rồi đọc `componentPropertyDefinitions` của master được chọn để biết **variant + text property**, không set text bằng cách override node con.

> **Cảnh báo đã từng sai:** file GSV có 1307 component set / 8804 component nằm rải trên nhiều page (`(AI) ↳ ✅ Tags`, `↳ ✅ Tabs`, `↳ ✅ Data Table`, `↳ ✅ Card`…). Quét **một page** rồi kết luận "page không có component" là sai. Luôn quét `figma.root`.

## 2. Bảng ánh xạ — phần tử trình bày → master ưu tiên

| Phần tử trên board / màn | Master ưu tiên | Ghi chú |
|---|---|---|
| Nhãn trạng thái, quyền (`R`/`W`/`RW`), `?`, legend chip, tag màu | `Tag` | chọn `Style` (Soft/Solid/Filled) · `Color` · `Type` (Square/Rounded) · `Size`; text qua property `Text` |
| Tab điều hướng (header tab, tab bar) | `Tab` | `State` Active/Default/Disabled · `Size` · bật/tắt icon + badge |
| Số đếm nhỏ trên tab/icon | `Badge` | `State` Active/Default/Disabled |
| Ô bảng (body) | `Table/Cell` | `Type` Text/Number/Tag/Status/Checkbox/… · `Grid` bật để có đường kẻ của master |
| Ô header bảng | `Table/Header Cell` | `State` Text/SortAsc/SortDesc · `Align` Left/Right · tắt Checkbox/Filter/Search nếu không dùng |
| Khung card nội dung | `Components/Card/*` (Base/Summary/KPI/List Item…) | chỉ dùng khi hình thức khớp; không thì frame + token + ghi Handoff |
| Nút | `Components/Button` | luôn dùng instance, kể cả nút phụ trên board |
| Sidebar / menu / breadcrumb | master `nav` tương ứng | không tự dựng lại |

Tên master ở trên là của file GSV (`MoRZoglm5QBEAMhABK607c`) tại 26/11/2026; file khác thì đọc inventory ở §1, **không bê nguyên tên**.

## 3. Khi không có master

1. Dựng bằng frame + text + **token của file** (không hex thô, không text thiếu `textStyleId`).
2. Đặt tên node có tiền tố `⚠ NoMaster · <vai trò>` để nhìn ra ngay.
3. Ghi **Handoff cho `ui-design-system`**: phần tử gì · màn/board nào · cần variant nào · lý do không dùng được master hiện có.
4. Không nhân bản phần tử đó ra 20 chỗ rồi mới báo — báo trước, chờ master.

## 4. Bằng chứng bắt buộc trong báo cáo

| Số liệu | Ngưỡng |
|---|---|
| Bảng mapping: phần tử → component id + variant đã chọn | phải có |
| Số instance theo từng master | phải có |
| Số phần tử thuộc loại **đã có master** mà vẫn là frame tự dựng | **0** |
| Danh sách `⚠ NoMaster` | kèm Handoff |
| `audit-component-usage.js` | `handBuilt > 0` ở nhóm có master = blocker |

Đo bằng `ui-design/figma-designer/scripts/audit-component-usage.js` (dán vào `use_figma`), cùng chỗ với `audit-text-styles.js`.

## 5. Hệ quả với gate

Gate 4 (`quality-gates.md`) thêm điều kiện: **0 phần tử tự dựng thuộc loại có master**. Báo cáo chỉ có "đã dùng token, đã bind variable" mà không có bảng mapping component = **chưa xong**.
