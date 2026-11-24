---
name: ds-rebrand
description: Rebrand một Design System từ my-design-system — dùng Brand Guideline Sheet của dự án (brand-guideline.md) làm đầu vào, audit DS gốc, chốt design direction, mapping color/typography/light-dark sang semantic token, phân loại component Inherit/Restyle/Extend/Create, dựng Project Design System riêng và nghiệm thu tính nhất quán. Dùng khi dự án cần DS mang thương hiệu riêng mà không được sửa DS gốc.
---

# DS Rebrand

Dẫn xuất một **Project Design System** mang thương hiệu mới từ `my-design-system`, theo nguyên tắc **kế thừa tối đa – tạo mới tối thiểu**.

## Khi nào dùng

- Dự án mới cần DS riêng nhưng chưa có, và `my-design-system` là điểm xuất phát.
- Khách hàng đổi nhận diện (logo, màu, font) và cần áp lên DS hiện có.
- Cần chứng minh bằng số: token/component nào kế thừa, cái nào restyle, cái nào phải tạo mới.

**Không dùng cho:**

- Sửa/bổ sung chính `my-design-system` → dùng `ds-token-builder` / `ds-component-builder`.
- Thiết kế màn hình, landing, mockup → `figma-designer`.
- Dựng bảng dữ liệu → `ui-data-table`.
- Vẽ luồng màn hình → `flows-figmadesign`.

## Nguyên tắc bất biến

1. **Không sửa `my-design-system` gốc.** Mọi thay đổi ghi vào `design-systems/projects/<slug>/`.
2. **Không ghi đè DS của dự án khác.** Một dự án = một thư mục DS riêng; đã có DS thì chỉ bổ sung phần thiếu, không thay bằng hệ khác.
3. **Không tự bịa token/component.** Thiếu dữ liệu → hỏi hoặc đánh dấu `[cần xác nhận]`.
4. **Ưu tiên kế thừa component.** Thứ tự bắt buộc: Inherit → Restyle → Extend → Create. `Create` chỉ được dùng khi có bằng chứng thư viện hiện tại không có thành phần tương đương.
5. **Tên semantic là hợp đồng.** Rebrand đổi **value**, không đổi **vai trò** của token (`text/primary` vẫn là chữ chính, không biến thành màu brand trang trí).
6. **Rebrand = dẫn xuất, không fork.** Project DS lưu *brand input + bảng mapping + phân loại component + delta + kết quả QA*, **không** copy nguyên bộ file của DS gốc (tránh trôi phiên bản).

---

## 0. Preflight — bắt buộc trước khi bắt đầu

1. Đọc `AGENTS.md` workspace → xác định luật chung.
2. Đọc `design-systems/registry.md` → xác nhận:
   - DS nguồn (`my-design-system`) tồn tại, `status: active`;
   - `design-systems/projects/<slug>/` **chưa** có (nếu có → đây là rebrand bổ sung, không phải rebrand mới).
3. Đọc `design-systems/my-design-system/profile.md` → số collection, variable, text style, component set, page.
4. Đọc `projects/<slug>/AGENTS.md` → `design_system`, phạm vi, nền tảng, ràng buộc thương hiệu.
5. **Kiểm tra `projects/<slug>/brand-guideline.md`** — nguồn duy nhất cho phần thương hiệu:
   - **Chưa có** → copy từ `projects/_template/brand-guideline.md` sang `projects/<slug>/brand-guideline.md` (không sửa template, không điền hộ) → báo đường dẫn và **dừng** để người dùng điền.
   - **Có nhưng còn `TBD` ở mục cần cho bước đang làm** (ví dụ muốn map màu nhưng chưa có Primary) → nêu đúng mục thiếu; có thể **đề xuất** phương án nhưng **phải được duyệt** trước khi ghi vào token/Figma.
   - **Trạng thái chưa `Đã duyệt`** → chỉ được audit + lập kế hoạch, **không** ghi token hay sửa Figma.
   - Không bắt buộc đủ 7 mục: thiếu UI Style vẫn rebrand được phần token, ghi rõ phần nào suy ra từ dữ liệu nào.
6. Kiểm tra quyền ghi: agent phải được `edit` trong `design-systems/**`; nếu không → báo và dừng.
7. Chốt mức rebrand: **đầy đủ** (có màu + font) hay **một phần** (chỉ token có dữ liệu), và nêu rõ phần nào phải chờ người dùng duyệt.

