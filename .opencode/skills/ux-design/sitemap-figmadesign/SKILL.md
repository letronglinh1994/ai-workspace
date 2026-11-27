---
name: sitemap-figmadesign
description: "Vẽ sơ đồ sitemap (cây màn hình theo cấp) trong file Figma Design bằng component Screen + connector thật của file, bố cục cột cấp 1→2→3→4 từ trái sang phải. Dùng khi user nói 'vẽ sitemap', 'sơ đồ màn hình', 'cây màn hình lên Figma', 'dựng diagram cho tài liệu sitemap', hoặc đưa 1 template/section có 'Space draw diagram'. Kèm script tính toạ độ + JS dựng 1 lần, không đo–sửa vòng lặp. Không dùng cho user flow có điều kiện Yes/No (→ flows-figmadesign) hay quyết định sitemap có nên có màn nào (→ ux-sitemap)."
---

# sitemap-figmadesign

Dựng **sitemap diagram** trong file Figma Design: mỗi màn = instance `Screen`, mỗi quan hệ = connector thật của file, chia cột theo cấp.

## Khi nào dùng

- Đã có cây màn hình đã chốt (`ux/sitemap-by-role.md` hoặc file DSL) và cần **nhìn thấy** nó trên canvas / trong trang tài liệu.
- File có template `Section/Diagram` với `Space draw diagram` (frame thường) và component `Screen` + connector mẫu.

**Không dùng** khi: cần vẽ luồng có điều kiện/rẽ nhánh (→ `flows-figmadesign`); cần quyết định sitemap nên gồm màn nào, mấy tầng (→ `ux-sitemap`); chỉ cần ảnh để review nhanh (vẽ PNG bằng script rẻ hơn).

## Đầu vào bắt buộc

| Cần | Lấy ở đâu | Thiếu thì |
|---|---|---|
| Cây màn hình | `ux/sitemap-by-role.md` (đã chốt) → chép ra file DSL 1 dòng/node | **dừng**, không tự nghĩ ra màn |
| Số liệu chuẩn | `ux/sitemap-metrics.md` + `count-sitemap.py` | không bịa số; ghi rõ "chưa có metric" |
| Template section | node id `Section/Diagram` có `Space draw diagram` | dựng section mới theo `doc-page-structure.md` |
| `Screen` component + 1 connector mẫu | quét toàn file (`figma.root.findAll`) | handoff `ui-design-system`, không tự vẽ hộp bằng rectangle |

## Bộ phân loại (nhãn in trên tag của `Screen`)

Mỗi `Screen` mang **đúng 1 nhãn phân loại** — đây là cột 4 trong DSL, không phải cấp:

| Nhãn | Nghĩa | Dùng cho |
|---|---|---|
| `Main` | màn chính | màn chính dưới bottom nav + dashboard gốc của tab |
| `List` | màn danh sách | danh sách khách hàng / ca khám / đơn đã kê / worklist / cài đặt |
| `Detail` | màn chi tiết | hồ sơ, ca khám, form kê đơn, bệnh án, đổi mật khẩu |
| `Login` | màn đăng nhập | 1 điểm vào duy nhất (cột 0) |
| `Section` | khối nội dung | tab con, tab trong màn — nội dung của `Main`/`Detail` |
| `Dialog` · `Toast` · `Popup` | lớp phủ | chỉ note khi làm kỹ màn; chưa có thì để trống |

- `kind` quyết định **cột + cách vẽ**; `type` quyết định **nhãn phân loại**. Đừng trộn hai thứ.
- `kind = man` **bắt buộc** ghi type (script `exit 1` nếu thiếu); `tab` → `Main`, `tabcon`/`tabman` → `Section`, `login` → `Login` được suy ra tự động.
- `Dialog` · `Toast` · `Popup` cũng dùng được như **chip** (`kind` trùng tên) khi đặc tả lớp phủ của 1 màn.

## Luật hình học (mặc định, đổi bằng cờ trong script)

