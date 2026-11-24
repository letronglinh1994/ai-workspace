# 03.2 Open Questions

> Nguồn duy nhất của câu hỏi mở. Không tự trả lời câu hỏi nghiệp vụ.
> **Mức chặn:** `Blocker` = không thể dựng wireframe đúng · `High` = dựng được nhưng phải sửa nhiều nếu sai · `Medium` = ảnh hưởng chi tiết · `Low` = ảnh hưởng nội dung/nhãn.
> Phân loại trạng thái: **Confirmed** (BA đã trả lời) · **Partially Defined** (BA mô tả một phần) · **Unspecified** (BA chưa mô tả) · **UX Recommendation** (đề xuất của UX, chưa phải yêu cầu).

---

## 1. Đã Confirmed — **không** hỏi lại

Những điểm dưới đây BA đã trả lời rõ; ghi lại để tránh hỏi trùng:

| Nội dung | BA khẳng định | Nguồn |
|---|---|---|
| Số lượng ứng dụng | 2 app độc lập, dùng chung backend | brief §2 |
| Ký số trên mobile | **Không** — USB Token/HSM thực hiện trên Desktop | brief §6.2, §8 |
| Offline | Chỉ xem dữ liệu đã tải; nhập liệu lưu nháp, tự đồng bộ | brief §9 |
| Phạm vi kho/kế toán/báo cáo chi tiết | **Không** đưa lên mobile | brief §6.1, §8 |
| Lịch khách tự đặt | Trạng thái "Chờ xác nhận" tới khi lễ tân duyệt | brief §7 |
| Patient App | Chỉ dữ liệu của chính khách; có ghi log xem/tải bệnh án | brief §7, §9 |
| Bệnh án đã ký | Không sửa (FR-12) | brief §6.2 |
| Thu tiền nhanh | Đồng bộ tức thời về trung tâm; biên nhận điện tử; không chiết khấu phức tạp | brief §6.2 |

---

## 2. Câu hỏi cần khách hàng / đội kỹ thuật xác nhận

