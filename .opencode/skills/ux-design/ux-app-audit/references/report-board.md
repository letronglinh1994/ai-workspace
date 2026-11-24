# Report Board — bố cục chuẩn

Bám template Figma **UX Research** (file `MoRZoglm5QBEAMhABK607c`, node `10052:41077`).

## Khung trang

```
┌──────────────────────────────────────────────────────────────┐
│ UX Research              ●(avatar)          Nguồn Mobbin  ▓▓ │  header, viền dưới 1px
├──────────────────────────────────────────────────────────────┤
│ Tên flow hoặc module                                         │  H1 ~40px, đậm
│ Mô tả 1–2 dòng                                               │  14px, xám
│                                                              │
│ [ảnh 1] → [ảnh 2] → [ảnh 3] → [ảnh 4]                        │  cao ~500px, bo góc
│ 1. Tên màn hình      2. ...        3. ...        4. ...      │  caption đậm 14px
│ Mô tả 1–2 dòng        ...          ...           ...         │  caption 12px xám
├───────────────────────┬──────────────────────┬───────────────┤
│ Mong muốn của User    │ Hiệu quả doanh nghiệp│ Đáp ứng kỹ thuật│
│ 4/5                   │ 5/5                  │ 3/5           │  số 32px đậm
│ nhận xét 1–2 câu      │ ...                  │ ...           │
├───────────────────────┴──────────────────────┴───────────────┤
│ Tổng điểm MVP                                                │
│ 4.0 — Nên có trong MVP — đặt tại: Lịch hẹn hôm nay            │  28px đậm
│ Lý do + phạm vi tối thiểu                                    │
└──────────────────────────────────────────────────────────────┘
```

## Quy tắc trình bày

- Mỗi flow một khối; nhiều flow xếp dọc, mỗi khối có `id` để nhảy neo.
- 3–5 ảnh/flow, **đúng thứ tự**, mũi tên `→` giữa các ảnh (ẩn trên mobile).
- Ảnh hiển thị trọn khung, không crop thanh "curated by Mobbin".
- Điểm luôn kèm `/5`; tổng điểm 1 chữ số thập phân.
- Câu kết luận phải trả lời đủ 3 ý: **bao nhiêu điểm · có vào MVP không · đặt ở màn nào**.
- Nền trắng, chữ gần đen `#111`, xám `#6b6b6b`, viền `#ececec`; không dùng màu thương hiệu (board là tài liệu research, không phải UI).
- In A4/A3: mỗi flow không bị cắt giữa 2 trang (`break-inside: avoid`).

## Ánh xạ dữ liệu

| Vị trí board | Nguồn |
| --- | --- |
| H1 + mô tả | `flow-analysis.md` mục flow tương ứng |
| Ảnh + caption | `screenshots/` + `screenshots/README.md` |
| 3 cột điểm | `mvp-scoring.md` |
| Tổng điểm + kết luận | `mvp-scoring.md` mục khuyến nghị |

Board **không** chứa dữ liệu không có trong 3 file markdown — nếu lệch, sửa markdown trước.