| Thông số | Giá trị | Vì sao |
|---|---|---|
| Cột = **số cấp** | X = 16 + 456·i → cột 0 `Login` · 1 `Main` · 2 cấp 2 · 3 cấp 3 · 4 cấp 4 | đọc thẳng: cột mang đúng số cấp trong tài liệu |
| Login | 1 node ở cột 0, cùng hàng main screen đầu | cả cây rẽ từ **1 điểm vào** (dạng tree) |
| `Screen` | 344×58 | 318 của template làm tag tràn ra ngoài khung |
| Bước dọc | 88 (58 + 30) | đủ thoáng, vẫn thấy cùng cấp thẳng hàng |
| Cùng cấp | **cùng X**, bám lưới Y 88 | "cùng cấp nằm cùng 1 đường thẳng" = cùng cột |
| Main = cấp 1 | tab bottom nav là **màn chính**, không phải "tab" trơ | header ghi `Cấp 1 · Main` |
| **Gộp tab** | 1 tab = **1 node `Main`** mang mã màn của nó (`S-10`, `S-20`, `S-60`); tab con = 1 màn `List` ngay dưới, **không** tạo node "tab con" riêng | ít màn, không có cặp node trùng vai trò |
| Con đầu tiên | **cùng hàng với cha** | dòng đầu mỗi nhánh đi thẳng, không gãy khúc |
| Nhánh (tab) cách nhau | 2 hàng trống (`LANE_GAP 3`) | nhóm gần – nhóm xa |
| Filter / section | chip `Tag` ngay dưới màn cha, 1 hàng ngang | không phải màn ⇒ không chiếm cột |
| **Luồng chính vs hyperlink** | `nét LIỀN` = 1 bước trong luồng chính (màn → màn kế tiếp của cùng nhánh) · `nét ĐỨT [6,6]` = hyperlink: màn rời / action nhảy **vào** luồng chính, không nhân bản node đích | người review đọc được đâu là đường đi chính |
| Màn cấp thấp hơn | **sang PHẢI** (cột = cấp), không nằm dưới–trong cha | cấp = trục ngang, hàng = thứ tự đọc |
| Magnet theo vị trí | đích phải → `RIGHT→LEFT` · đích trái → `LEFT→RIGHT` · cùng cột & đích dưới → `RIGHT→RIGHT` (bracket phải) · cùng cột & đích trên → `TOP→BOTTOM` | line không cắt hộp, không trùng hướng với cạnh tab |
| Header cột | text clone từ `Lead` của section, y 20 | giữ đúng text style của file |
| Tag của `Screen` | `Main` · `List` · `Detail` · `Login` · `Section` | phân loại màn, không phải cấp |

## Quy trình 6 bước

```bash
# 1. cây → toạ độ, tự kiểm hình học (0 lỗi mới đi tiếp)
python3 scripts/sitemap_plan.py tree.txt --check

# 2. sinh JS dựng (plan đã nhúng sẵn) — điền id thật của file
python3 scripts/sitemap_plan.py tree.txt --js build.js --json plan.json \
  --space <Space draw diagram> --screen <Screen master> \
  --proto-conn <1 connector mẫu> --tag <Tag master> --lead <Lead text> \
  --lead-text "4 tab · 13 màn thật · cấp 2/3/4 = 6/6/9"
```