| ID | Vấn đề cần làm rõ | Đã biết trong BA | Trạng thái | Ảnh hưởng | Mức chặn | Hỏi ai |
|---|---|---|---|---|---|---|
| **Q-01** | Ngưỡng bảo mật phiên Staff: **X phút** tự khoá, số lần đăng nhập sai, chính sách/độ phức tạp mật khẩu, quên mật khẩu xử lý qua đâu | "Tự khoá sau X phút không hoạt động (cấu hình được)" | Partially Defined | `M-S1`, `M-P1` | High | Khách hàng + QTHT |
| **Q-02** | Có màn **"thiết bị/phiên đang đăng nhập"** cho nhân viên tự xem/thu hồi không? Ai xem được nhật ký đăng nhập theo thiết bị? | "Ghi nhật ký đăng nhập theo thiết bị"; QTHT thu hồi phiên từ xa | Unspecified | `M-S1` | Low | Khách hàng |
| **Q-03** | API hiện có đáp ứng gì: **slot trống real-time**, trạng thái lịch, ghi nhận đồng bộ, danh mục thuốc/dịch vụ, ICD-10, tạo PDF? | Giả định "hệ thống Desktop cung cấp đủ API" (`brief` §10) | Unspecified | `M-S4`, `M-P3`, `M-S6`, `M-S8` | **Blocker** (kỹ thuật) | Đội kỹ thuật/tích hợp |
| **Q-04** | **Quy trình duyệt lịch**: ai duyệt, thời hạn duyệt, khách nhận thông báo gì khi bị từ chối/không ai duyệt; **bộ trạng thái chính thức** của lịch hẹn; lễ tân đặt hộ thì trạng thái là gì | "Chờ xác nhận tới khi lễ tân duyệt" | Partially Defined | `M-S4`, `M-P3`, `M-P4`, `M-S2` | **Blocker** | Khách hàng (vận hành lễ tân) |
| **Q-05** | **Phân quyền chi tiết trên mobile**: quản lý có xem doanh thu không; bác sỹ có thấy lịch/bệnh án của bác sỹ khác không; KTV thấy tab nào; CSKH thấy worklist của ai | "Phân quyền theo vai trò & chi nhánh, kế thừa trung tâm" | Unspecified | `M-S2`, `M-S3`, `M-S5`, `M-S6`, `M-S8`, `M-S7` | **Blocker** | Khách hàng + QTHT |
| **Q-06** | **Trường bắt buộc** của quy trình khám và danh mục ICD-10 dùng trên mobile; trường nào được phép bỏ trống khi lưu nháp | Form gồm bệnh sử, khám lâm sàng, chẩn đoán, hướng xử trí, lời dặn; chọn ICD-10 | Partially Defined | `M-S6`, `M-S8` | **Blocker** | Khách hàng (bác sỹ/trưởng khoa) |
| **Q-07** | **Điều kiện chuyển "Chờ ký"**; quan hệ giữa màn **Khám bệnh** (`M-S6`) và **Bệnh án** (`M-S8`) — nhập ở đâu, xem ở đâu; có triển khai **Remote Signing (OTP)** không | "Cảnh báo thiếu trường trước khi chờ ký"; "ký số cuối cùng trên Desktop" | Partially Defined | `M-S6`, `M-S8` | **Blocker** | Khách hàng + đơn vị CKS |
| **Q-08** | **KTV/điều dưỡng có được "ghi nhận buổi điều trị" trên mobile** không? BA §5 nói "xem và ghi nhận" nhưng bảng phạm vi nói thêm/sửa/xoá ở Desktop | Mâu thuẫn giữa `brief` §5 và §6.1 | Unspecified (mâu thuẫn) | `M-S6`, `M-S3` | **Blocker** | Khách hàng |
| **Q-09** | **Trường bắt buộc khi tạo khách hàng mới** trên mobile (tối thiểu để tạo được hồ sơ) | "Tạo mới khách hàng" — không nêu trường | Unspecified | `M-S3`, `M-S4` | High | Khách hàng |
| **Q-10** | Quy tắc **trùng SĐT/khách trùng**: cho tạo trùng, gộp, hay chặn? Hiển thị cảnh báo thế nào? | Không có | Unspecified | `M-S3`, `M-S4`, `M-P1` | High | Khách hàng |
| **Q-11** | **Khung thời gian cho phép khách đổi/huỷ lịch**; có cần lý do huỷ; huỷ muộn có tính no-show/phí không | "Đổi giờ/huỷ trong khung cho phép" | Unspecified | `M-P4`, `M-S4` | High | Khách hàng |
| **Q-12** | **Cơ chế xác thực thêm** khi liên kết tài khoản với hồ sơ theo SĐT; OTP có thời hạn/số lần thử; nhiều hồ sơ cùng một SĐT thì sao | "SĐT trùng hồ sơ → tự liên kết, có xác thực thêm" | Unspecified | `M-P1` | **Blocker** | Khách hàng + kỹ thuật |
| **Q-13** | **Trường bệnh án/ghi chú nào được hiển thị cho bệnh nhân**; ai cấu hình; bản tóm tắt tải về gồm gì, có watermark/hạn dùng; "yêu cầu hợp lệ" theo FR-34 nghĩa là gì | "Ẩn ghi chú nội bộ theo cấu hình phân quyền dữ liệu y tế"; "cấp bản sao/tóm tắt khi có yêu cầu hợp lệ" | Unspecified | `M-P5`, `M-P9`, `M-P6` | **Blocker** | Khách hàng + pháp lý |
| **Q-14** | **Thu tiền nhanh**: thuộc **MVP hay Giai đoạn 2**; hình thức nào; biên nhận điện tử gửi/how; xử lý khi đồng bộ thất bại giữa giao dịch; có cổng thanh toán nào | Bảng phạm vi ghi "Một phần"; lộ trình ghi "Giai đoạn 2" | Partially Defined (mâu thuẫn) | `M-S7`, `M-P8` | High | Khách hàng + kế toán |
| **Q-15** | **Voice-to-text** và **ảnh cận lâm sàng**: bắt buộc hay tuỳ chọn; giới hạn số ảnh/dung lượng; lưu ở đâu; có xoá được sau khi đồng bộ; ngôn ngữ/tiếng Việt có hỗ trợ | "voice-to-text cho ghi chú"; "chụp ảnh cận lâm sàng và đính kèm hồ sơ" | Unspecified | `M-S6` | Medium | Khách hàng + kỹ thuật |
| **Q-16** | **Kênh gửi xác nhận/nhắc**: Patient App, SMS, Zalo OA — kênh nào có sẵn; mẫu nội dung do ai soạn; chi phí SMS | "Gửi xác nhận qua Patient App hoặc SMS" | Unspecified | `M-S4`, `M-S5`, `M-P10`, `M-P1` | Medium | Khách hàng |
| **Q-17** | **Danh mục trạng thái/kết quả chăm sóc CSKH**; điều kiện được đánh dấu "đã chăm sóc"; trường hợp không liên hệ được xử lý thế nào; worklist sinh tự động hay nhập tay | Worklist 5 loại việc; đánh dấu "đã chăm sóc"; ghi kết quả cuộc gọi | Unspecified | `M-S5` | High | Khách hàng (CSKH) |
| **Q-18** | **Khiếu nại/đánh giá**: ai được đóng khiếu nại trên mobile; có bắt buộc ảnh đính kèm; thang đánh giá dịch vụ; khách có thấy trạng thái nội bộ không | "Xử lý khiếu nại" (Có); "Gửi khiếu nại/đánh giá dịch vụ" (Có) | Unspecified | `M-S5`, `M-P10` | Medium | Khách hàng |
| **Q-19** | **Đa chi nhánh**: một nhân viên có thể thuộc nhiều chi nhánh? Có chuyển chi nhánh trong app? Khách có chọn chi nhánh khi đặt lịch (BA có) nhưng hiển thị chi nhánh nào mặc định | "Phân quyền theo vai trò & chi nhánh"; "Chọn chi nhánh → chuyên khoa/dịch vụ" | Unspecified | `M-S1`, `M-S4`, `M-P3`, `M-S2` | High | Khách hàng |
| **Q-20** | **Người nhà/người đại diện**: có được đặt lịch, xem kết quả, thanh toán hộ không? Một tài khoản quản lý nhiều hồ sơ? | Không có trong BA | Unspecified | `M-P1`, `M-P2`, `M-P4`, `M-P9` | Medium | Khách hàng |
| **Q-21** | **Nội dung Dashboard theo từng vai trò**; định nghĩa "khách mới", "doanh thu tạm tính", "việc cần làm nhanh"; thẻ nào bắt buộc | "4–6 thẻ + 1–2 biểu đồ" với danh sách nội dung gợi ý | Partially Defined | `M-S2` | High | Khách hàng |
| **Q-22** | **Cảnh báo kho trên mobile**: chỉ push hay có màn danh sách cảnh báo; ngưỡng nào thì cảnh báo; ai nhận | "Chỉ push notification cho dược sỹ phụ trách" | Partially Defined | `M-S2` | Low | Khách hàng |
| **Q-23** | **KPI/ngưỡng đo thành công** và ngưỡng hiệu năng từng màn (BA chỉ nêu 2–3 giây cho danh sách) | "Danh sách tải dưới 2–3 giây" | Unspecified | Tất cả | Low | Khách hàng |
| **Q-24** | **Người phê duyệt cuối**, thương hiệu (màu/font/logo), tên app trên store, bundle id, có cần tiếng Anh | Không có trong BA | Unspecified | Toàn bộ UI | Medium (chặn UI, không chặn IA) | Khách hàng + marketing |