Báo preflight 3 dòng:

```
DS nguồn: my-design-system — <n> collection · <n> variable · <n> text style · <n> component set
DS đích: design-systems/projects/<slug>/ (<chưa có / đã có — bổ sung>)
Thiếu: <input thương hiệu còn thiếu> · <phần DS gốc chưa kiểm kê được>
```

**Nếu DS đích đã tồn tại** (rebrand bổ sung, không phải rebrand mới):

1. Đọc `design-systems/projects/<slug>/profile.md` + `tokens/*` → lập bảng **delta** so với yêu cầu mới.
2. Chỉ ghi phần thiếu/lệch; **không** reset hay viết lại file đã có.
3. Ghi rõ trong báo cáo: mục nào đổi, mục nào giữ, mục nào bị ảnh hưởng dây chuyền (component đang dùng token đổi màu).
4. Nếu delta chạm > 50% token/component → coi là rebrand mới, phải hỏi trước khi ghi.

---

## 1. Audit My Design System

Mục tiêu: biết **chính xác** đang có gì trước khi map. Không đoán theo tên.

### 1.1 Kiểm kê bằng số (đọc từ Figma, không đọc ảnh)

```js
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const styles = await figma.getLocalTextStylesAsync();
const paint = await figma.getLocalPaintStylesAsync();
const effect = await figma.getLocalEffectStylesAsync();
const comps = (await figma.getLocalComponentsAsync()).length;      // hoặc theo page
const sets = figma.currentPage.findAll(n => n.type === 'COMPONENT_SET').length;
```

Ghi ra bảng, kèm **mẫu tên** (không liệt kê hết 700 biến):

| Hạng mục | Số lượng | Mẫu tên | Ghi chú |
|---|---|---|---|
| Variable collection | | `Colors` · `Themes` · `Typo` · `Spacing` | collection nào chứa semantic |
| Variable | | `Text/Primary`, `Background/Surface` | đếm theo collection |
| Text style | | `Body/body-S 500`, `Title/title-md` | bậc size thực tế |
| Paint / Effect style | | | |
| Component set / Component | | `Components/Button`, `Table/Cell` | set có bao nhiêu variant |
| Page | | `Foundations`, component pages | page nào là chuẩn |

### 1.2 Phân loại token theo 2 lớp

- **Primitive**: giá trị thô (`gray/100`, `blue/500`, `brand/600`).
- **Semantic**: vai trò (`Background/Page`, `Text/Secondary`, `Border/Subtle`, `Alert/Success/Text`).
- **Mode/Theme**: collection nào có mode `Light`/`Dark`, collection nào theo font family.

Chỉ số cần chốt: **tỉ lệ semantic / tổng variable** — nếu thấp, rebrand sẽ phải map primitive trực tiếp, ghi rõ rủi ro.

### 1.3 Danh mục component + mức phủ

Với mỗi component set quan trọng: tên · node ID · số variant · có text property không · có instance trong file không. Đánh dấu component **đang được dùng thật** (đếm instance) — component 0 instance là ứng viên bỏ, không phải ứng viên rebrand.

### 1.4 Kết luận audit

- DS gốc **đủ** để rebrand ở mức nào (token / typography / theme / component).
- Phần **thiếu** (ví dụ chưa có dark mode, chưa có component X) — sẽ xử lý bằng skill nào, hoặc phải tạo mới.

---

## 2. Đọc Brand Guideline Sheet (`brand-guideline.md`)

Nguồn duy nhất cho phần thương hiệu: `projects/<slug>/brand-guideline.md` (một trang trực quan). **Không** dựng Brand Strategy, không nghiên cứu thị trường, không suy diễn thêm ngoài file.

| Mục trong sheet | Dùng cho |
|---|---|
| 1. Brand Header (logo, tên, tagline) | Tên Project DS; chỗ đặt logo trong nav/header; kiểm tra bản sáng/tối |
| 2. Primary Colors | Đầu vào **trực tiếp** cho §4 (dựng brand ramp + semantic) |
| 3. Grays / Neutral | §4 (neutral ramp: nền, chữ, viền) và §10 (contrast) |
| 4. Semantic Colors | §4 (Success/Warning/Error/Info) và §6 (light/dark) |
| 5. Typography (family, weight, thang chữ) | Đầu vào **trực tiếp** cho §5 |
| 6. Text Combinations | §5 (phân cấp thực tế) và §10 (visual consistency) |
| 7. UI Style (Button, Input, Card, Radius, Shadow) | §7 (Restyle / Extend component) và §8 (radius/shadow token) |