3. Dán `build.js` vào `use_figma` (skill `figma-use` bắt buộc load trước).
4. Đọc kết quả trả về: `screens / conns / chips / orphan / warn / badEdges` — phải khớp plan, `orphan = 0`, `warn = []`.
5. `get_screenshot` section → soi 3 thứ: cột thẳng, line không cắt hộp, không có khối lạ đè lên (xem bẫy #3).
6. **Audit mapping (bắt buộc, chạy sau khi dựng)**: đối chiếu cây ⟷ bảng màn + bảng `Link chéo` của tài liệu UX.

```bash
python3 scripts/audit_mapping.py tree.txt \
  --doc ux/sitemap-by-role.md --role 1 --role-name "Bác sĩ" [--strict]
echo $?   # 0 = PASS · 1 = có error (hoặc warn khi --strict)
```

Audit kiểm 6 thứ: **mã thiếu / mã bịa** · **tên màn vs nhãn node** (nhãn tab cũng được chấp nhận ở cấp 2) · **cấp vs cột** · **cha vs cạnh nét liền** · **tab con có mất nhãn không** · **mọi dòng `Link chéo` của role phải có nét đứt đúng 2 đầu**.
Deviation hợp lệ phải **khai trong DSL** (`from-parent` khi cắm màn cha thay tab; `magnet A>B` khi ghi đè cạnh) — audit in `WARN LINK-PARENT` và **không chặn gate**; mọi warn loại khác = chưa xong.

> Vì canvas dựng 1:1 từ DSL (builder trả số khớp plan), **audit DSL ⟷ doc = audit canvas ⟷ doc**. Không có bước này thì sơ đồ chỉ "đẹp" mà vẫn sai nghiệp vụ (đã xảy ra: tab `Lịch khám` in nhãn `Ca khám hôm nay`, `S-32` sai cấp/cha).

## Bẫy đã gặp thật (đừng lặp lại)

| # | Hiện tượng | Nguyên nhân | Cách đúng |
|---|---|---|---|
| 1 | `figma.createConnector: no such property` | Plugin API **không có** `createConnector` | clone 1 connector mẫu trong file rồi gán lại `connectorStart/connectorEnd` |
| 2 | Xoá node trong space báo "node does not exist" | xoá `Screen` làm Figma tự xoá connector 2 đầu → vòng lặp sau đó xoá node đã chết | `try { c.remove() } catch (e) {}` từng con |
| 3 | Ảnh screenshot có **khối xám/trắng lớn** đè lên sơ đồ, node biến mất | section khác của user (**"Components flows"**…) nằm chồng lên vùng đặt section mới | trước khi đặt: quét `page.children` + bbox, chọn vùng trống; đừng kết luận "Figma render lỗi" |
| 4 | Tag `Màn` lòi ra ngoài khung `Screen` | `Screen` master 318 chỉ vừa tag 3 ký tự (`C1`) | nới instance lên **344** (giữ nguyên text style, không override font) |
| 5 | Chữ trong `Screen` xuống 2 dòng, cao quá 58 | label dài + tag rộng | đặt tên `S-xx · <tên ngắn ≤ 22 ký tự>`; script cảnh báo `warn` khi text > 25px |
| 6 | Line nối vòng vèo, cắt qua hộp khác | 2 đầu không cùng hàng hoặc dùng magnet sai | cha `RIGHT` → con `LEFT`; con đầu tiên cùng hàng cha để line thẳng |
| 7 | `clipsContent = true` làm mất node khi nới rộng | template bật clip | `space.clipsContent = false` + resize space trước khi đặt |
| 8 | Sửa vào template gốc của user | template là "khuôn" còn dùng lại | `section.clone()` → đổi tên `Section/Diagram · Sitemap <role>`, template giữ nguyên |
| 9 | Số trên header tài liệu lệch sơ đồ | Lead còn số cũ ("26 màn") | ghi lại `Lead` = số lấy từ script, không chép tay |
| 10 | Dựng lại sơ đồ báo `in clone: node does not exist` ở `proto.clone()` | connector mẫu **nằm trong space** đang bị dọn → xoá `Screen` 2 đầu là Figma xoá luôn connector mẫu | clone connector mẫu ra **section** rồi **trỏ lại 2 đầu vào node bền** (`Container/Heading` + `Lead`) trước khi dọn space; dùng xong `remove()` |
| 11 | Cột 2 (tab con) trống sau khi gộp tab | giữ công thức `col = cấp + 1` của bản cũ | `col = cấp` (cấp 2 → cột 3 khi có cột Login ở 0); đổi `HEADERS` tương ứng |
| 12 | Line đứt chạy **qua chữ** trong hộp, hoặc 2 line chồng lên nhau | connector ELBOWED vẽ **đè lên** hộp (không nằm dưới); elbow rơi đúng tâm cột khi 2 đầu khác cột; nối vào magnet đã có connector khác | 1) không nối vào magnet đã dùng (cùng hướng) — chọn **cạnh trống** (`BOTTOM`/`TOP`) và cắm 2 hyperlink vào **2 cạnh khác nhau** của cùng màn để đọc thành chuỗi; 2) 2 màn khác cột mà elbow rơi vào cột giữa → đổi đầu nối sang cạnh trên/dưới thay vì trái/phải; 3) soi screenshot ở 2×, đừng tin "chắc nó nằm dưới hộp" |
| 13 | Người đọc tưởng tab tên là tên màn (`Tab Lịch khám` mà node ghi `Ca khám hôm nay`) | luật "gộp tab với màn" chỉ in tên màn, **mất nhãn tab** | node cấp 2 in **nhãn tab** (thứ user thấy trên app); tên màn đầy đủ để ở ghi chú DSL + tài liệu; audit báo `TAB-LABEL` nếu mất |
| 14 | Sơ đồ "đẹp" nhưng sai nghiệp vụ (sai cấp/cha, thiếu màn, vẽ link không có trong tài liệu) | chỉ validate **hình học**, không đối chiếu tài liệu | chạy `audit_mapping.py` (bước 6) trước khi báo xong; 0 error mới PASS |

## Luồng chính vs hyperlink (luật vẽ)

