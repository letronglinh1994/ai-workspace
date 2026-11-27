# Build recipe — sitemap diagram trong Figma

Công thức cụ thể để `sitemap_plan.py` + `builder.js` chạy đúng. Số liệu dưới đây lấy từ lần dựng thật: `Section/Diagram · Sitemap Bác sĩ` = `10230:49224` (23 Screen · 25 connector · 5 cột, bản 27/11).

## 1. Khảo sát file trước khi vẽ (1 lần, ~2 call)

```js
// template + không gian vẽ + connector mẫu
const sec = await figma.getNodeByIdAsync("<SECTION_ID>");
const space = sec.findOne(n => n.name === "Space draw diagram");
const protoConn = space.findOne(n => n.type === "CONNECTOR");
const screenMaster = (await space.findOne(n => n.type === "INSTANCE" && n.name === "Screen")
  .getMainComponentAsync());
const lead = sec.findOne(n => n.name === "Lead");
return {
  sec: { id: sec.id, w: sec.width, h: sec.height, page: sec.parent.name },
  space: { id: space.id, w: space.width, h: space.height, layout: space.layoutMode, clips: space.clipsContent },
  screen: { id: screenMaster.id, w: screenMaster.width, h: screenMaster.height },
  tag: screenMaster.findOne(n => n.name === "Tag")?.mainComponent?.id,
  conn: { id: protoConn.id, type: protoConn.connectorLineType, weight: protoConn.strokeWeight,
          r: protoConn.cornerRadius, strokes: protoConn.strokes },
  lead: { id: lead.id, font: lead.fontName, size: lead.fontSize },
};
```

Ghi lại 4 id: `space` · `screen` (master) · `proto-conn` · `tag` (master component của Tag, **không** phải instance trong Screen) · `lead`.

## 2. Đặt section mới mà không đè lên đồ của user

Nhân bản, **không sửa template**:

```js
const sec = await figma.getNodeByIdAsync("<SECTION_ID>");
const dup = sec.clone();
dup.name = "Section/Diagram · Sitemap <Role>";
dup.x = sec.x; dup.y = sec.y + sec.height + 200;
```

Figma đặt bản clone ở vị trí mặc định (thường lệch phải) — phải set `x/y` rồi **quét chồng lấn**:

```js
const page = dup.parent;
for (const n of page.children) {
  const b = n.absoluteBoundingBox;
  if (!b || n.id === dup.id) continue;
  const hit = !(b.x + b.width <= dup.x || dup.x + dup.width <= b.x ||
                b.y + b.height <= dup.y || dup.y + dup.height <= b.y);
  if (hit) return { overlap: { name: n.name, type: n.type, x: b.x, y: b.y, w: b.width, h: b.height } };
}
```

Có `overlap` → đổi `dup.x/y` rồi quét lại. Section của user thường là board `Components flows` (chứa component + mẫu) — **đè lên nó sẽ ra ảnh screenshot có khối xám che sơ đồ**.

## 3. Công thức kích thước

```
X(cột i)   = 16 + i*456        // i=0 Login · 1 Main · i = cấp (cấp 2 → cột 2 khi không có cột Login chèn giữa)
Y(hàng r)  = 60 + r*88          // 60 chừa chỗ header cột
space.w    = 16 + (ncol-1)*456 + 344 + 40
space.h    = 60 + (maxRow+1)*88 + 46     // 46 chừa legend
section.w  = space.w + 200               // 100 padding mỗi bên
section.h  = 314 + space.h + 40          // 314 = heading + divider của template
```

Template gốc: `Space draw diagram` ở (100, 314) trong `Section/Diagram`; heading cao 108 + divider ở 261.

## 4. Dựng node

```js
const inst = screenMaster.createInstance();
space.appendChild(inst);
inst.findOne(n => n.type === "TEXT")?.characters = label;          // "S-21e · Đơn thuốc"
inst.findOne(n => n.name === "Tag")?.findOne(n => n.type === "TEXT" && n.name === "label")
    ?.characters = n.type;                                         // Main · List · Detail · Login · Section
inst.resize(344, 58); inst.x = x; inst.y = y;
inst.name = "Screen · " + label;                                   // không để "Screen" trần
```

- Tag = **nhãn phân loại** (`n.type`), không phải cấp: `Main` · `List` · `Detail` · `Login` · `Section`.
- **Không** override `textStyleId` / `fills` trên instance — sửa master nếu sai.
- Map node để nối edge phải dùng **`n.code || n.label`** (plan không có trường `key`); sai khoá ⇒ `badEdges` đầy đủ và **0 connector**.
- Magnet: builder tự chọn theo vị trí; khi DSL ghi `magnet A>B` trong ghi chú node `link` thì builder dùng cặp đó (chống 2 arrowhead chồng 1 cạnh).
- Node cấp 2 (tab con) in **nhãn tab**, không in tên màn — tên màn để ở ghi chú/tài liệu.
- Chip filter/section: `tagMaster.createInstance()`, set `label`, `x/y`, tên `Tag · Chờ khám`.
- Header cột + legend: clone `Lead` rồi `textAutoResize = "WIDTH_AND_HEIGHT"; characters = ...` → giữ đúng style, không tạo text thô.

