# Nền & clipping — luật container

Áp dụng cho mọi agent vẽ trên canvas (`ui-designer`, `ui-design-system`, `ui-motion-designer`). Bổ sung `components-first.md` (dựng bằng gì) — file này nói **nền đặt ở đâu** và **khi nào được cắt**.

## 1. Một khối — một nền

> Mỗi card / section / block chỉ có **đúng 1 lớp fill ở container ngoài cùng**. Mọi container con (row, column, list, wrapper, spacer, group) để `fills = []`.

Nền lồng nhau gây ba lỗi thấy được trên canvas:

1. **Seam**: hai nền cùng màu nhưng radius/padding khác → hiện đường gãy ở góc.
2. **Nhiễu thị giác**: mắt đọc mỗi mảng màu là một khối riêng, phá phân cấp.
3. **Không sửa được**: đổi nền card không ăn xuống các mảng con; phải sửa từng chỗ.

**Được phép có nền riêng** (phải kể tên trong báo cáo):

| Ngoại lệ | Lý do |
|---|---|
| Tag / Badge / Chip (do component master) | nền là một phần định nghĩa component |
| Table header row | phân biệt header với body |
| Input / Select / Textarea | affordance vùng nhập |
| Overlay / scrim / tooltip | tách khỏi nền phía sau |
| Row ở state selected / hover / disabled | biểu diễn state |
| Media / thumbnail / ảnh | nền là nội dung |

Cấm: chip tự dựng có nền; mỗi dòng hoặc mỗi cột có nền; lồng hai nền **cùng màu** (vô nghĩa); nền trên `Spacer`.

**Ngưỡng đo:** `filledFrames ≤ (số block + số ngoại lệ)` và `maxBgDepth ≤ 1`.

## 2. `clipsContent` mặc định = `false`

Chỉ bật khi **cần mask thật**: ảnh cover, danh sách cuộn, progress bar, gradient tràn.

Cấm bật trên card / section / table / row chỉ để "cho gọn" hoặc "sợ tràn". Nhiều component trong file dùng `strokeAlign = OUTSIDE` (viền vẽ ra ngoài khung) — bật clip là **cắt mất viền**, và tệ hơn là cắt lệch chỉ ở một số cạnh, nhìn như lỗi render.

Trước khi bật clip trên một container, kiểm con:

```js
const risk = node.findAll(n =>
  (n.type === 'INSTANCE' || n.type === 'FRAME') &&
  n.strokes && n.strokes !== figma.mixed && n.strokes.length > 0 &&
  n.strokeAlign === 'OUTSIDE'
);
// risk.length > 0 → KHÔNG bật clipsContent
```

Cần bo góc mà con thò ra? Dùng `cornerRadius` trên container + stroke `INSIDE`, **không** clip.

**Ngưỡng đo:** `clippedParents = 0` trừ danh sách mask có chủ đích; `outsideStrokeInsideClip = 0`.

## 3. Thứ tự quyết định khi dựng một khối

1. Khối có cần tách khỏi nền trang? → đặt **một** nền ở container ngoài.
2. Bên trong có vùng cần khác nền? → chỉ những vùng thuộc danh sách ngoại lệ mới có nền.
3. Có phần tử thò ra ngoài khung? → **không** clip; nới khung hoặc dùng padding.
4. Có buộc phải cắt? → ghi lý do vào báo cáo + tên node.

## 4. Báo cáo bắt buộc

| Số | Ngưỡng |
|---|---|
| `filledFrames` (frame có fill, không tính text/instance) + danh sách token | ≤ block + ngoại lệ |
| `maxBgDepth` (số cấp nền lồng nhau) | ≤ 1 |
| `rawFills` (fill không bind variable) | 0 |
| `clippedParents` + tên node + lý do | 0 nếu không có mask |
| `outsideStrokeInsideClip` | 0 |

Đo bằng `ui-design/figma-designer/scripts/audit-containers.js`.
