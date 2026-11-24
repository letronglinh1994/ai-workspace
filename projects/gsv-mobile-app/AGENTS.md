# GSV Mobile App — Context

> File này là context **riêng** của dự án. Mở OpenCode tại thư mục này để nó được nạp cùng luật chung của workspace.

## 0. Design System

```
design_system: my-design-system
```

- DS mặc định của workspace (`design-systems/my-design-system/`); đổi id nếu dự án có DS riêng (phải có trong `design-systems/registry.md`, `status: active`).
- DS riêng của dự án (nếu phát sinh) đặt tại `design-systems/projects/gsv-mobile-app/`, **không** tạo `projects/gsv-mobile-app/design-system/`.

## 1. Mục tiêu

- **Vấn đề cần giải:** nhân viên phòng khám (bác sỹ, lễ tân, CSKH) bị gắn với máy tính cố định; khách hàng phải gọi điện/đến trực tiếp để đặt lịch và tra cứu hồ sơ.
- **Kết quả mong đợi:** 2 ứng dụng mobile (App Nội bộ + App Khách hàng) chạy trên **cùng backend** với bản Desktop, thay thế một phần thao tác khi nhân viên không ở vị trí cố định và cho khách tự phục vụ dữ liệu của chính mình.
- **Đo thành công bằng:** tỉ lệ thao tác nghiệp vụ được thực hiện trên mobile; thời gian tải màn hình danh sách; giảm cuộc gọi đặt lịch qua hotline; không lệch dữ liệu giữa mobile và Desktop.

## 2. Phạm vi

**Trong phạm vi:**

- **App Nội bộ (Staff App)** — nhân viên phòng khám: Đăng nhập, Dashboard, Hồ sơ khách hàng, Quản lý tiếp đón, CSKH, Phòng khám (bác sỹ khám & kê đơn), Thanh toán rút gọn (thu tiền nhanh), tra cứu/lập nhanh Bệnh án điện tử (không ký số).
- **App Khách hàng (Patient App)** — bệnh nhân: đăng ký/đăng nhập, hồ sơ cá nhân, đặt/đổi/huỷ lịch hẹn, xem lịch sử khám & đơn thuốc, tiến trình liệu trình & thanh toán, tải tóm tắt bệnh án, thông báo & khiếu nại.

**Ngoài phạm vi (không làm trên mobile):**

- Toàn bộ phân hệ **Kho thuốc** (trừ push cảnh báo hết hàng/hết hạn cho dược sỹ).
- Toàn bộ phân hệ **Kế toán** chi tiết (thu/chi, chứng từ) và **Đồng bộ Hoá đơn điện tử**.
- Phần lớn **Báo cáo thống kê** (chỉ giữ Dashboard tổng quan + hoa hồng cá nhân).
- **Quản trị hệ thống**: tài khoản người dùng, phân quyền/nhóm quyền, danh mục, mẫu bệnh án, ICD-10.
- **Ký số bệnh án bằng USB Token/HSM** (bất khả thi trên thiết bị di động) và audit log bệnh án.

## 3. Đối tượng & nền tảng

- **Người dùng chính:**
  - Staff App: bác sỹ, lễ tân, KTV/điều dưỡng, nhân viên CSKH, quản lý (theo phân quyền).
  - Patient App: khách hàng/bệnh nhân của phòng khám.
- **Nền tảng:** iOS + Android (bản phổ biến 2–3 năm gần nhất), responsive cho điện thoại và máy tính bảng.
- **Ngôn ngữ:** Tiếng Việt; thuật ngữ nghiệp vụ đồng bộ với bản Desktop.

## 4. Ràng buộc

- **Kỹ thuật:** dùng chung API/CSDL trung tâm với bản Desktop; dữ liệu đồng bộ real-time hai chiều; **không** tạo nghiệp vụ/luồng dữ liệu riêng cho mobile; **không** đổi cấu trúc dữ liệu và quy tắc nghiệp vụ hiện có.
- **Bảo mật:** phân quyền kế thừa hệ thống trung tâm (không tạo cơ chế riêng); mã hoá dữ liệu cục bộ (đặc biệt dữ liệu y tế); tự khoá phiên; thu hồi phiên từ xa; Patient App chỉ truy cập dữ liệu của chính mình, ghi log mọi lượt xem/tải bệnh án.
- **Nghiệp vụ:** chức năng ảnh hưởng tài chính – tồn kho – chữ ký số giữ nguyên nơi thực hiện là Desktop.
- **Thời gian:** chưa có deadline trong tài liệu BA.
- **Thương hiệu:** chưa có guideline trong tài liệu; cần bổ sung (màu, font, logo, tone).

## 5. Nguồn tham khảo

- **BA (nguồn chính):** `%USERPROFILE%\Downloads\BA_Mobile_PhanMemPhongKham.docx` — *Tài liệu phân tích nghiệp vụ (BA) – Phạm vi chức năng ứng dụng Mobile*, Công ty CP Công nghệ GSV, 08–09/2026.
- **Tài liệu gốc được BA rà soát:**
  1. URD – Phần mềm Phòng khám (`Phan_mem_PK_URD`).
  2. URD/SRD – Bệnh án điện tử (`URDSRD_BAĐT_GSV`).
  3. URD/SRD – Đồng bộ Hoá đơn điện tử (`URD-SRD_HDDT_GSV`).
- **Figma:** chưa có.
- **Sản phẩm tương tự:** chưa có.

## 6. Ghi chú cho agent

- **Ưu tiên:** bám đúng quyết định phạm vi trong `brief.md` (Có / Một phần / Không). Không tự đưa chức năng "Không" vào thiết kế mobile.
- **Không suy diễn nghiệp vụ** chưa có trong tài liệu BA (đặc biệt: giá, gói dịch vụ, quy trình duyệt lịch, chính sách huỷ lịch). Thiếu dữ liệu → hỏi hoặc đánh dấu `[cần xác nhận]`.
- **Thiết kế theo bối cảnh di động:** thao tác một tay, vùng chạm đủ lớn, ưu tiên action ngay trên danh sách (gọi/nhắn/đánh dấu xong), hạn chế màn hình nhiều lớp.
- **Người phê duyệt cuối:** chưa xác định trong tài liệu.