## 5. Connector (điểm dễ sai nhất)

**Clone connector mẫu ra khỏi space trước khi dọn**, và trỏ 2 đầu vào node bền — nếu không, xoá `Screen` là Figma xoá luôn connector mẫu:

```js
const src = space.children.find(n => n.type === "CONNECTOR");
const proto = src.clone();
sec.appendChild(proto);                                     // ra ngoài space
proto.connectorStart = { endpointNodeId: heading.id, magnet: "RIGHT" };
proto.connectorEnd   = { endpointNodeId: lead.id,    magnet: "LEFT" };
proto.visible = false;
// … dọn space, tạo Screen, xong mới clone proto cho từng link; cuối cùng proto.remove()
```

```js
const c = proto.clone();                     // KHÔNG có figma.createConnector
space.appendChild(c);
const [m1, m2] = magnets(a, b);              // xem bảng magnet bên dưới
c.connectorStart = { endpointNodeId: a.id, magnet: m1 };
c.connectorEnd   = { endpointNodeId: b.id, magnet: m2 };
c.connectorLineType = "ELBOWED"; c.cornerRadius = 24; c.strokeWeight = 2;
c.strokes = JSON.parse(JSON.stringify(protoConn.strokes));   // giữ binding màu của file
c.dashPattern = dashed ? [6, 6] : [];
```

- Magnet: cha `RIGHT` → con `LEFT`. Hai node **cùng hàng** thì elbow tự ra đường thẳng.
- Nhiều con từ 1 cha: cùng `RIGHT` → các `LEFT` khác hàng, Figma tự fan-out; không cần vẽ tay.
- Link chéo: `dashPattern [6,6]`, cùng style, tên `Connector/Hyperlink`.

### Magnet theo vị trí (đừng hard-code `RIGHT→LEFT`)

| Quan hệ 2 đầu | Magnet | Vì sao |
|---|---|---|
| đích sang **phải** (`b.x − a.x > 40`) | `RIGHT → LEFT` | dòng ngang, chạm cạnh trái đích |
| đích sang **trái** | `LEFT → RIGHT` | |
| cùng cột, đích ở **dưới** | `RIGHT → RIGHT` | bracket phải, không cắt hộp nằm giữa 2 đầu |
| cùng cột, đích ở **trên** | `TOP → BOTTOM` | cắm thẳng lên, không chui qua hộp |

Khoảng cách elbow (`~38px` ra ngoài hộp) do Figma tự chọn — chỉ cần đúng magnet là line sạch.

## 6. Tự kiểm sau khi dựng

```js
const conns = space.children.filter(n => n.type === "CONNECTOR");
return {
  screens: space.children.filter(n => n.type === "INSTANCE").length,
  conns: conns.length,
  orphan: conns.filter(c => !c.connectorStart || !c.connectorEnd).length,
  defaultNames: space.children.filter(n => /^(Frame|Group|Rectangle|Text) \d+$/.test(n.name)).length,
  tagOverflow: space.children.filter(n => n.type === "INSTANCE" &&
      n.children.some(c => c.x + c.width > n.width)).map(n => n.name),
};
```

Ngưỡng: `orphan = 0` · `defaultNames = 0` · `tagOverflow = []` · `screens` = số node trong plan.

Ảnh: `get_screenshot(nodeId=section)` → tải `curl -sfL "<url>" -o out.png` → **mở ảnh xem**, đừng chỉ tin số liệu.

## 6b. Nhãn dài

`Screen` 344 chịu ~22–27 ký tự sau `S-xx · `. Dài hơn → text 2 dòng (cao 48) hoặc tag tràn. Script trả `warn` — phải về rỗng: rút gọn tên (`Tab Dịch vụ & điều trị` → `Dịch vụ & điều trị`), đừng nới `Screen` quá 344.

## 7. Nhân ra role khác

Cùng section/template, khác 3 thứ: cây DSL, `Lead` (số màn thật), và vị trí section trên page. Không đổi hằng số hình học → các role nhìn như một bộ.

## 8. Khi file chưa có `Screen`/connector mẫu

Dừng và handoff `ui-design-system`: cần 1 component `Screen` (text + Tag) và 1 connector master trước khi vẽ. Vẽ hộp bằng `rectangle + text` là sai luật components-first, và connector clone từ đâu cũng không có.
