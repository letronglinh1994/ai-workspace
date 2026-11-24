# Mobbin Playbook — thu thập bằng chứng

## 1. Truy cập

1. Mở `https://mobbin.com` bằng Browser Skill (`browser.tabs.open`).
2. Nếu thấy nút **Log in** → dừng, báo user đăng nhập trong tab đó. Không dùng credential trong chat nếu user chưa chủ động gửi.
3. Sau khi đăng nhập, kiểm tra avatar góc phải trước khi research.

## 2. Tìm theo flow

| Nhu cầu | Query gợi ý |
| --- | --- |
| Đặt lịch / chọn giờ | `appointment`, `booking time slot`, `schedule` |
| Hồ sơ khách/khách hàng | `customer profile`, `client details`, `patient record` |
| Danh sách công việc | `task list`, `worklist`, `inbox`, `today` |
| Bảng điều khiển | `dashboard`, `analytics home` |
| Thanh toán nhanh | `checkout`, `collect payment`, `receipt` |
| Form dài, lưu nháp | `edit form`, `create order`, `medical form` |

URL tìm screen:

```
https://mobbin.com/search/apps/ios?content_type=screens&q=<query>
```

Đổi `ios` → `web` nếu cần bản desktop; đổi `content_type=screens` → `flows` để xem flow dựng sẵn.

## 3. Đọc kết quả khi DOM trễ

Mobbin render client-side; navigate xong chưa có kết quả ngay.

- Sau `browser.navigate`, chờ **3–5 giây thực tế** (ví dụ chạy `Start-Sleep -Milliseconds 4000`) rồi mới đọc.
- Phần tử kết quả: `[data-sentry-component="ScreenCell"]`.
- Trong mỗi cell:
  - link màn hình: `a[href^="/screens/"]`
  - link app: `a[href^="/apps/"]`
  - tên app: dòng đầu `innerText`
  - ảnh: `img.src` (host `bytescale.mobbin.com`, URL có hạn)
- Nếu `ScreenCell` = 0 nhưng trang đã có "… screens": chờ thêm, đừng kết luận "không có dữ liệu".

## 4. Tải screenshot

```powershell
Invoke-WebRequest -Uri $url -OutFile "$dir\01-app-flow-screen.webp"
```

- Giữ nguyên ảnh gốc, **không crop** thanh "curated by Mobbin" — đó là attribution.
- Tải xong **mở lại ảnh** bằng tool đọc file để xác nhận đúng màn hình; không tin tên file.
- Đặt tên: `NN-<app>-<flow>-<screen>.webp` (NN = thứ tự trong flow).
- Ghi nguồn vào `screenshots/README.md`: file · app · screen URL · flow · ngày.

## 5. Chọn 3–5 màn cho một flow

Chọn theo tiêu chí:

1. Có **entry** (bắt đầu tác vụ).
2. Có **bước quyết định** (chọn, nhập, so sánh).
3. Có **xác nhận/kết quả**.
4. (Nếu có) trạng thái lỗi/rỗng/giới hạn.
5. (Nếu có) bước chỉnh sửa sau khi tạo.

Không chọn: splash, onboarding chung chung, màn settings không liên quan.

## 6. Giới hạn cần ghi vào báo cáo

- Mobbin iOS thiên consumer; app B2B nội bộ (quản lý phòng khám, CRM) thường **không có** → dùng app vận hành gần nhất (Shopify admin, Square, Toast, Slack) và ghi rõ là proxy.
- Ảnh có bản quyền của Mobbin/app gốc: chỉ dùng nội bộ để research, không xuất bản lại.
- URL ảnh hết hạn nhanh; luôn lưu file, không chỉ lưu link.
- Flow có thể lệch phiên bản app; ghi ngày truy cập.
