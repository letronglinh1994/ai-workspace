# Báo cáo dựng sitemap 5 vai trò — 27/11/2026

File: `MoRZoglm5QBEAMhABK607c` · page ` ↳ Site map` (`10137:11846`)
Nguồn dựng: `ui/diagrams/sitemap-{hotline,ke-toan,duoc-sy,marketing,admin}.txt` (cây DSL) → `sitemap_plan` (port JS) → `references/builder.js`
Nguồn đối chiếu: `ux/sitemap-by-role.md` §2–§6 + bảng `## Link chéo`

## 1. Kết quả — 6 section trên page

| Vai trò | Section | x · y | w×h | Space | Screen / connector / chip | Nét đứt | Mã màn thật |
|---|---|---|---|---|---|---|---|
| Bác sĩ (bản 4, không sửa) | `10230:49224` | 25159 · 1888 | 2424×2484 | 2224×2130 | 23 / 25 / 6 | 3 | 26 mã · 18 frame |
| Hotline / Lễ tân | `10253:815` | 27859 · 1888 | 2424×3100 | 2224×2746 | **33 / 36 / 3** | 4 | 30 |
| Kế toán | `10253:956` | 30559 · 1888 | 2424×2484 | 2224×2130 | **25 / 24 / 3** | 0 | 23 |
| Dược sỹ | `10253:1097` | 33259 · 1888 | 1968×1428 | 1768×1074 | **9 / 8 / 1** | 0 | 8 |
| Marketing | `10253:1238` | 35959 · 1888 | 2424×2572 | 2224×2218 | **25 / 27 / 3** | 3 | 23 |
| Admin chi nhánh | `10253:1379` | 38659 · 1888 | 2424×2924 | 2224×2570 | **31 / 33 / 3** | 3 | 29 |

- Bảng số khớp **đúng** bảng chuẩn của lượt dựng: 33/36/3 · 25/24/3 · 9/8/1 · 25/27/3 · 31/33/3.
- `Screen` = số instance tên `Screen · …`, gồm cả **tab-node không mang mã** (`Screen · Khách hàng` · `CSKH` · `Thu phí` · `Vận hành`) → số màn thật (cột cuối) nhỏ hơn 3/2/1/2/2 tương ứng. Không có instance lạ, không có node trùng mã.
- Page = **13 con**: 6 section sơ đồ · board `Components flows` (`10230:49167`, 19357 · 3790 — không đụng) · 2 frame `Document · Sitemap` · 3 template cũ · master `Screen`. 0 section trùng/chồng.

## 2. Tự kiểm số (5 section mới)

| Chỉ số | Hotline | Kế toán | Dược sỹ | Marketing | Admin |
|---|---|---|---|---|---|
| Text thiếu `textStyleId` | 0 | 0 | 0 | 0 | 0 |
| Fill thô (solid, không bind) ngoài instance | 0 | 0 | 0 | 0 | 0 |
| Tên layer mặc định | 0 | 0 | 0 | 0 | 0 |
| Connector orphan | 0 | 0 | 0 | 0 | 0 |
| `strokeWeight` / `cornerRadius` | 2 / 24 | 2 / 24 | 2 / 24 | 2 / 24 | 2 / 24 |
| `dashPattern` | [6,6] | — | — | [6,6] | [6,6] |
| `clipsContent` (section + space) | false | false | false | false | false |
| Tổng node trong section | 185 | 141 | 56 | 144 | 174 |

## 3. Lỗi hình học đã sửa — đường nét đứt cắt hộp

Cách đo: dựng lại **polyline elbow** từ `absoluteBoundingBox` + `connectorStart/End.magnet` (3 kiểu: horiz→horiz, horiz→vert, vert→horiz), rồi so với **100%** hộp `Screen` (trừ 1px tiếp giáp).

Trước khi sửa (bản 4 magnet): **7 connector cắt hộp** — tất cả đều là nét đứt, 0 nét liền bị cắt:

