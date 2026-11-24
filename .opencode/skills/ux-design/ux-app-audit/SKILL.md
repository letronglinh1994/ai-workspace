---
name: ux-app-audit
description: Research UX trên Mobbin và đánh giá MVP theo từng flow/module, dựng Visual Research Board trên Figma canvas (kèm hotspot chỉ rõ chỗ chạm). Dùng khi cần khảo sát app tham khảo, thu thập screenshot theo trình tự flow, chấm điểm User/Business/Technical và quyết định chức năng nào vào MVP.
---

# UX App Audit — Mobbin Research & MVP Analysis

Biến việc "xem app tham khảo" thành bằng chứng có cấu trúc: flow thật → screenshot đúng thứ tự → **điểm chạm trên từng màn** → chấm điểm → quyết định MVP có lý do.

**Owner:** agent `ux-product-research`. Các agent khác chỉ **đọc** output, không tạo/sửa research.

## 1. Khi nào dùng

- Cần research UX cho một flow/module trước khi vẽ wireframe.
- Cần so sánh cách nhiều sản phẩm giải cùng một bài toán.
- Cần trả lời "chức năng này có nên vào MVP không" bằng điểm thay vì cảm tính.
- Cần board research để người không chuyên đọc và duyệt **ngay trên Figma**.

**Không dùng cho:** audit chất lượng UI/DS đã có (→ `ui-audit`), dựng/sửa UI (→ `figma-designer`, `ui-wireframe`), sửa token/component (→ `ds-*`).

## 2. Nguyên tắc bất biến

1. **Không bịa.** Không có screenshot thì ghi "không thu thập được"; không mô tả như đã xem; không tự tạo ảnh rồi ghi nguồn Mobbin.
2. **Không vượt đăng nhập.** Mobbin cần tài khoản → báo user đăng nhập trong tab đã mở. Không lách giới hạn trả phí.
3. **Không đánh đồng Mobbin với dự án.** App tham khảo có thể là consumer/e-commerce; dự án có thể là B2B nội bộ, nhiều vai trò. Luôn ghi rõ "khác biệt bối cảnh".
4. **Không copy UI.** Mỗi nhận xét phải nêu *vì sao* pattern hiệu quả và *cần điều chỉnh gì*.
5. **Phân biệt 3 lớp:** `Quan sát` (thấy trên ảnh) · `Suy luận` (giải thích) · `Đề xuất` (cho dự án).
6. **Điểm phải có neo.** Mỗi điểm 1–5 kèm lý do; thiếu dữ liệu kỹ thuật ghi "ước lượng sơ bộ".
7. **Chỉ rõ chỗ chạm.** Mỗi bước phải trả lời được: *người dùng chạm vào đâu để sang màn kế tiếp*. Không có hotspot = chưa xong.

## 3. Quy trình

### Bước 0 — Đọc tài liệu dự án trước, rồi mới chốt phạm vi

Bắt buộc đọc, theo thứ tự:
1. `projects/<slug>/AGENTS.md` → mục tiêu, phạm vi, `design_system`, ràng buộc.
2. `projects/<slug>/brief.md` → nghiệp vụ gốc, vai trò, chức năng Có / Một phần / Không.
3. `projects/<slug>/plan.md` + `decisions.md` → đợt này làm gì, đã loại gì.
4. `projects/<slug>/research.md` nếu có → persona, Must/Should/Could.

Từ tài liệu mới xác định: **flow nào cần research**, vì sao, chấm điểm kỹ thuật dựa trên ràng buộc nào (ví dụ: dùng chung API với Desktop, không đổi cấu trúc dữ liệu).
Research không có câu hỏi từ brief = research lan man.

Sau đó chốt: dự án/slug · flow/module · nền tảng · số app tham khảo · **page Figma đích** · vị trí board. Thiếu tài liệu dự án → hỏi, không tự suy ra phạm vi.

