# Web hệ thống GSV DTech — dữ liệu tham chiếu cho GSV Mobile App

> Nguồn: `https://medtech.gsvdtech.com` (bản đang chạy của Phần mềm Phòng khám GSV DTech).
> Thời điểm thu thập: **26/11/2026**. Tài khoản dùng để xem: **Admin chi nhánh** (tên đăng nhập đã lược bỏ, chi nhánh *Phòng khám da liễu ABC*).
> Phương pháp: đăng nhập bằng trình duyệt headless (Playwright), đọc DOM từng màn hình, mở form/dropdown và ghi lại nhãn, cột, lựa chọn. Không dùng API nội bộ, không sửa dữ liệu.
> **Đã lược bỏ trước khi commit:** tên đăng nhập và mật khẩu dùng để khảo sát được thay bằng `[account]` trong dữ liệu thô; tài liệu chỉ ghi vai trò (Admin chi nhánh). Không có mật khẩu, token hay dữ liệu bệnh nhân thật trong thư mục này.

## Mục đích

Bản web là **nguồn sự thật về thuật ngữ, cấu trúc dữ liệu và luồng thao tác** của bản Desktop. Mobile dùng chung backend, nên mọi nhãn/field/trạng thái trên app phải khớp với web. Thư mục này cung cấp dữ liệu đó cho bước UX/UI.

## Phạm vi đã lấy

| Lấy | Không lấy |
|---|---|
| Menu, route, phân nhóm chức năng | Dữ liệu bệnh nhân thật (đã che) |
| Cột danh sách, bộ lọc, hành động chính | Phân hệ Kho hàng / Kế toán / Báo cáo chi tiết (ngoài phạm vi mobile) |
| Field + validation của form chính | Nội dung bệnh án chi tiết (không mở hồ sơ bệnh nhân) |
| Enum trạng thái, lựa chọn dropdown | File export Excel, in ấn |
| Vai trò + nhóm quyền | Thông tin đăng nhập, token (không lưu vào repo) |

## Có một điểm quan trọng

**Hệ thống web hiện tại chỉ có cổng cho nhân viên.** Không có portal/khu vực đăng nhập cho khách hàng. Vì vậy:

- **Staff App**: có nguồn tham chiếu trực tiếp (màn hình, form, nhãn) → dùng được ngay.
- **Patient App**: **không có màn hình web tương ứng**. Chỉ tái dùng được *thuật ngữ* và *cấu trúc dữ liệu* (khách hàng, lịch hẹn, đơn thuốc, phiếu thu…); luồng và bố cục phải thiết kế mới theo `brief.md` §7.

## File trong thư mục

| File | Nội dung |
|---|---|
| `modules.md` | Cây menu đầy đủ + route + đánh dấu desktop-only + map sang module mobile M-S*/M-P* |
| `screen-inventory.md` | 14 màn hình đã khảo sát: cột, hành động, bộ lọc, lượng dữ liệu |
| `gap-vs-ba.md` | **Đối chiếu với tài liệu Mobile**: module nào đủ / một phần / thiếu, và việc cần lấp |
| `forms.md` | Cấu trúc form Thêm mới của 6 nghiệp vụ chính (field, bắt buộc, kiểu, ghi chú) |
| `enums.md` | Giá trị thật của các dropdown/trạng thái đã mở được |
| `roles-permissions.md` | 6 vai trò + ma trận nhóm quyền (dùng cho phân quyền Staff App) |
| `glossary.md` | Thuật ngữ tiếng Việt web đang dùng — bắt buộc dùng đúng trên mobile |
| `api-notes.md` | Host API, endpoint, cách xác thực (cho dev, không cho thiết kế) |
| `nav.json`, `screens.json`, `forms.json`, `options.json`, `filter-options.json` | Dữ liệu thô máy đọc được |
| `raw-text/*.txt` | Text thuần từng màn hình (đã bỏ phần bảng dữ liệu) |
| `screenshots/staff-*.png` | Ảnh màn hình danh sách (phần bảng đã làm mờ) |
| `screenshots/form-*.png` | Ảnh dialog Thêm mới |

## Quy ước về dữ liệu cá nhân

- Mọi ảnh chụp danh sách đã **blur toàn bộ phần thân bảng** trước khi lưu.
- Không lưu tên/số điện thoại/địa chỉ khách hàng vào file text; `raw-text/` đã loại bỏ `table tbody`.
- Không lưu mật khẩu hay token. Phiên đăng nhập chỉ nằm ở thư mục tạm ngoài repo.
- Tên bác sĩ/nhân viên xuất hiện trong ảnh là tài khoản demo của hệ thống, không phải dữ liệu bệnh nhân.

## Giới hạn của dữ liệu

1. **Nhiều danh sách đang trống** (lịch hẹn, khám bệnh, đơn thuốc, nhắc hẹn, khiếu nại, chờ thu phí đều 0 dòng) → không xác thực được *giá trị trạng thái thực tế* trong bảng, chỉ lấy được tên cột và bộ lọc.
2. **Chưa lấy được "Hình thức thu"** (tiền mặt/CK/QR) và form phiếu thu đầy đủ: màn "Viết phiếu thu" mở theo tab và yêu cầu chọn khách hàng trước; tab trắng khi chưa có khách.
3. **Chưa lấy được danh sách "Mẫu khám", "Nguồn khách hàng", "Hạng khách hàng"** — dữ liệu danh mục đang trống hoặc phụ thuộc chi nhánh.
4. Web là **desktop-first** (bảng 12–19 cột, lọc theo cột, xuất Excel) — không copy layout sang mobile được, chỉ dùng nội dung.
5. Giao diện web dùng tiếng Việt không dấu ở một số chỗ (`Dang xuat` trong ảnh cũ) — mobile dùng tiếng Việt có dấu.