1. **Chọn luồng chính trước**: với mỗi cụm nghiệp vụ, xác định màn nào là *đích chính* (màn mà người dùng đi tiếp trong công việc) → vẽ `nét liền` theo cây cha–con.
2. Mọi đường vào khác (action từ màn khác, chi tiết nằm trong tab của màn khác) → `nét đứt`, **không** nhân bản node đích.
3. Nét đứt phải có **nguồn đọc được**: nếu màn nguồn là 1 tab nằm sâu trong màn khác mà đường nối sẽ phải chui qua hộp/thân connector khác → nối từ **màn cha** (ghi rõ tab trong ghi chú), không vẽ đường xuyên hộp.
4. Legend bắt buộc nói rõ: `nét LIỀN = luồng chính · nét ĐỨT = hyperlink từ màn rời vào luồng chính`.

Ví dụ đã dùng (GSV Bác sĩ): `S-31 Ca khám → S-32 Kê đơn` là **nét liền** (luồng chính sau khám); `S-23 Lịch khám → S-31` (đi thẳng, QĐ-5), `S-34 Đơn thuốc → S-21` (chi tiết đơn nằm ở tab `S-21e`) và `S-21 Hồ sơ KH → S-32` (nút Kê đơn ở tab Đơn thuốc) là **nét đứt**.

### Magnet ghi đè (khi 2 line cùng đổ vào 1 cạnh)

`builder.js` tự chọn magnet theo vị trí, nhưng khi **2 line cùng hướng vào 1 màn** (vd. 2 màn cột 2 cùng nối vào `S-31`) thì cả 2 sẽ cắm đúng tâm cạnh trái → **2 arrowhead chồng**. Ghi đè ngay trong DSL, ở ghi chú của node `link`:

```
S-31 · Ca khám | link | chạm 1 lịch hẹn → S-31 · magnet RIGHT>TOP
```

Cú pháp `magnet <cạnh nguồn>><cạnh đích>` (`RIGHT>TOP`, `BOTTOM>BOTTOM`, `RIGHT>RIGHT`, `TOP>BOTTOM`) — `sitemap_plan.py` đọc và đẩy vào edge, `builder.js` dùng thay `magnets()`.

## Nhãn dài gây xuống dòng

`Screen` 344 chỉ chịu được **~22–27 ký tự** sau `S-xx · `. Quá ngưỡng thì text 2 dòng (cao 48 > 58) hoặc tag tràn. Đã cắt thật: `Bệnh án (tra cứu & xem)` → `Bệnh án`, `Tab Dịch vụ & điều trị` → `Dịch vụ & điều trị`. Script trả `warn` (`textH > 25`, `tagW > width`) — **warn khác rỗng là chưa xong**.

## Checklist nghiệm thu

- [ ] `sitemap_plan.py --check` → **0 errors**; số node/kind/level khớp `ux/sitemap-metrics.md`.
- [ ] Mỗi `Screen` là instance (0 hộp tự dựng), label dùng text style của master (0 override style).
- [ ] Connector: 0 orphan, 0 cạnh trỏ id lạ, `strokeWeight 2`, `cornerRadius 24`, stroke lấy từ connector mẫu (không hex tay).
- [ ] Dòng đầu mỗi nhánh thẳng; cùng cấp cùng X; filter/section chỉ là chip.
- [ ] `Lead` của section khớp số thật; `Section/Diagram` không đè section/frame khác trên page.
- [ ] Screenshot soi ở **2×**: không khối lạ, không chữ tràn, **0 line cắt qua hộp/chữ**, 0 line chồng nhau; mỗi hyperlink cắm vào **cạnh trống**.
- [ ] Đọc được luồng chính: mỗi cụm có **1 đường nét liền** rõ ràng; nét đứt chỉ là entry phụ vào cụm đó.
- [ ] **`audit_mapping.py` → 0 error**; mọi warn thuộc `LINK-PARENT` (deviation đã khai `from-parent`) — warn khác = chưa xong.
- [ ] Node cấp 2 in **nhãn tab**, không in tên màn (bẫy #13).
- [ ] Ghi `decisions.md` 1 dòng (id section mới · số liệu · template gốc không sửa).

## File trong skill

| File | Dùng để |
|---|---|
| `scripts/sitemap_plan.py` | DSL → toạ độ + validate + sinh JS (`--check`, `--js`, `--json`) |
| `scripts/audit_mapping.py` | **Audit mapping** cây DSL ⟷ bảng màn + `Link chéo` của tài liệu UX (`--role`, `--allow`, `--strict`); exit 1 khi có error |
| `references/builder.js` | Thân JS dán vào `use_figma` (placeholder id do script thay) |
| `references/build-recipe.md` | Công thức size, cách quét file, code đo/kiểm, cách đặt section không đè |
| `references/tree-dsl.md` | Cú pháp file cây (cột `type`) + bảng phân loại + ví dụ đầy đủ |
