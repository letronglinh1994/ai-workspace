# Report Board — cấu trúc trên Figma canvas

Board là **frame thật trên page `UX/Research`**, clone từ template `Template UX Research MVP` (file GSV: node `10052:41077`). Không dùng ảnh chụp board, không dùng HTML làm bản chính.

## Cấu trúc frame

```
✔︎ UX Research — <Flow>
├─ Section/Header            UX Research · avatar · Nguồn Mobbin
├─ Section/Flow Research
│  ├─ Title                   <flow>
│  ├─ Description             1–2 dòng + khác biệt bối cảnh
│  ├─ Legend                  ① = điểm chạm · mũi tên = bước tiếp
│  └─ Screens Row (auto-layout ngang)
│     ├─ Screen/01 → Image/01, Caption/01 (tiêu đề + mô tả + "① chạm X → màn 2")
│     ├─ Arrow/01
│     ├─ Screen/02 …
│     └─ Overlay (absolute): Hotspot/NN, Badge/NN, Label/NN
├─ Section/MVP Evaluation
│  ├─ Score/User      <điểm>/5 + nhận xét
│  ├─ Score/Business  <điểm>/5 + nhận xét
│  └─ Score/Technical <điểm>/5 + nhận xét (+ mức tin cậy)
└─ Section/Conclusion
   ├─ Tổng điểm + khuyến nghị + màn hình đặt
   └─ Lý do + phạm vi tối thiểu
```

## Quy tắc

- Mỗi flow **3–5 màn** (6 nếu flow dài); ảnh đúng thứ tự, không lặp.
- Mỗi ảnh có **đúng 1 hotspot** khoanh phần tử dẫn tới màn kế; nhãn không che phần tử đó.
- Caption luôn có dòng hành động: `① chạm "<nút>" → màn N` (màn cuối: `→ hoàn tất`).
- Điểm luôn ghi `/5`; tổng 1 chữ số thập phân.
- Câu kết luận trả lời đủ: **bao nhiêu điểm · có vào MVP không · đặt ở màn nào**.
- Board đặt cạnh template/board cũ, không đè; template gốc không bị sửa.
- Tên layer theo `ui-naming`; không để `Frame 8`, `image 4`.

## Ánh xạ nội dung

| Vị trí board | Nguồn |
| --- | --- |
| Title + mô tả + legend | `flow-analysis.md` |
| Ảnh + caption + hotspot | `screenshots/` + `screenshots/README.md` |
| 3 cột điểm | `mvp-scoring.md` |
| Kết luận | `mvp-scoring.md` mục khuyến nghị |

Board **không** chứa dữ liệu không có trong 3 file markdown — lệch thì sửa markdown trước rồi dựng lại.