**Quy tắc:**

- Ô trống hoặc `TBD` → ghi "thiếu dữ liệu", **không tự điền** màu/font/logo.
- Được **đề xuất** giá trị khi thiếu, nhưng phải ghi `[Đề xuất]` và **xin duyệt** trước khi áp vào token/Figma.
- Dữ liệu mâu thuẫn (ví dụ Primary khác màu logo) → hỏi, không tự chọn.
- Thiếu Colors/Typography thì **không** được sang §4/§5; thiếu UI Style vẫn làm được phần token.
- Sheet **chưa `Đã duyệt`** → chỉ audit + lập kế hoạch, không ghi DS.
- Nếu dự án có thêm `brand.md` (bản mô tả chi tiết) thì đọc để **bổ sung**, không thay thế sheet; sheet vẫn là căn cứ duyệt.

---

## 3. Design Direction

Chốt **một** hướng trước khi map token. Ghi thành quyết định, không phải cảm nhận.
Đầu vào: `brand-guideline.md` §2 Primary Colors + §7 UI Style (mật độ, bo góc). Sheet chưa đủ hai mục này → đề xuất 2–3 hướng và **xin duyệt**; chưa duyệt thì không map token.

| Mục | Nội dung |
|---|---|
| Định vị | Sản phẩm trông "đắt / thân thiện / kỹ thuật / y tế…" ở mức nào |
| Tương phản | Nhẹ – vừa – mạnh (quyết định độ đậm màu brand và nền) |
| Mật độ | Compact (dashboard) / Thoáng (app tiêu dùng) |
| Bo góc | Giữ scale gốc / thu hẹp / mở rộng — chọn 1 |
| Vai trò màu | Tỉ lệ 60–30–10: nền trung tính – surface – brand nhấn |
| Typography | Giữ scale gốc hay đổi tỉ lệ; font nào cho heading/body |
| Điều cấm | Ví dụ: không dùng brand làm nền lớn, không gradient, không đổ bóng nặng |

Nếu khách chưa chốt: đề xuất **2–3 hướng**, mỗi hướng 5 dòng + ảnh so sánh; **không** tự chọn thay khách.

---

## 4. Mapping Color & Semantic Tokens

### 4.1 Nguyên tắc

1. **Giữ nguyên tên semantic**, chỉ đổi value. `Text/Primary` vẫn là chữ chính.
2. Primitive mới **chỉ thêm**, không xoá primitive cũ đang được alias.
3. Brand color phải có **ramp** (50–900) trước khi gán semantic — không gán thẳng 1 mã hex cho 6 vai trò.
4. Màu chức năng (success/warning/error) **không lấy từ màu brand** nếu brand trùng nghĩa (ví dụ brand đỏ mà error cũng đỏ → phải tách sắc độ + dùng icon/nhãn).
5. Mỗi semantic phải trỏ tới **primitive**, không hardcode hex.

### 4.2 Bảng mapping (bắt buộc)

| Semantic token | DS gốc (primitive) | Brand mới (primitive) | Hex mới | Lý do / rủi ro |
|---|---|---|---|---|
| `Background/Page` | `gray/50` | `neutral/50` | `#F7F8FA` | Nền sáng, giảm chói |
| `Text/Primary` | `gray/900` | `neutral/900` | `#111827` | |
| `Brand/Default` | `blue/600` | `brand/600` | `#0E7C86` | Màu chính từ logo |
| `Alert/Success/Solid` | `green/600` | `success/600` | | Tách khỏi brand |
| … | | | | |

### 4.3 Kiểm tra sau khi map màu

- Mọi semantic có **đúng 1** primitive đích (không alias chéo vòng tròn).
- Không còn semantic trỏ primitive không tồn tại (alias gãy).
- Đếm: `số semantic đã map / tổng semantic` — **phải = 100%** trước khi sang bước sau.

### 4.4 Contrast & Adaptive Color — bắt buộc, không chờ được nhắc
Chuẩn đầy đủ: `.opencode/skills/design-system/references/contrast-adaptive-color.md`.

Đổi Primary/Brand ⇒ agent **tự** cập nhật các variable sau, rồi mới verify (không hỏi lại "có cần kiểm contrast không"):

