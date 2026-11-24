# Figma Comment Workflow — comment → sửa → dấu check

> **Vai trò:** quy trình chuẩn khi làm việc theo comment trên Figma, và quy ước dấu check trên canvas.
> **Áp dụng cho:** mọi agent sửa Figma (ui-designer, ui-design-system, qa-ux-ui-audit, pm-figma-comment-orchestrator).

---

## 1. Dấu check — ai được dùng cái nào

| Trạng thái | Dấu | Ai được đặt | Màu |
|---|---|---|---|
| **Đã duyệt** (user đã xem và chấp nhận) | `✅` | **CHỈ USER** | xanh (emoji mặc định) |
| **AI đã sửa, chờ user duyệt** | `✔︎` (U+2714 + U+FE0E) | AI | xám `#8C8A88` hoặc tím `#7C3AED` |
| **AI không sửa được / cần user quyết** | `✕` | AI | xám đậm `#595755` |

Luật cứng:

- **AI không bao giờ dùng `✅`.** Kể cả khi AI tự thấy việc đã xong — chờ user duyệt.
- `✅` là tín hiệu "user đã xác nhận", không phải "đã làm xong". Dùng sai làm mất giá trị tín hiệu.
- Trên **layer text**: `✔︎` phải có fill là token xám hoặc tím (`Text/Tertiary`, `Purple/600`), không dùng fill xanh lá.
- Trên **tên page**: page name không set được màu → AI dùng `✔︎` (text presentation) và **không** dùng emoji `✅`. Nếu Figma render `✔︎` thành emoji xanh trên máy bạn, dùng tiền tố `[AI]` thay thế (đổi ở §1 bảng trên, áp dụng toàn bộ).
- Không xoá `✅` của user. Muốn đổi trạng thái thì thêm dấu AI bên cạnh, không sửa dấu user.

## 2. Vòng đời một comment

```
NEW            user tạo comment
  ↓ đọc + phân loại
TRIAGED        gán owner agent + phạm vi node/page
  ↓ giao việc
IN_PROGRESS    agent sửa (theo skill chuyên môn)
  ↓ tự kiểm
AI_DONE        đặt dấu ✔︎ + trả lời trong thread (nếu có quyền)
  ↓
APPROVED       user đặt ✅ và resolve comment
```

Không nhảy cóc: không đánh `✔︎` khi chưa verify; không resolve comment thay user.

## 3. Đọc comment

Dùng MCP tool `get_comments` (không cần PAT):

```
get_comments {
  fileKey,
  resolved: false,     // chỉ lấy chưa xử lý
  limit: 50,
  cursor               // phân trang nếu còn
}
```

Mỗi comment trả về: `id`, `message`, `position` (nodeId/region), `pageId`, `createdAt`, `userId`, `reactions`.

Quy tắc đọc:

- `position.nodeId` là node đích; nếu chỉ có `absolute_region` → dùng toạ độ + page để định vị, ghi rõ là "region, chưa map node".
- Comment gốc và reply: xử lý theo thread, không xử lý từng reply rời.
- Bỏ qua comment đã `resolvedAt != null`.

## 4. Phân loại & giao việc

| Dấu hiệu trong comment | Owner | Skill bắt buộc |
|---|---|---|
| màu, token, variable, bind, mode, contrast, "sai màu brand" | `ui-design-system` | `ds-token-builder` / `ds-dark-mode` / `references/contrast-adaptive-color.md` |
| component, variant, property, anatomy, instance, spacing trong component | `ui-design-system` | `ds-component-builder` |
| layout màn hình, hierarchy, typography trình bày, icon, copy | `ui-designer` | `figma-designer` |
| bảng dữ liệu, cột, phân trang, filter | `ui-designer` | `ui-data-table` |
| accessibility, contrast review, QA | `qa-ux-ui-audit` | — |
| motion, transition, prototype | `ui-motion-designer` | — |

Một comment có thể cần 2 owner → tách thành 2 việc, ghi rõ thứ tự (token trước, component sau).

## 5. Khi sửa

- Sửa theo **variable-first** nếu là lỗi màu (xem `references/contrast-adaptive-color.md` §6).
- Không sửa instance bằng override khi lỗi nằm ở component master.
- Giữ đúng phạm vi comment: chỉ node/region được nêu + node phụ thuộc trực tiếp. Không "tiện tay" sửa chỗ khác.
- Sau khi sửa: đặt `✔︎` (xám/tím) tại node hoặc page liên quan, **không** đặt `✅`.

## 6. Trả lời comment

Nếu có PAT với scope `file_comments:write` (env `FIGMA_PAT` hoặc `~/.pi/agent/figma-pat.txt`):

```bash
python3 .opencode/skills/design-system/ds-component-documentation/scripts/figma_comments.py \
  reply --file-key <KEY> --comment-id <ID> --message "<nội dung>"
```

Mẫu trả lời:

```
Đã sửa: <việc đã làm> · <node/token>
Trước → sau: <giá trị cũ> → <giá trị mới>
Kiểm: <số liệu/contrast nếu có>
Dấu: ✔︎ (chờ bạn duyệt) — không tự resolve
```

Không có PAT → ghi draft vào `projects/<slug>/review/comments-<YYYY-MM-DD>.md` để user copy, và nêu rõ trong báo cáo là **chưa trả lời được**.

## 7. Chống làm trùng

Lưu trạng thái đã xử lý ở `projects/<slug>/review/figma-comments-<fileKey>.json`:

```json
{
  "fileKey": "…",
  "updatedAt": "2026-11-24T10:00:00Z",
  "handled": {
    "2020491816": { "status": "AI_DONE", "node": "8248:176739", "agent": "ui-design-system", "at": "…" }
  }
}
```

Lần chạy sau: comment id đã `AI_DONE` mà user chưa resolve → **không sửa lại**, chỉ kiểm tra còn đúng không.

## 8. Checklist trước khi báo xong

- [ ] Đã đọc hết comment chưa resolve (phân trang đủ), có bảng triage.
- [ ] Mỗi comment có owner + node/page + việc đã làm.
- [ ] Không dùng `✅`; dấu AI là `✔︎` xám/tím.
- [ ] Không resolve comment của user.
- [ ] Comment không sửa được → ghi `✕` + lý do + cần user quyết gì.
- [ ] Đã kiểm lại node sau khi sửa (không chỉ tin agent con báo).
- [ ] Báo cáo: comment id · nội dung · hành động · file/node · trạng thái · còn chờ gì.
