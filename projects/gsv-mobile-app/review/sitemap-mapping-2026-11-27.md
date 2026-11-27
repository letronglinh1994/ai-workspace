# Audit mapping sitemap ⟷ tài liệu — Bác sĩ (lần 2, sau khi sửa)

- Ngày: 27/11/2026 · Người chấm: `pm-orchestrator` · Verdict: **PASS** (0 error · 2 warn là deviation đã khai)
- Phạm vi: `Section/Diagram · Sitemap Bác sĩ` (`10230:49224`) + DSL `ui/diagrams/sitemap-bac-si.txt`
- Công cụ: `.opencode/skills/ux-design/sitemap-figmadesign/scripts/audit_mapping.py` (mới, đã thành **bước 6 bắt buộc** của skill)
- Nguồn đối chiếu: `ux/sitemap-by-role.md` §1 (21 mã) + bảng `Link chéo` (3 dòng role Bác sĩ)
- Canvas dựng 1:1 từ DSL (builder trả `23 Screen · 25 connector · 6 chip · orphan 0 · warn 0`) ⇒ audit DSL ⟷ doc = audit canvas ⟷ doc.

## Kết quả chạy

```
doc: ux/sitemap-by-role.md §1 Bác sĩ · 21 mã · link chéo 3
tree: 22 node · 22 cạnh liền · 3 nét đứt

WARN  LINK-PARENT  S-34→S-21e  sơ đồ đích → màn cha `S-21` (khai `from-parent`) — deviation có lý do
WARN  LINK-PARENT  S-21e→S-32  sơ đồ nguồn → màn cha `S-21` (khai `from-parent`) — deviation có lý do

PASS — 0 error; 2/2 warn là deviation đã khai (`from-parent`)
exit 0
```

## Lỗi của lần 1 (đã xử lý)

| # | Lỗi lần 1 | Xử lý | Trạng thái |
|---|---|---|---|
| F1 | `S-32` tài liệu **cấp 4 · cha `S-31`**, sơ đồ **cấp 3 · cha `S-34`** | đưa `S-32` về **cột 4, cùng hàng `S-31`**, nối **nét liền `S-31 → S-32`**; bỏ cạnh `S-34 → S-32` | ✅ |
| F2 | `S-31 → S-32` vẽ nét đứt trong khi tài liệu là cha–con | thành nét liền (gộp với F1); xoá dòng trùng `S-31 → S-32` khỏi bảng `Link chéo` | ✅ |
| F3 | 3 tab con **mất nhãn**: `Lịch khám` · `DS chờ khám` · `Đơn thuốc` | node cấp 2 giờ in **nhãn tab** (`S-23 · Lịch khám`, `S-30 · DS chờ khám`, `S-34 · Đơn thuốc`); tên màn đầy đủ ở ghi chú + tài liệu | ✅ |
| F4 | `S-14 Ca khám hôm nay` nằm dưới tab `Lịch khám` — sai nghiệp vụ (tab là **lịch hẹn**) | `S-14` ra khỏi Bác sĩ; tab `Lịch khám` dùng **`S-23 Lịch hẹn (theo ngày)`** chỉ đọc, lọc bác sĩ + ngày, chạm 1 lịch hẹn → `S-31`. `S-30` giữ nguyên = **list task theo ngày** | ✅ |
| F5 | 2 hyperlink cắm màn cha `S-21` thay vì tab `S-21e` | chấp nhận deviation, **khai `from-parent` trong DSL** để audit phân biệt với lỗi vẽ | ✅ (có khai) |

## Số liệu chốt

| Hạng mục | Giá trị |
|---|---|
| Screen | **23** (Main 4 · List 4 · Detail 6 · Section 8 · Login 1) |
| Connector | **25** = 22 nét liền + 3 nét đứt (`S-23→S-31`, `S-34→S-21`, `S-21→S-32`) |
| Chip | 6 (3 filter `S-30` + 3 section `S-10`) |
| Cột | 5 (`Login` · `Cấp 1 · Main` · `Cấp 2 · List` · `Cấp 3 · Detail` · `Cấp 4 · Tab / Detail`) |
| Magnet nét đứt | `S-23→S-31` RIGHT>TOP · `S-34→S-21` BOTTOM>BOTTOM · `S-21→S-32` RIGHT>TOP |
| orphan / warn / tên mặc định / text thiếu style / fill thô | 0 / 0 / 0 / 0 / 0 |

## Phát hiện mới (cần user chốt — KHÔNG chặn canvas)