| # | Variable | Nội dung |
|---|---|---|
| 1 | Primary color scale | ramp 50→950, bậc 500 = `Brand/Default` |
| 2 | On-primary / Foreground | tính từ nền thực tế, không mặc định trắng |
| 3 | Text on brand | nền solid + nền brand-soft |
| 4 | Icon on brand | icon chức năng trên nền brand |
| 5 | Border on brand | viền focus/outline/button outline |
| 6 | Button foreground + background | cả 5 state: Default · Hover · Active · Focus · Disabled |
| 7 | Hover / Active / Focus / Disabled | mỗi state một cặp đã kiểm, không tái dùng state khác |
| 8 | Semantic liên quan | `Brand/Subtle`, `Brand/Muted`, `Alert/*` nếu brand trùng nghĩa |

Kiểm trên **3 nhóm nền** (Light · Dark · Brand) và cho **text · icon · border · button · input · badge · tabs · interactive**.

Ngưỡng: theo §3 của `references/contrast-adaptive-color.md` (WCAG 2.2 AA) — không chép lại bảng ở đây.

Thứ tự sửa khi fail: **variable/alias → component → instance**. Không hardcode hex vào instance, không tạo variable trùng chức năng.

Nếu màu Primary không đủ tương phản: ưu tiên tìm shade khác trong scale → nếu chưa có thì bổ sung variable trong đúng collection → **giữ nguyên màu brand gốc**, không đổi nhận diện thương hiệu chỉ để đạt contrast.

Bảng báo cáo bắt buộc:

| Background | Foreground | Contrast Ratio | Expected Ratio | Result |
|---|---|---|---|---|
| | | | | |

---

### 4.5 Quét màu thương hiệu cũ (bắt buộc)

Sau khi map màu, quét toàn bộ `Themes` tìm giá trị **không thuộc ramp nào trong `Colors`** — đây là dấu vết brand cũ còn sót trong semantic token (đã gặp: Dark của Segment chứa `#FDBD06` của brand vàng cũ, trong khi UI đã chuyển xanh).

```js
// use_figma — liệt kê semantic token có value không alias primitive
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const themes = cols.find(c => /themes|color system/i.test(c.name));
const bad = [];
for (const v of vars.filter(v => v.variableCollectionId === themes.id && v.resolvedType === 'COLOR')) {
  for (const [modeId, val] of Object.entries(v.valuesByMode)) {
    if (val && val.type !== 'VARIABLE_ALIAS') bad.push({ name: v.name, modeId, value: val });
  }
}
return bad;
```

Mọi hit → repoint về primitive đúng, không chỉ ghi chú. Không xoá token đang được dùng; nếu token là bản trùng vai trò thì giữ 1, alias cái còn lại, deprecate cái kia.

## 5. Mapping Typography

1. **Giữ vai trò, đổi family.** Các bậc `Title/*`, `Body/*`, `Caption`, `Button` giữ nguyên tên; chỉ đổi font family/weight và line-height nếu cần.
2. **Giữ tỉ lệ scale**, trừ khi design direction yêu cầu khác — nếu đổi, ghi rõ tỉ lệ mới (ví dụ 1.2 → 1.25) và lý do.
3. **Line-height theo công thức** của `ds-typography` — không chọn cảm tính; size lẻ phải quy về bậc gần nhất hoặc thêm bậc có lý do.
4. **Tiếng Việt:** kiểm tra dấu (ă, â, ê, ô, ơ, ư, đ) ở **mọi** weight sẽ dùng; font thiếu glyph → loại.
5. **Fallback** phải khai báo (font hệ thống) để tránh layout nhảy khi thiếu font.

| Text style gốc | Role | Font mới | Size | Line-height | Weight | Ghi chú |
|---|---|---|---|---|---|---|
| `Title/title-md` | Tiêu đề khối | | | | | |
| `Body/body-S 500` | Nội dung phụ | | | | | |
| `caption` | Nhãn nhỏ | | | | | |

Sau khi map: **100% text style gốc phải có style đích tương ứng** (giữ tên) — nếu tên đổi, ghi bảng alias để không gãy tham chiếu.

---

## 6. Mapping Light / Dark Theme