| Section | Link | Hộp bị cắt |
|---|---|---|
| Hotline | `S-44 → S-21` | S-21 · S-22 · S-24 · S-25 · S-41 · S-43 |
| Hotline | `S-45 → S-21` | S-22 · S-24 · S-25 · S-41 · S-43 |
| Hotline | `S-46 → S-21` | S-20 · S-23 · S-40 · S-42 · S-44 · S-45 |
| Marketing | `S-46 → S-21` | S-20 |
| Marketing | `S-45 → S-21` | S-21 |
| Admin | `S-44 → S-21` | S-21 · S-25 · S-41 · S-43 |
| Admin | `S-46 → S-21` | S-25 · S-41 · S-43 |

Nguyên nhân: magnet `>TOP` / `>BOTTOM` đặt **đường dọc ở tâm node đích** (`x` trong cột 3) ⇒ chạy xuyên cột; `TOP>` đặt đường dọc ở tâm node nguồn ⇒ chạy xuyên cột 2 và cắt `S-20` ở hàng `S-21`.

Sửa: chỉ đổi **magnet** trong DSL (không đổi cây, không đổi số liệu):

| Link | Hotline | Marketing | Admin |
|---|---|---|---|
| `S-44 → S-21` | `RIGHT>RIGHT` | `RIGHT>RIGHT` | `RIGHT>RIGHT` |
| `S-45 → S-21` | `RIGHT>RIGHT` | `RIGHT>TOP` | `RIGHT>RIGHT` |
| `S-46 → S-21` | `RIGHT>LEFT` | `RIGHT>LEFT` | `RIGHT>LEFT` |

Sau khi sửa: **0 connector cắt hộp** ở cả 5 section (Hotline 36 · Kế toán 24 · Dược 8 · Marketing 27 · Admin 33 connector).

Đã soi ảnh: Hotline (2000px) · Marketing (1500px) · Admin (1500px) · Kế toán (1400px) · Dược sỹ (1300px) — đường đứt chạy trong khe cột, không cắt hộp, không chồng nhãn.

> Bảng magnet ở mục này là **bản 5 đầu**; đã bị thay bởi **§8 — Revision 1** (QA phát hiện 3 nét đứt cùng đổ vào cạnh phải `S-21`).

## 4. Audit mapping canvas ⟷ `ux/sitemap-by-role.md`

Phương pháp: port `audit_mapping.py` sang JS nhưng **lấy cây từ canvas** (instance `Screen · S-xx · …` + connector thật) thay vì parse DSL — mạnh hơn 1 bậc so với "canvas = DSL". Kiểm 5 thứ/mã: thiếu mã · mã thừa · tên · cấp (cột) · cha (cạnh liền) + link chéo (cạnh đứt), `S-00…S-05` là auth shell nên bỏ qua.

| Vai trò | §doc | Mã có trên sơ đồ | Nét liền | Nét đứt | Error | Deviation đã khai | Nét đứt thừa |
|---|---|---|---|---|---|---|---|
| Hotline | §2 | 30 (29 mã role + `S-01`) | 32 | 4 | **0** | `S-21b→S-24` = LINK-PARENT (vẽ từ `S-21`, khai `from-parent`) | `S-21→S-24` (chính là deviation trên) |
| Kế toán | §3 | 23 (22 + `S-01`) | 24 | 0 | **0** | — | — |
| Dược sỹ | §4 | 8 (7 + `S-01`) | 8 | 0 | **0** | `S-34→S-21e` = LINK-EXTERNAL (đích ngoài cây role, không vẽ) | — |
| Marketing | §5 | 23 (22 + `S-01`) | 24 | 3 | **0** | — | — |
| Admin | §6 (bản 4) | 29 (28 + `S-01`) | 30 | 3 | **0** | — | — |

Kết luận: **0 error / 5 vai trò**; 2 deviation có khai trước (đúng danh sách `DEVIATION_KINDS`), không có warning tên/cấp/cha, không có nét đứt thừa.

## 5. Deviation & quyết định trong lượt này

