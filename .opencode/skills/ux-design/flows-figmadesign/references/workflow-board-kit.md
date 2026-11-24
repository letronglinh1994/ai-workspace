# Workflow Board Kit — house style

> Cách dựng board workflow **bằng component có sẵn trong file** (không vẽ tay).
> Đây là style đã được duyệt: board `Workflow` 5 phase, card thật, connector thật, legend chuẩn.

## 1. Khi nào dùng

Dùng khi file Figma **đã có flow kit**: Task Card, Avatar (AI/Human), Role chip, connector master.
Nếu file chưa có kit → dùng Mermaid auto-layout (`mermaid2figma.py`) hoặc bootstrap kit trước, rồi quay lại style này.

## 2. Phải tìm được kit trước khi vẽ

| Thành phần | Cách tìm | Ghi chú |
|---|---|---|
| Task Card | component/symbol có 7 field: label · Task name · Mô tả · Agent · Skills · Input · Output | 420×446, tên thường là `.` |
| Avatar | component set có variant `Role=AI` / `Role=Human` | 44×44 |
| Role chip | component set `Role Task`, variant theo agent id | 24 cao |
| Connector | node `CONNECTOR` trong một board mẫu | clone, không tạo mới |
| Phase frame | frame tên `Section/Phase P0x …` | 584 rộng |

Không tìm thấy → **dừng, báo thiếu kit**, không tự dựng card bằng rectangle.

## 3. Metric chuẩn (đo từ board đã duyệt)

| Phần | Giá trị |
|---|---|
| Board | 5 cột, tổng ~4700 × 4266 (tuỳ số node) |
| Header | cao **256**, gồm Title + Legend |
| Cột phase | rộng **584**, cách nhau **310** (đủ chỗ connector chạy) |
| Header cột con | **118** (tag P0x + Title + Caption) |
| Container Task | **444×476** (card 414×446 + padding 15) |
| Container Checkpoint | **444×78** |
| Container Gate | **444×192** |
| Khoảng cách item | auto-layout stack, gap **12** |

## 4. Nội dung từng loại node

**Task Card** (7 field, đúng thứ tự):
```
label   → "<Role> · <Owner>"   vd "QA · Reviewer"
Task name → tên task
Mô tả    → 1 dòng mục đích
Agent    → agent id thật (pm-orchestrator, ui-designer, …)
Skills   → skill id, cách nhau dấu phẩy
Input    → 1–2 artifact upstream
Output   → 1–2 deliverable
```

**Checkpoint**: Avatar `Role=Human` + label `Hx · Tên` + caption `Người duyệt: user`.
**Gate**: title `Gate x · Phase`, 2 dòng `PASS → <node>` và `FAIL → <node>`.
**END**: pill bo tròn, nền xanh lá, chữ `END · APPROVED`.

## 5. Màu — bắt buộc

| Ý nghĩa | Màu |
|---|---|
| Task AI thực thi (ring card) | **Blue `#4E8CE0`** |
| Human request / checkpoint | xám `#BFBDBB` |
| Connector tuần tự | neutral `#606060` |
| PASS / APPROVED | xanh lá `#4ECB71` |
| FAIL / CHANGES | đỏ `#CB4E4E` |
| Optional / revision | xám đứt `#8C8A88` |

Không dùng màu role cho connector. Không tô đỏ toàn bộ.

## 6. Legend (copy đúng)

```
UX/UI Workflow · 5 phase
● Blue        Task AI thực thi
● Xám         Human checkpoint
● Xanh lá     PASS / APPROVED
● Đỏ          FAIL / CHANGES
● Xám đứt     Optional / Revision
```

## 7. Connector — dùng master có sẵn

1. Clone một `CONNECTOR` trong board mẫu (giữ `connectorLineType = ELBOWED`, caps `ARROW_EQUILATERAL`).
2. `connectorStart = { endpointNodeId, magnet }`, `connectorEnd = { ... }`.
3. Đặt label qua `connector.text.characters` — nhãn ngắn: `Gửi Brief`, `Gửi kết quả`, `APPROVED`, `PASS`, `Fail`.
4. Đổi màu theo trạng thái (mục 5).
5. Connector nằm trong `Layout/Stack` của cột (auto-layout giữ thứ tự) hoặc `Layout/Connectors` nếu cần tuyến riêng.
6. Kiểm: mũi tên phải chỉ **vào node đích**. Nếu clone bị ngược, đổi caps hoặc hoán start/end.

## 8. Quy trình dựng

1. **Inventory kit** (mục 2) + đọc board mẫu để lấy metric.
2. Tạo/đặt 5 `Section/Phase P0x`, mỗi cột một `Layout/Stack`.
3. Header cột: tag `P0x`, Title, Caption mô tả phạm vi.
4. Thêm `Container/Task|Checkpoint|Gate|End` theo đúng thứ tự nghiệp vụ.
5. Set instance properties (Role chip + Avatar) — đọc `componentPropertyDefinitions` lấy key thật.
6. Override 7 field của Task Card.
7. Clone connector, nối theo luồng, gán nhãn + màu.
8. Revision: tuyến riêng (lane phải cột hoặc lane giữa), nét đứt đỏ.
9. Legend ở header board.
10. Verify trước khi báo xong.

## 9. Bẫy đã gặp

| Bẫy | Cách xử lý |
|---|---|
| `strokeDashes` không tồn tại trên `VECTOR` | Đừng vẽ vector tay; dùng `CONNECTOR` clone, hoặc vẽ dash bằng nhiều subpath |
| `figma.createConnector` không có trong runtime | Clone connector mẫu |
| Component set có 2 variant **trùng tên** (`Variant8`) | Không chọn bằng property — `swapComponent` đúng variant, hoặc đề nghị rename |
| Task Card không expose component property | Override text từng layer; ghi lại để DS bổ sung property |
| `findOne` không có trên `SHAPE_WITH_TEXT` (diamond) | Dùng `.text.characters` |
| Auto-layout container cao cố định | Set height sau khi thêm con; kiểm `children` tổng ≤ height |
| Connector đè card | Nối theo magnet đúng cạnh; revision dùng lane riêng |

## 10. Verify

- [ ] 5 phase, đúng thứ tự, header đủ tag/title/caption.
- [ ] Task = instance kit (0 node tự vẽ), đủ 7 field, 0 placeholder.
- [ ] Role chip + Avatar set đúng cho 100% instance.
- [ ] Checkpoint dùng avatar Human; gate có PASS/FAIL route.
- [ ] Connector: tuần tự neutral · PASS xanh · FAIL đỏ · optional nét đứt; mũi tên đúng hướng; 0 đường cắt card.
- [ ] Legend khớp màu thực tế trên board.
- [ ] Ảnh chụp board được kiểm bằng mắt trước khi báo xong.