---

## 3. Phương án an toàn nếu chưa có câu trả lời (dùng khi buộc phải dựng)

| Câu hỏi | Phương án an toàn | Rủi ro còn lại |
|---|---|---|
| `Q-04` | Thiết kế **đủ** trạng thái: Chờ xác nhận · Đã xác nhận · Đã huỷ; không thêm trạng thái khác | Nếu có trạng thái khác (đã đến, vắng mặt, dời lịch) thì phải bổ sung sau |
| `Q-05` | Dựng theo **quyền tối thiểu**: ẩn mọi thứ chưa chắc có quyền | Người dùng có quyền rộng sẽ thiếu chức năng cho tới khi cấu hình |
| `Q-06` | Chỉ đánh dấu trường BA nêu là bắt buộc; còn lại tuỳ chọn | Có thể thiếu trường bắt buộc theo quy định chuyên môn |
| `Q-07` | `M-S6` = nơi nhập; `M-S8` = nơi tra cứu + tải PDF; không có nút Ký | Nếu BA muốn nhập ngay trong màn bệnh án thì phải gộp |
| `Q-08` | KTV chỉ **xem** buổi điều trị, không có màn ghi nhận | Có thể thiếu nghiệp vụ KTV cần |
| `Q-12` | Thiết kế nhánh "chưa liên kết được hồ sơ" + liên hệ phòng khám; **không** tự chọn cơ chế xác thực | Luồng đăng ký có thể phải làm lại |
| `Q-13` | Chỉ hiển thị trường thuộc nhóm "kết luận/chẩn đoán tóm tắt + ngày + bác sỹ"; không hiển thị bất kỳ ghi chú nào | Có thể ẩn quá nhiều so với mong đợi của khách |
| `Q-14` | **Không** dựng màn thu tiền trong MVP (đúng lộ trình BA §11) | Nếu khách muốn thu nhanh ở MVP thì phải bổ sung phạm vi |

