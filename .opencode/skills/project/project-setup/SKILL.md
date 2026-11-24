---
name: Project Setup
description: Khởi tạo dự án thiết kế từ brief/tài liệu BA — tạo context, brief, scope, requirements, câu hỏi mở; phân tích tài liệu (docx/pdf/md) thành markdown có dẫn nguồn, không bịa. Dùng ở bước đầu của workflow UX/UI.
---

# Project Setup — khởi tạo & phân tích tài liệu

> **Dùng khi:** bắt đầu dự án mới, hoặc nhận thêm tài liệu (BA/URD/SRD) cần đưa vào context.
> **Không dùng cho:** research đối thủ (`ux-app-audit`), thiết kế (`ui-*`), audit (`ui-audit`, `ux-audit`).

## 1. Nguyên tắc

1. **Không bịa.** Thiếu dữ liệu → ghi `[cần xác nhận]`, không tự suy ra nghiệp vụ/giá/quy trình.
2. **Dẫn nguồn.** Mỗi yêu cầu ghi nguồn: tên tài liệu + mục/trang nếu có.
3. **Phân biệt 4 lớp:** `Yêu cầu` (có trong tài liệu) · `Quyết định` (user chốt) · `Giả định` (agent suy luận, phải nêu) · `Câu hỏi mở`.
4. **Không sửa tài liệu gốc**; chỉ tạo bản markdown trong project.

## 2. Quy trình

### Bước 1 — Tạo context dự án

```text
projects/<slug>/
├─ AGENTS.md          ← copy từ projects/_template, điền mục 1–6
├─ brief.md           ← yêu cầu gốc + phạm vi
├─ decisions.md       ← nhật ký quyết định
```

`AGENTS.md` bắt buộc có `design_system:` (không khai báo → `my-design-system`).

### Bước 2 — Đọc tài liệu

| Định dạng | Cách đọc |
|---|---|
| `.md` / `.txt` | đọc trực tiếp |
| `.docx` | trích paragraph + table (giữ thứ tự heading) |
| `.pdf` | trích text theo trang, đánh dấu trang |
| Hình trong tài liệu | mô tả + ghi `[hình: trang N]`, không suy diễn số liệu |

Không đọc được → báo thiếu, không đoán nội dung.

### Bước 3 — Viết `brief.md`

Bắt buộc đủ 6 mục:

1. **Mục tiêu** — vấn đề, kết quả mong đợi, cách đo thành công.
2. **Phạm vi** — bảng `Có / Một phần / Không` cho từng phân hệ, kèm lý do.
3. **Đối tượng & nền tảng** — vai trò người dùng, thiết bị, ngôn ngữ.
4. **Ràng buộc** — kỹ thuật, dữ liệu, bảo mật, thời gian, thương hiệu.
5. **Nguồn tham khảo** — tài liệu gốc (tên, ngày, phiên bản).
6. **Câu hỏi mở** — danh sách `[cần xác nhận]` có người trả lời dự kiến.

### Bước 4 — Requirements tối thiểu

Bảng yêu cầu, mỗi dòng: `ID · Yêu cầu · Loại (chức năng/phi chức năng) · Ưu tiên (Must/Should/Could) · Nguồn · Trạng thái`.

Không có nguồn → không được đưa vào Must.

### Bước 5 — Báo cáo

3–5 dòng: số yêu cầu · số câu hỏi mở · phần tài liệu không đọc được · file đã ghi.

## 3. Quality gate (tự kiểm)

- [ ] `projects/<slug>/AGENTS.md` có `design_system`.
- [ ] `brief.md` đủ 6 mục, không mục nào rỗng.
- [ ] Mọi yêu cầu Must có nguồn.
- [ ] Câu hỏi mở có danh sách rõ ràng, không nằm rải rác.
- [ ] Không có số liệu/nghiệp vụ tự tạo.

## 4. Ranh giới

| Việc | Nơi làm |
|---|---|
| Research đối thủ, chấm MVP | `ux-app-audit` |
| Sitemap/flow/IA | agent `ux-architect` |
| Audit tài liệu sau bước này | `ux-audit` |
