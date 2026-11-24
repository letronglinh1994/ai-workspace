---
name: ux-app-audit
description: Research UX trên Mobbin và đánh giá MVP theo từng flow/module, xuất báo cáo Visual Research Board. Dùng khi cần khảo sát app tham khảo, thu thập screenshot theo trình tự flow, chấm điểm User/Business/Technical và quyết định chức năng nào vào MVP.
---

# UX App Audit — Mobbin Research & MVP Analysis

Biến việc "xem app tham khảo" thành bằng chứng có cấu trúc: flow thật → screenshot đúng thứ tự → chấm điểm → quyết định MVP có lý do.

## 1. Khi nào dùng

- Cần research UX cho một flow/module trước khi vẽ wireframe.
- Cần so sánh cách nhiều sản phẩm giải cùng một bài toán.
- Cần trả lời "chức năng này có nên vào MVP không" bằng điểm thay vì cảm tính.
- Cần báo cáo research board để người không chuyên đọc và duyệt.

**Không dùng cho:** thiết kế UI, dựng wireframe, sửa Figma. Giai đoạn này chỉ research.

## 2. Nguyên tắc bất biến

1. **Không bịa.** Không có screenshot thì ghi "không thu thập được", không mô tả như đã xem, không tự tạo ảnh rồi ghi nguồn Mobbin.
2. **Không vượt đăng nhập.** Mobbin cần tài khoản → báo user và nhờ đăng nhập trong tab đã mở. Không dùng cách lách trả phí/giới hạn.
3. **Không đánh đồng Mobbin với dự án.** App tham khảo là consumer/e-commerce; dự án có thể là B2B nội bộ, nhiều vai trò, phân quyền. Luôn ghi rõ "khác biệt bối cảnh".
4. **Không copy UI.** Mỗi nhận xét phải nêu *vì sao* pattern đó hiệu quả và *cần điều chỉnh gì*.
5. **Phân biệt 3 lớp thông tin:** `Quan sát` (thấy trên screenshot) · `Suy luận` (giải thích) · `Đề xuất` (cho dự án).
6. **Điểm phải có neo.** Mỗi điểm 1–5 kèm 1–2 câu lý do; thiếu dữ liệu kỹ thuật thì ghi "ước lượng sơ bộ".

## 3. Quy trình

### Bước 0 — Chốt phạm vi
Xác định: dự án/slug · flow hoặc module · nền tảng (iOS/Android/Web) · số sản phẩm tham khảo (2–4) · nơi ghi output.

### Bước 1 — Tìm sản phẩm theo **flow**, không theo tên
Tìm theo hành vi người dùng ("book appointment", "patient record", "task list", "checkout") trước; tên app chỉ là bước phụ. Ưu tiên app có **flow đầy đủ** từ entry → hoàn tất.

### Bước 2 — Thu thập screenshot theo trình tự
Mỗi flow 3–5 màn liên tiếp, đúng thứ tự sử dụng; không lặp 1 ảnh để lấp bố cục. Tải ảnh gốc, mở lại kiểm tra bằng mắt trước khi ghi caption. Chi tiết thao tác: `references/mobbin-playbook.md`.

### Bước 3 — Phân tích flow
Mỗi flow: tên chức năng · tên flow · mô tả · screenshot theo thứ tự · tên + vai trò từng màn · nhận xét UX (sản phẩm giải vấn đề gì, bằng cách nào).

### Bước 4 — Chấm điểm
Chấm User / Business / Technical theo `references/scoring-rubric.md`. Điểm MVP = trung bình cộng nhưng **không** dùng làm quyết định duy nhất.

### Bước 5 — Kết luận MVP
Mỗi flow: 3 điểm · tổng · khuyến nghị (Nên có / Sau / Không nên) · lý do · màn hình nên đặt · chức năng tối thiểu giữ lại. Dùng MoSCoW để nhóm, không thay thế điểm.

### Bước 6 — Xuất báo cáo
Tạo 5 output dưới đây, rồi build board HTML bằng script.

## 4. Output — trong `projects/<slug>/research/`

| File | Nội dung |
| --- | --- |
| `mobbin-sources.md` | App · nền tảng · flow đã xem · link screen · ngày truy cập · ghi chú giới hạn |
| `flow-analysis.md` | Phân tích từng flow theo mẫu §3 bước 3 |
| `mvp-scoring.md` | Bảng điểm 3 tiêu chí + tổng + khuyến nghị + lý do + MoSCoW |
| `screenshots/` | Ảnh thật, tên `NN-app-flow-screen.webp`; kèm `screenshots/README.md` ghi nguồn từng ảnh |
| `mvp-research-board.html` | Board trực quan, mỗi flow 1 khối: screenshots → 3 cột điểm → kết luận |

Nếu chưa có thư mục `research/`, tạo mới. Không ghi đè output của flow khác khi chưa hỏi.

## 5. Build board HTML

```bash
node .opencode/skills/ux-design/ux-app-audit/scripts/build-board.mjs \
  projects/<slug>/research/board.data.json \
  projects/<slug>/research/mvp-research-board.html
```

- Data mẫu: `assets/board-sample.json`.
- Script tự kiểm tra file ảnh tồn tại, escape HTML, và báo lỗi nếu thiếu trường bắt buộc.
- Board phải xem được offline (CSS nhúng), không phụ thuộc CDN.

Bố cục chuẩn (bám template Figma của dự án): `references/report-board.md`.

## 6. Quality gate — tự kiểm trước khi báo xong

- [ ] Mỗi flow có ≥3 screenshot **khác nhau**, đúng thứ tự, mở lại thấy đúng nội dung.
- [ ] Mỗi ảnh có tên màn + vai trò + nguồn (app + link).
- [ ] Có ít nhất 1 nhận xét "không nên copy" cho mỗi flow.
- [ ] Điểm có lý do; điểm kỹ thuật ghi rõ mức tin cậy.
- [ ] Quyết định MVP không chỉ dựa vào trung bình; nêu override nếu có.
- [ ] Không có câu nào khẳng định dữ liệu chưa kiểm chứng.
- [ ] Board HTML mở được, ảnh hiển thị, không tràn ngang trên desktop 1280px.

## 7. Báo cáo trả về

4–6 dòng: số flow · số app tham khảo · số screenshot · flow được khuyến nghị MVP · rủi ro/giới hạn truy cập · file đã ghi.
