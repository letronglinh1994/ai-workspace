# Figma Board Recipe — dựng Visual Research Board trên canvas

Quy trình đã kiểm chứng trên file GSV (`MoRZoglm5QBEAMhABK607c`), template `UX Research MVP`, 3 màn và 5 màn.

## 0. Chuẩn bị

1. `create_session` với fileKey.
2. Đọc skill `figma-use` + `figma-generate-design` (qua MCP resource nếu chưa cài).
3. Xác định page đích (`UX/Research`) và template: node frame tên `Template UX Research MVP` (hoặc frame có 4 ảnh + 3 mũi tên).
4. Đọc `ui-naming` trước khi tạo layer mới.

**Không sửa template gốc.** Luôn clone.

## 1. Clone + đặt vị trí

```js
const page = await figma.getNodeByIdAsync('<PAGE_ID>');
await figma.setCurrentPageAsync(page);
const tpl = await figma.getNodeByIdAsync('<TEMPLATE_ID>');
const board = tpl.clone();
board.name = '✔︎ UX Research — <Flow>';
board.x = <x>; board.y = <y>;   // quét page.children để tránh đè
```

- Template gốc rộng 2108 (4 màn). Bỏ bớt cột thì **chỉ xoá trong hàng ảnh**, không xoá theo toạ độ toàn board (dễ xoá nhầm cột điểm thứ 3).

## 2. Thêm màn thứ 5/6 (nếu cần)

Hàng ảnh là **auto-layout ngang**. Muốn 5 màn:

```js
const row = board.findOne(n => n.type === 'FRAME' && Math.round(n.width) === 1908 && Math.round(n.height) === 934);
const screens = row.children.filter(n => n.type === 'FRAME' && Math.round(n.width) === 357);
const newScreen = screens[screens.length - 1].clone();
row.appendChild(newScreen);
const newArrow = row.children.find(n => n.name === 'Components/Button').clone();
row.appendChild(newArrow);
row.insertChild(row.children.indexOf(newScreen), newArrow); // chen arrow trước màn mới
```

## 3. Ảnh: WebP → PNG trước khi upload

Figma nhận `imageHash` cho WebP nhưng **không đọc được metadata** → khung trắng. Luôn convert:

```powershell
ffmpeg -y -i shot.webp shot.png
```

```js
// 1) xin URL upload gắn thẳng vào node ảnh
await tools.figma.upload_assets({ fileKey, currentPageId, count: n, nodeIds: [imgIds...], scaleMode: 'FILL' });
// 2) POST từng file PNG vào submitUrl (Content-Type: image/png)
```

Sau khi POST: mở lại screenshot để xác nhận ảnh hiện, không tin mỗi `success: true`.

## 4. Hotspot — phần quyết định "chạm vào đâu"

### 4.1 Lấy toạ độ phần tử trong ảnh gốc
- Ảnh Mobbin thường **720×1681**.
- Cách chắc chắn: crop vùng nghi ngờ bằng `magick`/`ffmpeg` rồi xem; hoặc quét màu nút (đen `#111`, vàng brand) trên raw RGB để lấy bounding box.
- Không ước lượng bằng mắt rồi ghi bừa.

### 4.2 Map sang khung 357×810

```
scale = 357 / imgW
offsetY = (810 - imgH * scale) / 2      // FILL cắt trên/dưới
xBoard = srcX * scale
yBoard = srcY * scale + offsetY
```

Với 720×1681: `scale = 0.49583`, `offsetY = -11.75`.

### 4.3 Đặt overlay lên hàng ảnh (KHÔNG đặt vào frame màn)

Frame màn là **auto-layout dọc** (ảnh + caption). Append overlay vào đó sẽ bị đẩy xuống dưới caption.

```js
function abs(parent, node, x, y) {
  parent.appendChild(node);
  if (parent.layoutMode && parent.layoutMode !== 'NONE') node.layoutPositioning = 'ABSOLUTE';
  node.x = x; node.y = y;
}
```

