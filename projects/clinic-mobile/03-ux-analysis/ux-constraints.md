# 03.1 UX Constraints

> Ràng buộc thiết kế **suy ra** từ BA + bối cảnh mobile. Không phải yêu cầu nghiệp vụ mới.
> `Mức`: **Bắt buộc** = vi phạm là sai BA · **Nên** = khuyến nghị UX mạnh · **Đề xuất** = tùy chọn, cần duyệt.
> Mỗi ràng buộc ghi rõ nguồn (`brief §…` hoặc `BR-xx`). Ràng buộc không có nguồn BA đều đánh `[UX]`.

---

## A. Cấu trúc & điều hướng

| ID | Ràng buộc | Nguồn | Hệ quả thiết kế | Mức |
|---|---|---|---|---|
| **C-01** | Không bê nguyên cây menu phân hệ của Desktop lên mobile. Mobile là kênh tác nghiệp, không phải bản thu nhỏ của phần mềm Desktop | brief §4 (tiêu chí độ phức tạp), §6.2 | Điều hướng nông (tối đa 2 tầng trước khi tới bản ghi); mỗi vai trò có điểm vào riêng theo công việc, không theo tên phân hệ | Bắt buộc |
| **C-02** | Dashboard không dùng bảng nhiều cột: **4–6 thẻ số liệu + 1–2 biểu đồ đơn giản**, pull-to-refresh, bấm thẻ → danh sách chi tiết | brief §6.2 | Thẻ phải đọc được trong 1 giây; mỗi thẻ có nhãn thời điểm; drill-down là danh sách đã lọc, không phải màn chi tiết mới | Bắt buộc |
| **C-03** | Hồ sơ khách hàng: 8 nhóm thông tin gộp thành **tab bar cuộn ngang trong 1 màn hình**, không tách thành 8 màn | brief §6.2 | Tab bar cuộn được (không 8 tab cố định); tab đang xem phải nhận biết rõ; nội dung mỗi tab ưu tiên thông tin quyết định | Bắt buộc |
| **C-04** | Ưu tiên **action nhanh ngay trên dòng danh sách**: gọi, nhắn, đánh dấu hoàn thành — hạn chế màn hình nhiều lớp | brief §9 "UI/UX" | Mỗi dòng danh sách là một đơn vị tác nghiệp, không chỉ là link; action không được làm dòng quá cao | Bắt buộc |

---

## B. Tương tác & nhập liệu

| ID | Ràng buộc | Nguồn | Hệ quả thiết kế | Mức |
|---|---|---|---|---|
| **C-05** | Tối ưu **thao tác một tay**, vùng chạm đủ lớn, chữ phù hợp màn nhỏ; hỗ trợ cả điện thoại và tablet | brief §9 "UI/UX", §9 "Nền tảng" | CTA chính trong vùng ngón cái; vùng chạm ≥ 44×44; bảng trên tablet không kéo giãn vô hạn, cần bố cục riêng | Bắt buộc |
| **C-06** | Đặt lịch: chọn khung giờ dạng **lưới tối ưu chạm**; cảnh báo khung kín/trùng bác sỹ; không kéo-thả như Desktop | brief §6.2 | Ô giờ là nút chạm lớn với 3 trạng thái (trống/kín/trùng); lưới phải có nhãn ngày rõ; không dùng grid quá 4 cột trên điện thoại nhỏ | Bắt buộc |
| **C-07** | Form khám: **tối giản, ưu tiên trường bắt buộc** (bệnh sử, khám lâm sàng, chẩn đoán, hướng xử trí, lời dặn); phần phức tạp hoàn thiện ở Desktop | brief §6.2, §6.1 | Chia section + thu gọn phần phụ; không dựng 1 trang form dài liên tục; đánh dấu trường bắt buộc ngay từ đầu (`BR-17`) | Bắt buộc |
| **C-08** | Voice-to-text và đính kèm ảnh cận lâm sàng là **bổ trợ**, phải có đường dự phòng | brief §6.2 | Luôn có cách gõ tay và chọn ảnh từ thư viện; không đặt voice-to-text làm bước bắt buộc; nêu rõ khi micro bị từ chối quyền | Bắt buộc |

---

## C. Trạng thái & phản hồi

| ID | Ràng buộc | Nguồn | Hệ quả thiết kế | Mức |
|---|---|---|---|---|
| **C-09** | Trạng thái bệnh án **Nháp · Chờ ký · Đã ký** phải nhìn thấy ngay ở màn danh sách và màn chi tiết | `BR-15`, `BR-16`, brief §6.2 | Trạng thái là thành phần cố định (không nằm trong menu "…"); khác biệt bằng cả nhãn chữ, không chỉ màu | Bắt buộc |
| **C-10** | Offline: chỉ xem dữ liệu đã tải; phải có **nhãn thời điểm dữ liệu** và **chặn mọi action ghi** kèm lý do | `BR-04`, brief §9 | Banner offline toàn cục + nhãn "cập nhật lúc …" tại từng màn; action ghi chuyển sang trạng thái chờ có mạng (không ẩn hoàn toàn để người dùng hiểu app vẫn hoạt động) | Bắt buộc |
| **C-11** | Nháp phải phân biệt 4 trạng thái: đang nhập · đã lưu nháp (chưa đồng bộ) · đang đồng bộ · đã đồng bộ (+ lỗi) | `BR-05` | Chỉ báo nháp đặt gần tiêu đề form; không dùng toast tự biến mất cho trạng thái "chưa đồng bộ" | Bắt buộc |
| **C-19** | Mọi danh sách phải phân biệt **4 lý do rỗng**: chưa có dữ liệu · không có quyền · mất mạng · lỗi hệ thống | `BR-02`, `BR-04`, `[UX]` | 4 empty state khác nhau về nội dung và hành động; không dùng chung "Không có dữ liệu" | Nên |
| **C-18** | Danh sách khách hàng/lịch hẹn tải **dưới 2–3 giây**; mạng chậm phải có phản hồi | brief §9 "Hiệu năng" | Skeleton cho lần tải đầu; giữ dữ liệu cũ khi refresh; có retry khi lỗi; không chặn toàn màn hình bằng spinner | Bắt buộc |

