# Project Design Systems

Nơi chứa Design System **riêng của từng dự án / khách hàng / tổ chức**. Tách biệt hoàn toàn với `my-design-system` và `third-party`.

## Hiện trạng

**Chưa có dự án nào.** Thư mục này trống có chủ đích.

## Cấu trúc khi có dự án

```
projects/
└─ <slug>/
   ├─ profile.md          # id, name, type: project, status, version, nguồn dữ liệu
   ├─ foundations/        # color, typography, spacing, grid
   ├─ tokens/             # token đã kiểm kê (không sửa nguồn gốc)
   ├─ components/         # danh mục component + variants
   └─ guidelines/         # quy tắc riêng của dự án
```

## Quy tắc

1. `id` của DS dự án phải trùng tên thư mục (`<slug>`), khai báo trong `design-systems/registry.md`.
2. Dự án khai báo DS đang dùng trong `projects/<slug>/AGENTS.md`:
   ```yaml
   design_system: <id>
   ```
3. Nếu dự án dùng **nhiều** DS, phải ghi rõ phạm vi:
   ```yaml
   design_system:
     - id: my-design-system
       scope: marketing pages
     - id: client-x-ds
       scope: app shell + dashboard
   ```
   Không trộn token/component giữa các phạm vi.
4. DS dự án **không** được sửa `my-design-system`; nếu cần bổ sung thì tạo bản ghi riêng trong dự án.
5. Không copy toàn bộ thư viện bên ngoài vào đây — chỉ ghi tham chiếu + phần đã tuỳ biến.

## Liên kết

- Registry: [`../registry.md`](../registry.md)
- DS mặc định: [`../my-design-system/profile.md`](../my-design-system/profile.md)