| # | Sev | Hiện tượng | Vì sao | Đề xuất |
|---|---|---|---|---|
| F6 | warn | `ux/count-sitemap.py` báo **M3b = 36/37** (chốt 37/37): `S-14` giờ **chỉ còn Admin** ⇒ phá bất biến "37/37 mã dùng chung" | F4 đưa `S-14` ra khỏi Bác sĩ | **Đề xuất**: `S-14 "Ca khám hôm nay"` trùng chức năng `S-30` (cùng là danh sách ca theo ngày, khác filter) → **bỏ `S-14` toàn hệ thống** như D1 đã bỏ `S-11`/`S-12`; Admin dùng `S-30` + `S-23`. Khi đó **42 mã / 34 màn**, M3b = **36/36**. Cần user duyệt vì đổi số chốt |
| F7 | warn | Admin vẫn có `S-14` dưới tab `Lịch khám` — cùng lỗi nghiệp vụ như F4 (tab lịch hẹn chứa danh sách ca) | chưa sửa vì ngoài phạm vi Bác sĩ + `XĐ-01` (Admin có/không tab `Khám bệnh`) đang mở | sửa cùng lúc với F6 |
| F8 | info | Link chéo `S-23 → S-31` ghi role `Bác sĩ · Admin` nhưng bảng Admin không có đường này (`S-23` của Admin nằm ở `Vận hành › Lịch hẹn`) | suy ra từ F6/F7 | khi chốt F6 thì sửa role = **Bác sĩ**, hoặc thêm dòng riêng cho Admin |

## Gate

Canvas: **PASS** — 0 error, deviation có khai, số liệu khớp plan, ảnh soi 2 vùng (Khám bệnh + S-21/8 tab) không có line cắt hộp, 0 arrowhead chồng.
Tài liệu: **PASS phần Bác sĩ** (3 file đã cập nhật, 21 mã / 13 màn thật không đổi). Còn F6/F7/F8 là **quyết định số liệu toàn hệ thống** → chờ user.

---

# Audit mapping — Admin chi nhánh (lần 3, sau QĐ #5 · QĐ #6)

- Ngày: 27/11/2026 · Người thực hiện: `ux-architect` · Verdict **tài liệu: PASS** · **Canvas: CHƯA CẬP NHẬT** (thuộc `ui-designer`)
- Phạm vi sửa: `ux/sitemap-by-role.md` → `ux/sitemap-metrics.md` → `ux/count-sitemap.py` → `ux/data-model/*` → `ux/IA-Architecture.md`. **Không** sửa `ui/` (canvas + `ui/screens/sitemap-doc.md`).
- Nguồn chốt: **QĐ #5** (`brief.md:57` *Quản lý = "Dashboard rút gọn, hoa hồng cá nhân"*; `brief.md:85` quản trị/phân quyền/danh mục = **Không**; `roles-permissions.md:44` *xem tất cả, không thao tác chuyên môn*) + **QĐ #6** (thêm `S-64`).

## 1. Diff Admin — 37 mã → 28 mã

| Loại | Mã | Lý do |
|---|---|---|
| **Ra (10)** | `S-14` `S-30` `S-31` `S-32` `S-33` `S-34` | bỏ tab `Khám bệnh` (5 tab con của role) |
| | `S-22` `S-24` `S-51` `S-52` | bỏ 4 màn **ghi** — Admin chỉ đọc |
| **Vào (1)** | `S-64` Hoa hồng cá nhân | QĐ #6 · cấp 3 · cha `S-60` · `R` · **Giai đoạn 2** |
| **Ở lại (27)** | `S-10` `S-20` `S-21` `S-21a…h` `S-23` `S-25` `S-50` `S-15` `S-40` `S-41` `S-42` `S-43` `S-44` `S-45` `S-46` `S-60` `S-61` `S-62` `S-63` `S-13` | giữ nguyên, **toàn bộ `R`**; `Vận hành` (4 tab con) · `CSKH` (5 tab con) · `S-13` ngoài tab |

Số Admin: **4 tab** (bản 3: 5) · **28 mã** (37) · **20 màn thật** (29) · cấp 2/3/4 = **12/8/8** (15/12/10) · tab con **9** (12) · 8 tab trong màn · 0 filter · 3 link chéo (`S-44` `S-45` `S-46` → `S-21`).

## 2. Đóng finding

| # | Nội dung | Trạng thái |
|---|---|---|
| **XĐ-01** | Admin có/không tab `Khám bệnh` (mâu thuẫn §4.3 bản 3 vs §6) | **ĐÓNG** — QĐ #5: **không**. Admin chỉ đọc |
| **F6** | `S-14` tụt còn 1 role ⇒ M3b 36/37, phá bất biến 37/37 | **ĐÓNG** — `S-14` **bỏ toàn hệ thống** (Admin là role cuối). Đề xuất ở lần 2 giữ đúng, chỉ khác cách tính lại: M3b thành **31/37** (không phải 36/36) vì thêm `S-64` và vì 5 mã khám còn 1 role — xem §3 |
| **F7** | `S-14` dưới tab `Lịch khám` của Admin | **ĐÓNG** — `S-14` ra khỏi hệ thống; Admin không còn tab `Khám bệnh` |
| **F8** | Link chéo `S-23 → S-31` ghi role `Bác sĩ · Admin` | **ĐÓNG** — role = **Bác sĩ**; Admin không có `S-31` |