1. Mỗi semantic phải có **2 value** (light + dark). Thiếu → ghi vào danh sách thiếu, không để mặc định.
2. Dark **không phải đảo màu**: nền là neutral tối có sắc độ, surface sáng hơn nền một bậc, brand giảm bão hoà ~10–20% nếu chói.
3. Shadow/elevation: dark dùng viền hoặc surface sáng hơn thay vì bóng đen.
4. Ảnh/illustration: cần bộ riêng cho dark khi ảnh chiếm > 20% diện tích màn hình **hoặc** ảnh có nền trắng/hình khối tối (sẽ "đục lỗ" trên nền tối); ảnh chụp thật không nền thì giữ nguyên, chỉ cần overlay/viền khi đặt trên surface tối.
5. Kiểm contrast **trên từng mode** (Light, Dark, và nền brand) — không suy ra từ light.
6. Công thức suy value dark: `ds-dark-mode`. Ma trận 3 nền + 5 state + adaptive color: `references/contrast-adaptive-color.md`. Không lặp lại công thức/ngưỡng ở đây.

Bảng chốt:

| Semantic | Light | Dark | Contrast light | Contrast dark | Contrast brand | Đạt |
|---|---|---|---|---|---|---|
| `Background/Page` | | | — | — | — | |
| `Text/Primary` | | | | | | |

---

## 7. Phân loại Component: Inherit · Restyle · Extend · Create

Phân loại **từng component set**, không phân loại theo màn hình.

| Loại | Điều kiện | Cách làm | Dấu hiệu sai |
|---|---|---|---|
| **Inherit** | Anatomy + variant + hành vi dùng được nguyên; khác biệt chỉ ở token | Instance từ library gốc, đổi theme/token ở project scope | Tạo bản copy "cho chắc" |
| **Restyle** | Cùng anatomy/variant, chỉ khác style (màu, typography, radius, mật độ) | Override token/style; nếu phải sửa cấu trúc → chuyển Extend | Sửa layer con trực tiếp trong instance |
| **Extend** | Cần thêm variant/size/prop nhưng vẫn là họ đó | Bản local dựa trên component gốc, ghi rõ `base: <id>` + delta | Nhân bản rồi đổi tên mới |
| **Create** | Không có thành phần tương đương chức năng | Tạo mới theo `ds-component-builder` | Tạo mới khi thư viện đã có (nghiêm cấm) |

**Bắt buộc với `Create`:** ghi 3 dòng bằng chứng — (1) đã tìm theo chức năng ở những page nào, (2) component gần nhất và vì sao không dùng được, (3) màn hình nào cần. Không có 3 dòng này → coi như vi phạm.

Bảng phân loại:

| Component | Node ID gốc | Số variant | Loại | Việc phải làm | Màn hình dùng |
|---|---|---|---|---|---|
| `Components/Button` | | | Restyle | Đổi fill/text/border theo brand | |
| `Table/Cell` | | | Inherit | Không đổi | |
| `Segment` | | | Create | DS gốc là FRAME, không instantiate được | |

---

## 8. Triển khai Project Design System

### 8.1 Vị trí & cấu trúc

```
design-systems/
├─ registry.md                     ← thêm 1 dòng cho DS mới (status: active)
└─ projects/<slug>/
   ├─ profile.md                   ← nguồn sự thật của DS dự án (không phải Brand Profile)
   ├─ tokens/
   │   ├─ color-mapping.md         ← bảng mapping semantic → primitive → hex
   │   ├─ typography-mapping.md
   │   └─ theming.md               ← light/dark, mode nào áp cho frame nào
   ├─ components/
   │   ├─ inventory.md             ← bảng Inherit/Restyle/Extend/Create
   │   └─ <component>.md           ← chỉ ghi delta so với DS gốc
   └─ qa/
      └─ rebrand-report-YYYY-MM-DD.md
```

> Brand input **không** đặt trong `design-systems/`: nó là `projects/<slug>/brand-guideline.md` (copy từ `projects/_template/brand-guideline.md`).

**Không** tạo `projects/<slug>/design-system/` (bản sao DS bị cấm).

Nội dung tối thiểu của từng file:

| File | Trường bắt buộc |
|---|---|
| `profile.md` (DS) | `derived_from: my-design-system` · file key Figma · số collection / variable / text style / component set · phần kế thừa · phần tạo mới · ngày rebrand · người thực hiện |
| `tokens/theming.md` | Mode nào áp light/dark · collection nào theo font family · frame/màn hình bị ảnh hưởng khi đổi token |
| `components/inventory.md` | Bảng ở §7 + cột `status` (`todo` / `done`) để theo dõi tiến độ |