---

## 4. UX Recommendation — đề xuất của UX, **chưa** phải yêu cầu

| ID | Đề xuất | Lý do | Cần duyệt bởi |
|---|---|---|---|
| UR-01 | Che nội dung y tế khi app vào background + push không chứa chẩn đoán | Dữ liệu y tế nhạy cảm; `BR-06` | Khách hàng + pháp lý |
| UR-02 | Vùng chạm ≥ 44×44, CTA chính trong vùng ngón cái, kiểm tra trên màn 5.0" | BA yêu cầu "thao tác một tay" | Không cần — chuẩn nội bộ |
| UR-03 | Banner offline toàn cục + nhãn "cập nhật lúc …" ở mọi màn có dữ liệu cache | `BR-04` | Không cần |
| UR-04 | Tab bar 8 nhóm ở hồ sơ khách hàng phải **cuộn ngang**, không cố định | Tránh tab < 44px | Không cần |
| UR-05 | Trạng thái bệnh án hiển thị bằng **nhãn chữ + màu**, không chỉ màu | Accessibility, `C-09` | Không cần |
| UR-06 | Màn "Gửi chờ ký" phải nói rõ "chưa có hiệu lực cho tới khi ký trên Desktop" | Tránh hiểu nhầm pháp lý, `BR-16` | Khách hàng |
| UR-07 | Đặt tái khám 1 chạm (Giai đoạn 2) nên ưu tiên hơn chat trong app | Tần suất cao hơn, chi phí thấp hơn | Khách hàng |

---

## 5. Thứ tự cần trả lời (đề xuất cho buổi làm việc với khách)

**Nhóm 1 — chặn IA & wireframe (trả lời trước):** `Q-03`, `Q-04`, `Q-05`, `Q-06`, `Q-07`, `Q-08`, `Q-12`, `Q-13`.
**Nhóm 2 — chặn chi tiết màn hình:** `Q-09`, `Q-10`, `Q-11`, `Q-14`, `Q-17`, `Q-19`, `Q-21`.
**Nhóm 3 — chặn nội dung/nhãn:** `Q-01`, `Q-15`, `Q-16`, `Q-18`, `Q-20`, `Q-22`, `Q-24`.
**Nhóm 4 — đo lường, có thể sau:** `Q-02`, `Q-23`.

> Tổng: **24 câu hỏi** — 8 Blocker · 8 High · 5 Medium · 3 Low.