### Bước 1 — Tìm theo flow, không theo tên app
Query hành vi ("book appointment", "create order", "task list", "customer profile"); ưu tiên app có **flow đầy đủ** entry → hoàn tất. Chi tiết: `references/mobbin-playbook.md`.

### Bước 2 — Thu thập screenshot theo trình tự
Mỗi flow **3–5 màn** (được phép 6 nếu flow thật dài), đúng thứ tự; không lặp 1 ảnh. Tải ảnh gốc, **mở lại kiểm tra bằng mắt**, convert sang PNG trước khi đưa vào Figma.

### Bước 3 — Phân tích flow
Mỗi flow: tên chức năng · tên flow · mô tả · screenshot theo thứ tự · tên + vai trò từng màn · nhận xét UX · **điểm chạm từng bước**.

### Bước 4 — Chấm điểm
Theo `references/scoring-rubric.md`. Điểm MVP = trung bình cộng, nhưng **không** dùng làm quyết định duy nhất.

### Bước 5 — Dựng board trên Figma canvas
Theo `references/figma-board-recipe.md`. Bắt buộc:
- Clone template UX Research của dự án (không sửa template gốc).
- Mỗi ảnh: **ring đỏ + badge số + nhãn hành động** đúng vị trí nút thật.
- Dưới caption: dòng `① chạm "X" → màn 2`.
- Legend dưới mô tả: `①②③ = vị trí chạm · mũi tên = bước tiếp`.
- Đặt trên đúng page `UX/Research`, tên frame `✔︎ UX Research — <Flow>`.
- Tên layer theo `ui-naming` (`.opencode/skills/design-system/references/layer-naming.md`).

### Bước 6 — Xuất tài liệu kèm
Tạo 4 file markdown trong `projects/<slug>/research/` (xem §4) rồi chạy quality gate.

## 4. Output

| Nơi | Nội dung |
| --- | --- |
| **Figma canvas** (page `UX/Research`) | Frame `✔︎ UX Research — <Flow>`: ảnh + hotspot + 3 cột điểm + kết luận |
| `research/mobbin-sources.md` | App · nền tảng · flow · link screen · ngày truy cập · giới hạn |
| `research/flow-analysis.md` | Phân tích từng flow + điểm chạm từng bước |
| `research/mvp-scoring.md` | Bảng điểm 3 tiêu chí + tổng + khuyến nghị + MoSCoW |
| `research/screenshots/` | Ảnh PNG thật, tên `NN-app-flow-screen.png`, kèm `README.md` ghi nguồn |

Không xuất HTML làm board chính. `scripts/legacy/build-board.mjs` chỉ dùng khi user **yêu cầu rõ** bản HTML offline.

## 5. Quality gate — tự kiểm trước khi báo xong

- [ ] Mỗi flow ≥3 screenshot **khác nhau**, đúng thứ tự, mở lại thấy đúng nội dung.
- [ ] **Mỗi ảnh có đúng 1 hotspot** khoanh đúng phần tử dẫn tới màn kế; nhãn không che nút được khoanh.
- [ ] Badge số trên ảnh khớp số thứ tự caption và dòng `→ màn N`.
- [ ] Không còn `Frame 123`, `Group 45`, `Rectangle 12`, `image 4` trên board mới; chạy `ui-naming/scripts/audit-naming.js`.
- [ ] Mỗi ảnh có tên màn + vai trò + nguồn (app + link).
- [ ] Có ít nhất 1 nhận xét "không nên copy" cho mỗi flow.
- [ ] Điểm có lý do; điểm kỹ thuật ghi rõ mức tin cậy.
- [ ] Quyết định MVP không chỉ dựa vào trung bình; nêu override nếu có.
- [ ] Board nằm đúng page, không đè template/board khác; template gốc không bị sửa.
- [ ] Không có câu khẳng định dữ liệu chưa kiểm chứng.

## 6. Báo cáo trả về

4–6 dòng: số flow · số app · số screenshot · link frame Figma · flow khuyến nghị MVP · rủi ro/giới hạn · file đã ghi.