---

## D. Phân quyền & bảo mật hiển thị

| ID | Ràng buộc | Nguồn | Hệ quả thiết kế | Mức |
|---|---|---|---|---|
| **C-12** | Thành phần không có quyền: **ẩn** là mặc định; nếu buộc phải hiển thị thì disable kèm lý do rõ | `BR-02`, `BR-21`, `[UX]` | Không có nút chết không giải thích; không "giả lập" dữ liệu cho đủ layout | Bắt buộc |
| **C-14** | Không có hành động "Ký số" trên mobile; CTA cao nhất của bệnh án là **"Gửi chờ ký"** | `BR-16`, `BR-10`, brief §6.2 | Không dùng từ "Ký" cho hành động gửi; màn xác nhận phải nói rõ hiệu lực pháp lý chỉ có sau khi ký trên Desktop | Bắt buộc |
| **C-20** | Hạn chế lộ dữ liệu y tế ngoài app: nội dung push trên lock screen, ảnh chụp app switcher, chia sẻ file PDF | `BR-06`, `BR-11`, `BR-12`, `[UX]` | Push không chứa chẩn đoán/kết quả; che nội dung khi app vào background (tuỳ hệ điều hành); cân nhắc watermark cho bản tải bệnh án | Đề xuất — cần duyệt vì ảnh hưởng trải nghiệm |

---

## E. Nội dung & ngôn ngữ

| ID | Ràng buộc | Nguồn | Hệ quả thiết kế | Mức |
|---|---|---|---|---|
| **C-13** | Patient App: **không** dùng thuật ngữ nội bộ, không hiển thị ghi chú nội bộ, không lộ trạng thái xử lý nội bộ | `BR-27`, `BR-12`, brief §7 | Nhãn trạng thái phía khách phải là câu khách hiểu ("Đang chờ phòng khám xác nhận"), không phải mã trạng thái; không có trường "ghi chú" của nhân viên | Bắt buộc |
| **C-16** | Thuật ngữ phải **trùng bản Desktop** để nhân viên không phải học lại quy trình | brief §9 "UI/UX" | Dùng đúng tên nghiệp vụ: "Tiếp đón", "Bệnh án", "Chờ ký", "Tiền sử", "Công nợ"; không sáng tạo từ mới cho cùng khái niệm | Bắt buộc |
| **C-17** | Tìm khách: **SĐT là kênh chính** (khách đọc số qua điện thoại), kèm họ tên và mã KH | `[UX]` từ brief §6.1, §6.2 | 1 ô tìm duy nhất nhận diện định dạng SĐT; kết quả hiển thị tên + SĐT + mã KH + phân loại; không bắt chọn tiêu chí tìm trước | Nên |

---

## F. Thông báo & hành vi hệ thống

| ID | Ràng buộc | Nguồn | Hệ quả thiết kế | Mức |
|---|---|---|---|---|
| **C-15** | Push phải đủ ngữ cảnh để quyết định mà không mở app, và mở đúng màn liên quan khi chạm | brief §9 "Push", §6.2 | Notification nêu: loại việc + đối tượng + mốc thời gian; deep link tới đúng bản ghi; không mở Dashboard trung tính | Bắt buộc |

---

## G. Mười điều **không được** làm khi thiết kế

1. Không dựng màn hình cho chức năng BA đánh **Không** (kho, kế toán, báo cáo chi tiết, quản trị, ký số USB, audit log, đồng bộ HĐĐT).
2. Không đưa bất kỳ màn hình Staff nào sang Patient App (kể cả bản "rút gọn").
3. Không cho Patient App hiển thị ghi chú nội bộ hoặc dữ liệu của người khác.
4. Không hiển thị nút "Ký số" trên mobile.
5. Không cho phép thao tác ghi khi offline.
6. Không dùng "Chờ xác nhận" và "Đã xác nhận" như cùng một trạng thái.
7. Không đặt nút thu tiền trong màn xem lịch sử thanh toán.
8. Không tái dựng bảng nhiều cột hoặc xuất Excel trên mobile.
9. Không tự thêm bước nghiệp vụ (duyệt, phê duyệt, xác thực) chưa có trong BA.
10. Không thiết kế dashboard hiển thị doanh thu cho mọi vai trò.

---

## H. Điều kiện tiên quyết trước khi dựng wireframe

| # | Điều kiện | Câu hỏi |
|---|---|---|
| 1 | Chốt tập trường bắt buộc của quy trình khám | `Q-06` |
| 2 | Chốt ranh giới `M-S6` ↔ `M-S8` và điều kiện "Chờ ký" | `Q-07` |
| 3 | Chốt bộ trạng thái lịch hẹn + luồng duyệt của lễ tân | `Q-04` |
| 4 | Chốt quyền cụ thể của KTV/quản lý (để biết tab nào hiển thị) | `Q-05`, `Q-08` |
| 5 | Chốt cơ chế xác thực khi liên kết hồ sơ bệnh nhân | `Q-12` |
| 6 | Chốt danh sách trường bệnh án được hiển thị cho bệnh nhân | `Q-13` |

> Nếu chưa có câu trả lời: dựng theo **quyền tối thiểu** và trạng thái an toàn đã ghi trong `open-questions.md`, không tự chọn phương án nghiệp vụ.