### 8.2 Thứ tự ghi

1. (Đọc, không ghi) `projects/<slug>/brand-guideline.md` → chốt direction theo §2, §3.
2. `tokens/color-mapping.md`, `typography-mapping.md`, `theming.md` (từ §4–6).
3. Tạo/thay variable & text style **trong file Figma của dự án** theo `ds-token-builder` (alias 2 lớp, mode light/dark).
4. `components/inventory.md` (từ §7) rồi mới dựng component theo `ds-component-builder` / ghi delta.
5. `profile.md` — tổng hợp: DS nguồn, phiên bản, số token/style/component, phần kế thừa, phần tạo mới.
6. `registry.md` — thêm entry `status: active`, ghi rõ `derived_from: my-design-system`.

### 8.3 Quy tắc ghi đè

- File Figma dự án được **tạo variable/text style riêng** (không sửa library nguồn).
- Component Inherit: instance trỏ library nguồn; ghi rõ trong `profile.md` là "phụ thuộc library gốc".
- Component Restyle/Extend/Create: đặt trong page component của file dự án, tên giữ nguyên họ gốc + hậu tố `· <Brand>` nếu cần phân biệt.
- Không trộn token của hai hệ trong cùng một frame.

---

## 9. Kiểm tra Figma Component Instance

Kiểm tra bằng API, không bằng mắt:

```js
const page = figma.currentPage;
const instances = page.findAll(n => n.type === 'INSTANCE');
const bySet = {};
instances.forEach(i => {
  const mc = i.mainComponent;
  const key = mc && mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent.name : (mc ? mc.name : '?');
  bySet[key] = (bySet[key] || 0) + 1;
});
const detached = page.findAll(n => n.type === 'FRAME' && n.name.includes('Button')); // heuristic, xác nhận tay
```

Checklist:

- [ ] **% instance / tổng node khối UI** ≥ 60% ở màn hình dày component. *"Node khối UI"* = tổng node con của frame màn hình, **trừ** `TEXT`, `VECTOR`, `LINE` và lớp trang trí (grid, divider, overlay); tính trên 3–5 màn hình đại diện chứ không tính cả file.
- [ ] Mọi instance Inherit vẫn trỏ `mainComponent` của library gốc (không bị detach).
- [ ] Instance Restyle **không** có override layer con ngoài phạm vi cho phép (màu/text/border).
- [ ] Không có frame đặt tên giống component (`Button`, `Tab`) nhưng là FRAME — dấu hiệu vẽ lại tay.
- [ ] Component `Create` mới có mặt trong `components/inventory.md` và có màn hình dùng thật.
- [ ] Đếm theo set: `Table/Cell ×36`, `Tab ×6`… khớp với bảng inventory.

---

## 10. Kiểm tra Token & Visual Consistency

Đo bằng số, ghi vào `qa/rebrand-report-*.md`:

| Chỉ số | Ngưỡng | Cách đo |
|---|---|---|
| Semantic token đã map | 100% | đếm bảng mapping vs audit §1 |
| Text có `textStyleId` | 100% | `findAll(TEXT).filter(t => !t.textStyleId)` |
| Fill/stroke bind variable | ≥ 95% (trừ ảnh/vector chart) | quét `fills`/`strokes`, tìm `{type:'SOLID'}` không có `boundVariables.color` |
| Hex cứng trong màn hình dự án | 0 | cùng phép quét trên |
| Contrast text | pass 100% cặp thực dùng trên 3 nhóm nền × 5 state | tính theo WCAG 2.2 AA (`references/contrast-adaptive-color.md`) |
| Foreground trên nền brand | 100% tính từ nền thực tế | có bảng Background/Foreground/Ratio, không mặc định trắng |
| Instance / node | ≥ 60% | §9 |
| Component dùng lại từ DS gốc | ≥ 70% tổng instance | `mainComponent` thuộc library nguồn |
| Text style lệch bậc (size ngoài scale) | 0 | so danh sách size dùng với bảng typography |

Ngoài số liệu, kiểm **visual consistency** trên 3–5 màn hình đại diện (một màn danh sách, một form, một chi tiết, một trạng thái rỗng, một dark mode): cùng cấp bậc tiêu đề, cùng mật độ, cùng bo góc, cùng cách dùng màu nhấn.