Toạ độ overlay = `colX + box.x`, `box.y`; `colX` = 0, 517, 1034, 1551, 2068…

### 4.4 Bộ overlay mỗi ảnh

| Node | Kích thước | Ghi chú |
| --- | --- | --- |
| Ring | bằng box, stroke đỏ `#F04438` 3px, radius 10, fill none | `strokeAlign: 'OUTSIDE'` |
| Badge | 26×26, radius 13, fill đỏ | đặt `ring.x-11`, `ring.y-11` (clamp ≥2) |
| Số | text 14 SemiBold trắng | **phải `appendChild` + `layoutPositioning='ABSOLUTE'`**, nếu chỉ `createText` rồi set x/y sẽ nằm ngoài board |
| Nhãn | auto-layout HUG, fill `#111`, padding 10/6, radius 6, text 11 trắng | ưu tiên trên ring; nếu `<4px` hoặc che control khác → đặt phải/dưới |

Quy tắc nhãn: **không che phần tử đang được khoanh**. Nếu phía trên là header/menu khác, đẩy nhãn sang phải ring.

### 4.5 Caption + dòng hành động

- Caption frame cao 116; thêm text 12 SemiBold đỏ tại `y=92`:
  `① chạm "<Tên nút>" → màn 2`
- Nếu template đã có số thứ tự "1." trong caption, giữ nguyên, không đánh số trùng.

### 4.6 Legend

Text 13 Regular xám, đặt dưới mô tả (board `x=100`, `y≈340`):
`①②③ = vị trí người dùng chạm trên ảnh · mũi tên = bước tiếp theo`

## 5. Nội dung text

```js
const segs = node.getStyledTextSegments(['fontName']);
for (const s of segs) await figma.loadFontAsync(s.fontName);
node.characters = value;
node.textAutoResize = 'HEIGHT';
```

- Title 48 SemiBold, mô tả 16 Regular, caption 22 SemiBold + 16 Regular.
- Điểm số 48 SemiBold: `4/5` (không kèm chữ).
- Dòng kết luận 48 SemiBold: `<điểm> — <khuyến nghị> — đặt tại: <màn>`.
- Ghi chú 16 Regular; nếu dài, tăng chiều cao text chứ không cắt chữ.

## 6. Layer naming (bắt buộc)

Theo `ui-naming` / `layer-naming.md`:

| Layer | Tên |
| --- | --- |
| Board | `✔︎ UX Research — <Flow>` |
| Vùng | `Section/Flow Research`, `Section/MVP Evaluation`, `Section/Conclusion` |
| Ảnh | `Image/<NN> <Screen>` |
| Caption | `Caption/<NN> <Screen>` |
| Hotspot | `Hotspot/<NN>` · `Badge/<NN>` · `Label/<NN>` |
| Cột điểm | `Score/User`, `Score/Business`, `Score/Technical` |

Cấm: `Frame 123`, `Group 45`, `Rectangle 12`, `Text 01`, `image 4`.

## 7. Lỗi đã gặp (đừng lặp)

| Lỗi | Nguyên nhân | Cách tránh |
| --- | --- | --- |
| Ảnh trắng | upload WebP | convert PNG trước |
| Overlay nằm dưới caption | append vào frame màn (auto-layout dọc) | append vào hàng ảnh + ABSOLUTE |
| Số 1–5 biến mất khỏi board | `createText` nhưng không `appendChild` | luôn append rồi set vị trí |
| Mất cột điểm thứ 3 | xoá node theo `x >= 1400` toàn board | chỉ xoá con của hàng ảnh |
| Ring lệch khỏi nút | đoán toạ độ bằng mắt | crop/scan ảnh gốc rồi map công thức |
| Nhãn che nút | đặt mặc định phía trên | kiểm tra va chạm, đổi phải/dưới |