## 3. Hệ quả số liệu (phải nhìn thấy, không phải lỗi đếm)

| Chỉ số | Bản 3 | Bản 4 | Vì sao |
|---|---|---|---|
| Dòng role | 138 | **129** | Admin 37 → 28 (ra 10, vào 1) |
| Dòng phân quyền | 144 | **135** | 6 auth + 129 |
| Màn thật cộng theo role | 98 | **89** | 13+21+14+7+14+20 |
| M1 module dùng chung | 6/7 | **5/7** | `Khám bệnh` còn **1 role** (Bác sĩ) |
| M3b mã dùng chung | 37/37 (công bố) — F6 đo lại **36/37** | **31/37** | 5 mã khám còn 1 role; `S-24` còn 1 role (Hotline); `S-14` bỏ; `S-64` thêm |
| Union Staff App | 43 mã / 35 frame | **43 / 35** | −`S-14` +`S-64` |

Mã chỉ 1 role (6): `S-24` (Hotline) · `S-30` `S-31` `S-32` `S-33` (Bác sĩ) · `S-64` (Admin).

## 4. Ảnh hưởng canvas (bàn giao `ui-designer`)

- **Section Admin phải dựng mới**, không sửa lại section Bác sĩ. Cấu trúc: 4 nhánh cấp 1 (`Trang chủ` · `Vận hành` · `CSKH` · `Tài khoản`) + 1 node ngoài tab `S-13`.
- **Vẫn phải 5 cột** (`Login` · cấp 1 · cấp 2 · cấp 3 · cấp 4): Admin còn **cấp 4 thật** = `S-21a…S-21h` (8 tab trong màn) ⇒ bỏ cột 4 là sai. `S-32`/`S-52` (cấp 4 của Bác sĩ/Hotline) **không còn** ở Admin.
- Dự kiến: **29 node màn** (28 mã + `Login`) · **28 nét liền** · **3 nét đứt** (`S-44` `S-45` `S-46` → `S-21`) · 0 chip filter (Admin không có `S-30`) · 0 section chip ngoài `S-10`. Các số này là **dự kiến**, builder phải đo lại và đối chiếu `ux/sitemap-metrics.md` §3.
- Trang tài liệu `ui/screens/sitemap-doc.md` phải đổi bảng Admin (37 → 28 mã) và tổng (138 → 129 · 144 → 135 · 98 → 89 · M3 6/7 → 5/7 · M3b → 31/37). **Chưa làm** — ngoài phạm vi lần này.

## 5. Còn 5 role chờ dựng trên canvas

| Vai trò | Tab | Mã | Màn thật | Cấp sâu nhất | Ghi chú |
|---|---|---|---|---|---|
| Hotline / Lễ tân | 5 | 29 | 21 | 4 (`S-52`) | 5 tab con `CSKH` ⇒ vượt ngưỡng (XĐ-31) |
| Kế toán | 4 | 22 | 14 | 4 (`S-52`) | — |
| Dược sỹ | 3 | 7 | 7 | 3 | 2 tab con |
| Marketing | 4 | 22 | 14 | 3 | 5 tab con `CSKH` ⇒ XĐ-31 |
| Admin chi nhánh | 4 | 28 | 20 | 4 (`S-21a…h`) | lần này vừa chốt |

## 6. Rủi ro còn mở

| # | Rủi ro | Chặn gì |
|---|---|---|
| R1 | **`S-64` chưa có thực thể dữ liệu** — 7 trường `[?]` (`Q-97`), chưa rõ công thức/%/kỳ chi trả | **Không được dựng wireframe `S-64`**; Giai đoạn 2 nên không chặn đợt này |
| R2 | `S-64` phạm vi role (Admin-only vs 6 role — `brief.md:82` "nhân viên xem hoa hồng của chính mình") | **XĐ-32** — nếu mở 6 role: 134 dòng role · M3b 32/37 |
| R3 | Mô hình vượt 3 ngưỡng `ux-sitemap` (5 tab con `CSKH` · cấp 4 · tab chỉ 1 tab con) | **XĐ-31** — chờ user |
| R4 | Con số trong §3 sinh bằng **bản JS cùng thuật toán** (môi trường soạn tài liệu không có shell) | Phải chạy `python3 ux/count-sitemap.py` để xác nhận; lệch ⇒ sửa md theo script, **không** sửa script theo md |
| R5 | Canvas Admin + trang tài liệu sitemap **chưa cập nhật** | Gate 4 (doc page 11 điểm) sẽ fail nếu không dựng lại |