Sai lệch phải ghi **nguyên nhân** (token thiếu / component thiếu / người dựng override tay), không chỉ ghi "chưa đạt".

---

## 11. Báo cáo & nghiệm thu

### 11.1 Mẫu báo cáo

```
Rebrand: <tên dự án> · DS nguồn my-design-system → design-systems/projects/<slug>/
Direction: <1 câu> · Brand color <hex> · Font <family>
Token: <n> semantic map 100%? <có/không> · Thêm <n> primitive brand ramp · <n> text style
Component: Inherit <n> · Restyle <n> · Extend <n> · Create <n> (kèm bằng chứng)
Figma: <n> instance (<x>% từ library gốc) · <n> text có style (<x>%) · <n> hex cứng
Contrast: light <pass/fail> · dark <pass/fail> · brand background <pass/fail> · fail còn lại <n> (kèm bảng Background/Foreground/Ratio)
QA: <chỉ số chưa đạt + nguyên nhân>
Chưa giải quyết: <danh sách>
```

### 11.2 Điều kiện nghiệm thu (đủ mới báo xong)

- [ ] Đã đọc `projects/<slug>/brand-guideline.md` (trạng thái `Đã duyệt`); 3 file `tokens/*` + `components/inventory.md` + `profile.md` (DS) đã ghi.
- [ ] `registry.md` có entry DS dự án `status: active`, `derived_from: my-design-system`.
- [ ] 100% semantic token có value light + dark; 100% text style gốc có style đích.
- [ ] Đã chạy **Adaptive Color** (§4.4): 8 nhóm variable cập nhật, contrast đo trên 3 nhóm nền × 5 state, có bảng Background/Foreground/Ratio; 0 cặp fail chưa giải thích.
- [ ] Đã quét màu brand cũ (§4.5): 0 semantic token chứa hex ngoài ramp `Colors`.
- [ ] Mọi component `Create` có bằng chứng "không có tương đương".
- [ ] Số liệu QA ở §10 đã đo và ghi, kèm nguyên nhân cho mục chưa đạt.
- [ ] **Không** file nào trong `design-systems/my-design-system/` bị sửa (đối chiếu git status / hash).
- [ ] Không có DS dự án khác bị ghi đè.

### 11.3 Bàn giao

- Cho `ui-designer`: token + component được phép dùng, kèm 1 ví dụ màn hình.
- Cho `qa-ux-ui-audit`: bảng QA + ngưỡng để review lại.
- Cho `ui-design-system` (agent): danh sách delta để bảo trì về sau.

---

## Phối hợp skill (không lặp nội dung)

| Giai đoạn | Skill | Lấy gì |
|---|---|---|
| §1 Audit, §4–6 mapping, tạo variable/text style, mode | `ds-token-builder` | Kiến trúc 4 collection, alias, rebind, verify |
| §5 số đo typography | `ds-typography` | Bậc size, công thức line-height, tracking |
| §6 dark mode | `ds-dark-mode` | Công thức suy value dark, ngưỡng contrast |
| §4.4 contrast + adaptive color | `references/contrast-adaptive-color.md` | Ma trận 3 nền, danh sách variable phải cập nhật, variable-first |
| §7–8 dựng/sửa component, variant, property | `ds-component-builder` | Anatomy, variant, auto layout, validate |
| Tài liệu trang component | `ds-component-documentation` | Template doc + luật cho AI |
| Sau rebrand, dựng màn hình | `figma-designer` | Luật thi công Figma |
| Chọn skill đúng việc | `design-router` | Bản đồ định tuyến |

## Lỗi thường gặp (tránh)

1. **Đổi tên semantic** theo brand (`Text/Primary` → `Text/BrandInk`) → gãy toàn bộ tham chiếu, mất khả năng so sánh với DS gốc.
2. **Gán brand color cho mọi thứ** (nền, viền, chữ, icon) → mất phân cấp; brand chỉ nên là nhấn.
3. **Copy nguyên DS gốc** sang thư mục dự án rồi sửa → hai nguồn sự thật, trôi phiên bản.
4. **Tạo component mới** vì không tìm thấy theo tên chính xác (xem `design-router`: tìm theo **chức năng**, không theo tên).
5. **Dark mode = đảo màu** → mất sắc độ, chói, sai contrast.
6. **Báo xong bằng ảnh chụp** — không có số liệu token/instance/contrast thì chưa nghiệm thu được.
