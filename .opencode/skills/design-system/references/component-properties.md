# Component properties — dùng đúng variant & property

Áp dụng cho mọi agent dùng component trong Figma (`ui-designer`, `ui-design-system`, `ui-motion-designer`). Bổ sung `components-first.md` (dựng bằng master nào) — file này nói **điều khiển master đó bằng gì**.

## 0. Luật

> Component có property thì **điều khiển bằng property**. Cấm thay thế nội dung component bằng ký tự: `✔ ✓ ✕ ✖ ⚠ ? — → ← ├ └ │` không phải icon.

Ký tự không scale theo size, không đổi được weight, lệch baseline so với icon thật, và khi master đổi icon thì bản dựng tay không theo. Một board có 26 dấu `✔` gõ tay là 26 chỗ phải sửa lại.

## 1. Trước khi dùng — đọc property definitions

```js
const inst = figma.createInstance();          // hoặc instance có sẵn
const master = await inst.getMainComponentAsync();
const defs = master.parent.type === 'COMPONENT_SET' ? master.parent.componentPropertyDefinitions : master.componentPropertyDefinitions;
// defs: { 'Text#2062:0': {type:'TEXT', defaultValue:'Tag'},
//         'Icon Left#8088:0': {type:'BOOLEAN', defaultValue:false},
//         'Left Icon#8088:218': {type:'INSTANCE_SWAP', defaultValue:'9:10159'},
//         'Color': {type:'VARIANT', variantOptions:[...]} }
```

Ba loại phải phân biệt:

| Loại | Dùng để | Ghi chú |
|---|---|---|
| `VARIANT` (`Style`, `Color`, `Size`, `Type`, `State`, `Align`) | đổi hình thức | đặt qua `setProperties({ 'Color': 'Teal' })` |
| `TEXT` (`Text`, `Label`, `Value`, `Name`…) | đổi chữ | **không** sửa node text con |
| `BOOLEAN` (`Icon Left`, `Icon Right`, `Show Icon`, `Show Badge`, `Show Checkbox`, `Show Filter`, `Show Search`, `Grid`) | bật/tắt phần tử | bật rồi mới swap icon |
| `INSTANCE_SWAP` (`Left Icon`, `Right Icon`, `Prefix Icon`) | đổi icon | truyền **id component icon**, không truyền text |

## 2. Cách set — dùng key đầy đủ

```js
inst.setProperties({
  'Text#2062:0': '',            // không hiện chữ
  'Icon Left#8088:0': true,     // bật icon trái
  'Left Icon#8088:218': '9:10159', // id component icon trong page Icon
  'Color': 'Teal',
  'Size': 'Small',
});
```

- Key phải lấy **nguyên văn từ `componentPropertyDefinitions`**, kể cả hậu tố `#2062:0`. Đoán key → `setProperties` fail **im lặng** (không throw), instance không đổi.
- Sau khi set, đọc lại `inst.componentProperties` để xác nhận value đã vào.
- Không override node con (`Text`, `icon`, `prefix`) để thay property. Override **layout sizing** (width/height) thì được, nhưng ghi vào báo cáo.

## 3. Bảng property thật của file GSV (đo 26/11/2026)

| Master | Property quan trọng |
|---|---|
| `Tag` `2062:96` | `Text` · `Icon Left` / `Icon Right` (BOOLEAN, mặc định **false**) · `Left Icon` (`9:10159`) / `Right Icon` (`9:1164`) · `Style` Soft/Solid/Filled · `Color` Default/Blue/Green/Orange/Red/Purple/Teal/Yellow/Brown · `Type` Square/Rounded · `Size` Medium/Small |
| `Tab` `2074:4996` | `Label` · `Show Icon` / `Show Badge` · `Prefix Icon` · `State` Active/Default/Disabled · `Size` L/M/S · `Type` Primary/Secondary · `Style` Line Top/Bottom |
| `Table/Cell` `2129:7987` | `Value` / `Name` / `Subtitle` / `Count` (TEXT) · `Grid` (BOOLEAN) · `Type` Text/Number/Product/Tag/Status/Checkbox/… |
| `Table/Header Cell` `2129:7879` | `Label` · `Show Checkbox` / `Show Filter` / `Show Search` / `Filtered` / `badge` / `Grid` · `State` Text/SortAsc/SortDesc · `Align` Left/Right |

Icon có sẵn trong page `↳ ✅ Icon` (mỗi icon 6 weight Regular/Thin/Light/Bold/Fill/Duotone):

| Nghĩa | Set id | Variant dùng |
|---|---|---|
| có / đạt | `CheckCircle` `9:10144` (hoặc `Check` nếu có) | `Weight=Regular` |
| không có / trống | `Minus` `9:1779` | `Weight=Regular` |
| chưa chốt / câu hỏi | `Question` `9:291` | `Weight=Regular` |
| cảnh báo | `WarningCircle` `9:33` · `WarningOctagon` `9:5` | `Weight=Regular` |
| sai / đóng | `X` `9:1163` · `Prohibit` `9:319` | `Weight=Regular` |
| điều hướng | `CaretRight` `9:3899` · `CaretDown` `9:3927` | `Weight=Regular` |

## 4. Ký tự được phép và không được phép

| Được phép (chữ, không phải icon) | Cấm (đang giả làm icon) |
|---|---|
| dấu phân cách trong câu: `·` `—` `×` `…` `( )` | `✔` `✓` `✕` `✖` `⚠` `?` `→` `←` `├` `└` `│` dùng làm biểu tượng trạng thái |
| chữ trong `Text`/`Label`/`Value` property | ký tự thay cho `Icon Left` / `Icon Right` / `Prefix Icon` |

Một dấu `—` trong câu văn là chữ. Một dấu `—` đại diện "không có quyền" trong ô bảng là **icon `Minus`** hoặc text property có chủ đích — phải nói rõ trong báo cáo.

## 5. Không có property cần dùng

Dừng lại, ghi Handoff cho `ui-design-system`:

- Component thiếu property (ví dụ `Table/Cell` không có `Align=Center`, `Tag` không có `Color` phù hợp nghĩa).
- Thiếu icon cho nghĩa cần biểu diễn.
- Boolean tồn tại nhưng không ẩn/hiện được con (lỗi master).

Không chèn ký tự thay thế, không nhân bản instance rồi sửa con.

## 6. Báo cáo bắt buộc

| Số | Ngưỡng |
|---|---|
| Bảng `instance → property đã set (key + value)` | phải có |
| `glyphIconCount` — text trong instance mang ký tự icon | **0** |
| `iconInstances` — số icon instance thật đang dùng | > 0 nếu board có biểu tượng |
| `silentFailProps` — property set mà đọc lại không đổi | **0** |

Đo bằng `ui-design/figma-designer/scripts/audit-icon-props.js`.