1. **2 link dùng chung trunk** (Hotline, Admin): `S-44` + `S-45` cùng `RIGHT>TOP` ⇒ arrowhead trùng điểm, đọc thành 1 trunk 2 nguồn (chốt lại ở **§8** Revision 1). Lý do: chỉ 2 hành lang dọc sạch (khe cột 2–3 và cột 3–4); magnet `RIGHT>BOTTOM` cho nguồn nằm **dưới** `S-21` đi xuyên tâm `S-21` = cắt 5 hộp. Marketing không bị vì `S-21` nằm **dưới** 3 màn nguồn nên `BOTTOM` đi "hug" dưới đáy, đủ 3 cạnh (`trên` · `dưới` · `phải`).
2. **`S-21b → S-24` vẽ từ `S-21`**: `S-21b` là tab trong màn, không phải node riêng → cắm màn cha, khai `from-parent` (giữ nguyên như bản 4).
3. **Dược sỹ không có nét đứt**: `S-34 → S-21e` là link chéo ra ngoài cây role (external) → chỉ ghi chú, không vẽ (8 connector toàn nét liền).
4. **Admin = bản 4 tài liệu** (QĐ #5/#6): 4 tab (không `Khám bệnh`), 28 mã · 20 màn thật, chỉ đọc, có `S-64 · Hoa hồng cá nhân`, 3 link chéo `S-44/45/46 → S-21`.

## 6. File đã ghi

- `ui/diagrams/sitemap-hotline.txt` · `sitemap-marketing.txt` · `sitemap-admin.txt` — chỉ sửa dòng `magnet` của 3 node `link` (kèm ghi chú hành lang).
- `ui/screens/sitemap-doc.md` — thêm §**Bản 5** (bảng 6 section · magnet · Admin bản 4) + 2 handoff mới.
- `ui/screens/sitemap-build-2026-11-27.md` — báo cáo này (§8 = Revision 1 sau QA arrowhead).

## 7. Còn lại / cần vòng sau

1. **Frame `Document · Sitemap` cho 5 vai trò** chưa dựng (mới có bản Bác sĩ `10137:47687`): 3 highlight + bảng module theo tab + `Row/Role Note`.
2. **Connector routing**: 3 hyperlink cùng trỏ 1 node ở cột khác không thể có 3 đường sạch với `Connector` mặc định → cần master có property chọn hành lang, hoặc `Screen` có magnet phụ offset (đã ghi Handoff DS trong `sitemap-doc.md` §Handoff 6).
3. **`Screen` variant `Type=Tab Group`** cho tab-node không mang mã, để số `Screen` ≠ số màn thật không gây nhầm khi đọc.
4. Ảnh chụp trong lượt này lấy qua `get_screenshot` (URL tạm) — nếu cần lưu vết trong repo thì phải tải PNG về bằng `curl` ngoài phiên (chưa làm).

## 8. Revision 1 — magnet nét đứt `S-21` (QA 27/11/2026)

**Lỗi QA bắt:** cả 3 nét đứt của mỗi role đổ vào **cùng một cạnh** `S-21` (`RIGHT`) ⇒ 3 arrowhead chồng tại 1 điểm, và nét đứt `S-46` nhập vào line liền `S-20 → S-21` (line `S-20` vẽ `RIGHT>LEFT`). Vi phạm bẫy "không nối 2 line vào cùng 1 magnet".

**Luật chốt:** `LEFT` của `S-21` để **riêng** cho line liền `S-20 → S-21`; `RIGHT` là cạnh 8 line liền **xuất phát** nên chỉ dùng cho **đầu đi** (`S-21 → S-24`); 2 nguồn hyperlink vào phải chia cạnh `TOP` / `BOTTOM` / `RIGHT`.

### 8.1 Magnet sau sửa (đọc từ `connectorStart/End.magnet` của connector thật)

| Role | `S-44 → S-21` | `S-45 → S-21` | `S-46 → S-21` | `S-21 → S-24` |
|---|---|---|---|---|
| Hotline | `RIGHT>TOP` | `RIGHT>TOP` ⚠ | `RIGHT>RIGHT` | `RIGHT>RIGHT` |
| Marketing | `RIGHT>TOP` | `RIGHT>BOTTOM` | `RIGHT>RIGHT` | — |
| Admin | `RIGHT>TOP` | `RIGHT>TOP` ⚠ | `RIGHT>RIGHT` | — |

⚠ = lệch bảng spec `RIGHT>BOTTOM` của QA, có đo lường biện minh ở §8.4.

### 8.2 Bằng chứng arrowhead — gộp theo `(node đích, magnet)` trên **mọi** connector (liền + đứt)

| Role | Cạnh vào `S-21` | Số arrowhead | Nét đứt vào cùng magnet có arrowhead liền |
|---|---|---|---|
| Hotline | `LEFT` ← liền `S-20` | 1 | 0 |
| | `TOP` ← đứt `S-44` + `S-45` | 1 (2 line chập) | 0 |
| | `RIGHT` ← đứt `S-46` | 1 | 0 |
| Marketing | `LEFT` ← liền `S-20` · `TOP` ← `S-44` · `BOTTOM` ← `S-45` · `RIGHT` ← `S-46` | 4 magnet × 1 | 0 |
| Admin | `LEFT` ← liền `S-20` · `TOP` ← `S-44` + `S-45` · `RIGHT` ← `S-46` | 3 magnet ⇒ 1+1+1 | 0 |

- `(node, magnet)` trùng đích trong 1 role = **Hotline 1 cặp** (`S-21|TOP`, n=2, cả 2 đều đứt) · **Admin 1 cặp** (y hệt) · **Marketing 0**.
- `dashOnSolid` (nét đứt kết thúc vào magnet đang có arrowhead của line liền) = **0** ở cả 3 role — và = 0 ở cả 6 section (Bác sĩ · Kế toán · Dược · 3 role trên).
- Số connector: Hotline **36** (32 liền / 4 đứt) · Marketing **27** (24 / 3) · Admin **33** (30 / 3). Orphan **0**.

### 8.3 Bằng chứng hình học — run ngang/dọc parse từ SVG export, giao với 100% hộp `Screen`/`Tag`

Toạ độ = space của từng section.

| Role | Link | Hành lang đo được | Cắt hộp |
|---|---|---|---|
| Hotline | `S-44` `RIGHT>TOP` | `h380` · `v1328` (khe cột 2–3) · `v1556` stub 381→406 · `h1761` | 0 |
| Hotline | `S-45` `RIGHT>TOP` | `h380` · `v1328` (chung trunk) · `v1556` stub · `h1849` | 0 |
| Hotline | `S-46` `RIGHT>RIGHT` | `v1276` · `h445` · `v1760` (khe cột 3–4) · `h1941` | 0 |
| Hotline | `S-21→S-24` `RIGHT>RIGHT` | `v1732` · `h445` · `v1759` · `h1237` | 0 |
| Marketing | `S-44` `RIGHT>TOP` | `h617` · `v1556` | 0 |
| Marketing | `S-45` `RIGHT>BOTTOM` | `h705` · `v1328` · `v1556` · `h1118` | 0 |
| Marketing | `S-46` `RIGHT>RIGHT` | `v1276` · `h793` · `h1057` · `v1760` | 0 |
| Admin | `S-44` / `S-45` `RIGHT>TOP` | `h380` · `v1328` · `v1556` stub · `h1761` / `h1849` | 0 |
| Admin | `S-46` `RIGHT>RIGHT` | `v1276` · `h445` · `v1760` · `h1941` | 0 |

- `clipsContent` = **false** ở cả 6 section + 6 space (không cắt viền `strokeAlign=OUTSIDE`).

### 8.4 Vì sao Hotline/Admin không dùng được `RIGHT>BOTTOM` (đo, không suy đoán)

| Probe (connector tạm, xoá ngay) | Nhánh dọc | Cắt hộp |
|---|---|---|
| `RIGHT>BOTTOM`, nguồn **dưới** đích (Hotline `S-45`) | `x=1556` = **tâm `S-21`** | **5**: S-22 · S-24 · S-25 · S-41 · S-43 |
| `RIGHT>BOTTOM`, nguồn **trên** đích (Marketing `S-45`) | `x=1556` stub 12px dưới đáy + `v1328` | 0 |
| `RIGHT>LEFT` | `x=1328` + `y=441` đè line liền `S-20→S-21` 59px | 0 nhưng **nhập nét liền** |
| `RIGHT>RIGHT` | `x=1760` (khe cột 3–4) | 0 |

⇒ Chỉ **2 hành lang dọc sạch**; 3 nguồn cùng nằm cột 2 (Hotline/Admin) không thể có 3 cạnh khác nhau mà 0 cắt hộp. Trade-off khai báo: `S-44` + `S-45` chung trunk `TOP`, 1 arrowhead cho 2 nguồn. Marketing nguồn nằm **trên** đích nên đủ 3 cạnh riêng.

### 8.5 Ảnh vùng `S-21`

`get_screenshot` section: Hotline `10253:815` (1900px) · Marketing `10253:1238` (1900px) · Admin `10253:1379` (1900px).

- **Hotline:** nét đứt từ `S-44`/`S-45` chạy lên khe cột 2–3 rồi vào **cạnh trên** `S-21` (2 line chập 1 arrowhead, đoạn ngang ở khe hàng trên `S-21`); `S-46` vòng qua khe cột 3–4 rồi vào **cạnh phải**; `S-21→S-24` ra khỏi cạnh phải, xuống khe cột 3–4, vào cạnh phải `S-24` (arrowhead riêng ở `x≈1759`). Cạnh trái `S-21` chỉ có 1 nét liền `S-20`. Không nét đứt nào cắt hộp.
- **Marketing:** 3 đường tách hẳn — `S-44` vào **cạnh trên** (stub dọc ngắn tại `x=1556`), `S-45` vòng xuống vào **cạnh dưới** (stub lên từ dưới đáy), `S-46` đi khe cột 3–4 vào **cạnh phải**. Cạnh trái chỉ có nét liền `S-20`.
- **Admin:** như Hotline (2 nguồn chung trunk trên + 1 cạnh phải), 0 cắt hộp.

### 8.6 Audit mapping sau Revision 1 — 0 error

Chỉ đổi **ghi chú magnet** trong 3 file DSL; mã · tên · cấp · cha **không đổi** ⇒ tập cạnh canvas ⟷ DSL nguyên vẹn. Đối chiếu lại 5 kiểm + link chéo trên `ux/sitemap-by-role.md`:

| Role | §doc | Mã | Liền | Đứt | Error | Deviation đã khai |
|---|---|---|---|---|---|---|
| Hotline | §2 | 30 | 32 | 4 | **0** | `S-21b→S-24` = LINK-PARENT |
| Marketing | §5 | 23 | 24 | 3 | **0** | — |
| Admin | §6 (bản 4) | 29 | 30 | 3 | **0** | — |

### 8.7 Lỗi còn lại

1. **Hotline + Admin: 1 cặp `(S-21, TOP)` có 2 nét đứt** (S-44 + S-45 chập trunk, 1 arrowhead). Không phải arrowhead chồng 2 đầu nhọn, nhưng vẫn là "2 line kết thúc cùng magnet" — chờ orchestrator chọn: (a) giữ (0 cắt hộp, đọc như 2 nhánh gom 1 trunk); (b) đổi `S-45` sang `RIGHT>BOTTOM` chấp nhận **5 hộp bị cắt**; (c) chờ DS bổ sung property hành lang/offset cho `Connector` rồi vẽ 3 cạnh riêng.
2. Handoff DS giữ nguyên: `Connector` cần property chọn hành lang (`Lane = Left gap | Right gap | Top | Bottom`), `Screen` cần magnet phụ offset để `>TOP`/`>BOTTOM` không rơi vào tâm cột.
