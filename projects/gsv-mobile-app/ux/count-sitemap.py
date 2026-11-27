#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
count-sitemap.py — đếm số liệu sitemap GSV Mobile App theo mô hình `tab → tab con → detail`.

Chạy:
    python3 projects/gsv-mobile-app/ux/count-sitemap.py

Đọc (chỉ đọc):
  1. ux/sitemap-by-role.md
     · §0  Auth shell            — bảng 8 cột, `Loại = Màn`, `Cấp = —`
     · §1–§6 (mỗi role)          — bảng 8 cột `| Tab | Mã | Tên | Loại | Cấp | Cha | Quyền | Ghi chú |`
                                    `Loại` ∈ Màn · Tab trong màn · Filter · Link chéo
                                    (§1 có thêm 1 bảng Filter, cùng 8 cột)
     · §7  Khách hàng (Patient)  — bảng 5 cột `| Tab | Mã | Tên | Quyền | Ghi chú |`
     · `## 0b.` KHÔNG khớp regex `^## (\\d+)\\.` ⇒ bảng §0b (Trang chủ 3 khối) bị bỏ qua,
       đúng ý: section/shortcut **không phải màn, không đếm**
  2. ux/IA-Architecture.md §4.2 (Staff) + §5.2 (Patient) — CHỈ để đối chiếu mã

Ba loại (QĐ-4, 26/11/2026):
  Màn            — có mã + frame riêng  → tính vào `mã` VÀ `màn thật`
  Tab trong màn  — `S-21a…S-21h`, 1 frame `S-21` → chỉ tính vào `mã`
  Filter         — state trong `S-30`   → không có mã, không tính
  Link chéo      — dòng `Cấp = —`       → không đếm

Khối `KIỂM TRA (EXPECTED)` cuối output so từng con số với hằng số EXPECT;
lệch ⇒ script exit code 1. Sửa tài liệu mà không sửa script = đỏ, không được bỏ qua.
"""

import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITEMAP_MD = HERE / "sitemap-by-role.md"
IA_MD = HERE / "IA-Architecture.md"

ID_RE = re.compile(r"^[SP]-\d{2}[a-h]?$")
SECTION_RE = re.compile(r"^## (\d+)\.\s+(.+)$")

KINDS = ("Màn", "Tab trong màn", "Filter", "Link chéo")
LEVELS = ("2", "3", "4")

AUTH_ROLE = "Auth shell"
PATIENT_ROLE = "Khách hàng (Patient App)"
ROLE_ORDER = ["Bác sĩ", "Hotline / Lễ tân", "Kế toán", "Dược sỹ", "Marketing", "Admin chi nhánh"]

# 7 module = 7 nhãn tab cấp 1 khác nhau, gộp 6 role (M1).
MODULE_ORDER = ["Trang chủ", "Khách hàng", "Khám bệnh", "CSKH", "Thu phí", "Kho", "Tài khoản"]

# Khoá = giá trị cột `Tab` nguyên văn (`Tab › Tab con`).
# `Vận hành` là tab NHÓM của Admin (D3) — 4 tab con của nó đổ về module đã có,
# nên KHÔNG sinh module mới và KHÔNG xuất hiện như một khoá module.
TAB_TO_MODULE = {
    "Trang chủ": "Trang chủ",
    "Tài khoản": "Tài khoản",
    "Khách hàng › Danh sách": "Khách hàng",
    "Khách hàng › Lịch hẹn": "Khách hàng",
    "Khám bệnh › Lịch khám": "Khám bệnh",
    "Khám bệnh › DS chờ khám": "Khám bệnh",
    "Khám bệnh › Đơn thuốc": "Khám bệnh",
    "CSKH › Việc": "CSKH",
    "CSKH › Khiếu nại": "CSKH",
    "CSKH › Sau điều trị": "CSKH",
    "CSKH › Sinh nhật": "CSKH",
    "CSKH › Khách không đến": "CSKH",
    "Thu phí › Cần thu": "Thu phí",
    "Thu phí › Doanh thu": "Thu phí",
    "Kho › Tồn kho": "Kho",
    "Kho › Đơn thuốc": "Kho",
    "Vận hành › Khách hàng": "Khách hàng",
    "Vận hành › Lịch hẹn": "Khách hàng",
    "Vận hành › Cần thu": "Thu phí",
    "Vận hành › Doanh thu": "Thu phí",
}

# Số chốt 27/11/2026 (bản 4 — QĐ #5 Admin thu về brief + QĐ #6 thêm S-64).
# Mọi con số trong ux/sitemap-metrics.md phải bằng khối này.
EXPECT = {
    "M1": 7,
    "M2_code": 43,
    "M2_frame": 35,
    "M2c": 29,
    "M2d_code": 72,
    "M2d_frame": 64,
    "M3_shared": 5,
    "M3_total": 7,
    "M3b_shared": 31,
    "M3b_total": 37,
    "auth_rows": 6,
    "role_rows": 129,
    "perm_rows": 135,
    "role_frames": 89,
    "filters": 3,
    "sub_rows": 40,
    "cross_rows": 1,
}

WIDTH = 74


def rule(title):
    """Dòng tiêu đề mục trong output."""
    return ("-- " + title + " ").ljust(WIDTH, "-")


def read(path):
    if not path.exists():
        sys.exit("THIEU NGUON: %s" % path)
    return path.read_text(encoding="utf-8")


def id_key(sid):
    m = re.match(r"^([SP])-(\d{2})([a-h]?)$", sid)
    return (m.group(1), int(m.group(2)), m.group(3))


def top_tab(tab):
    """`Khám bệnh › DS chờ khám` → `Khám bệnh`."""
    return tab.split(" › ")[0].strip()


def sub_tab(tab):
    """`Khám bệnh › DS chờ khám` → `DS chờ khám`; tab không có tab con → None."""
    parts = tab.split(" › ")
    return parts[1].strip() if len(parts) > 1 else None


def tab_label(tab):
    if tab.startswith("—"):
        return "Auth" if "auth" in tab else "Ngoài tab"
    return tab


def parse_sections(text):
    """→ (dict role → [row], list thứ tự mục).

    row = {tab, id, name, kind, lvl, note}
      kind: "Màn" | "Tab trong màn" | "Filter" | "Link chéo"
      lvl : 2 | 3 | 4 | None
    """
    rows, order, cur = {}, [], None
    for line in text.splitlines():
        m = SECTION_RE.match(line)
        if m:
            n, title = m.group(1), m.group(2)
            cur = AUTH_ROLE if n == "0" else title.split(" — ")[0].strip()
            rows[cur] = []
            order.append(cur)
            continue
        if line.startswith("## "):
            cur = None
            continue
        if cur is None or not line.strip().startswith("|"):
            continue

        cells = [c.strip() for c in line.strip().strip("|").split("|")]

        # §7 Patient — bảng 5 cột, mọi dòng là 1 màn
        if len(cells) == 5:
            if not ID_RE.match(cells[1]):
                continue
            rows[cur].append({"tab": cells[0], "id": cells[1], "name": cells[2],
                              "kind": "Màn", "lvl": None, "note": cells[4]})
            continue

        # §0–§6 — bảng 8 cột có cột `Loại`
        if len(cells) != 8 or cells[3] not in KINDS:
            continue
        kind = cells[3]
        lvl = int(cells[4]) if cells[4] in LEVELS else None
        if kind == "Filter":
            rows[cur].append({"tab": cells[0], "id": None, "name": cells[2],
                              "kind": kind, "lvl": None, "note": cells[7]})
            continue
        if not ID_RE.match(cells[1]):
            continue
        rows[cur].append({"tab": cells[0], "id": cells[1], "name": cells[2],
                          "kind": kind, "lvl": lvl, "note": cells[7]})
    return rows, order


def parse_ia_inventory(text):
    """Mã khai báo ở §4.2 (Staff) + §5.2 (Patient) — chỉ để đối chiếu."""
    inv, section = {}, None
    for line in text.splitlines():
        if re.match(r"^### 4\.2 ", line):
            section = "Staff"
            continue
        if re.match(r"^### 5\.2 ", line):
            section = "Patient"
            continue
        if re.match(r"^### ", line):
            section = None
            continue
        if section is None or not line.strip().startswith("|"):
            continue
        cells = [c.strip().strip("*").strip() for c in line.strip().strip("|").split("|")]
        if not cells or not ID_RE.match(cells[0]):
            continue
        inv[cells[0]] = section
    return inv


def summarize(rows, track_modules=True):
    """→ dict số liệu của 1 role."""
    seen, codes, screens, subs, tabcons, tabs, links = {}, [], [], [], [], [], 0
    filters = 0
    for r in rows:
        if r["kind"] == "Filter":
            filters += 1
            continue
        if r["kind"] == "Link chéo":
            links += 1
            continue
        sid = r["id"]
        if not sid or sid in seen:
            continue
        seen[sid] = r
        codes.append(sid)
        if r["kind"] == "Tab trong màn":
            subs.append(sid)
        else:
            screens.append(sid)
        top = top_tab(r["tab"])
        label = ("Auth" if "auth" in top
                 else "Ngoài tab" if top.startswith("—") else top)
        if label not in tabs:
            tabs.append(label)
        sub = sub_tab(r["tab"])
        if sub and (top, sub) not in tabcons:
            tabcons.append((top, sub))

    levels = {2: 0, 3: 0, 4: 0}
    for sid in codes:
        lv = seen[sid]["lvl"]
        if lv in levels:
            levels[lv] += 1

    defaults = [sid for sid in codes if "tab con mặc định" in (seen[sid]["note"] or "")]

    mods = []
    if track_modules:
        for sid in codes:
            tab = seen[sid]["tab"]
            if tab.startswith("—"):
                continue
            mod = TAB_TO_MODULE.get(tab) or TAB_TO_MODULE.get(top_tab(tab))
            if mod is None:
                unknown_tabs.append(tab)
            elif mod not in mods:
                mods.append(mod)

    return {
        "rows": rows, "seen": seen, "codes": codes, "screens": screens,
        "subs": subs, "tabcons": tabcons, "tabs": tabs,
        "tab_count": len([t for t in tabs if t not in ("Auth", "Ngoài tab")]),
        "filters": filters, "links": links, "levels": levels,
        "defaults": defaults, "modules": mods,
    }


unknown_tabs = []


def main():
    smap_text = read(SITEMAP_MD)
    ia_text = read(IA_MD)

    roles, order = parse_sections(smap_text)
    for r in ROLE_ORDER + [AUTH_ROLE, PATIENT_ROLE]:
        if r not in roles:
            sys.exit("THIEU muc trong %s: %s" % (SITEMAP_MD.name, r))

    inv = parse_ia_inventory(ia_text)

    per_role = {r: summarize(roles[r]) for r in ROLE_ORDER}
    auth = summarize(roles[AUTH_ROLE])
    patient = summarize(roles[PATIENT_ROLE], track_modules=False)

    auth_ids = sorted(auth["codes"], key=id_key)
    role_ids = list(dict.fromkeys(i for r in ROLE_ORDER for i in per_role[r]["codes"]))
    sub_ids = sorted({i for r in ROLE_ORDER for i in per_role[r]["subs"]}, key=id_key)
    role_frames = [i for i in role_ids if i not in set(sub_ids)]
    patient_ids = patient["codes"]

    role_rows = sum(len(per_role[r]["codes"]) for r in ROLE_ORDER)
    role_frame_rows = sum(len(per_role[r]["screens"]) for r in ROLE_ORDER)
    sub_rows = sum(len(per_role[r]["subs"]) for r in ROLE_ORDER)
    total_filters = sum(per_role[r]["filters"] for r in ROLE_ORDER)
    cross_rows = sum(per_role[r]["links"] for r in ROLE_ORDER) + patient["links"]

    module_roles = {m: [] for m in MODULE_ORDER}
    for r in ROLE_ORDER:
        for m in per_role[r]["modules"]:
            module_roles[m].append(r)
    offtab = [r for r in ROLE_ORDER if "Ngoài tab" in per_role[r]["tabs"]]

    code_roles = {}
    for r in ROLE_ORDER:
        for i in per_role[r]["codes"]:
            code_roles.setdefault(i, []).append(r)
    shared_codes = sorted([i for i in code_roles if len(code_roles[i]) >= 2], key=id_key)
    solo_codes = sorted([i for i in code_roles if len(code_roles[i]) == 1], key=id_key)
    shared_modules = [m for m in MODULE_ORDER if len(module_roles[m]) >= 2]

    staff_codes = auth_ids + [i for i in role_ids if i not in set(auth_ids)]
    staff_frames = len(auth_ids) + len(role_frames)

    # --- number block
    num = {
        "M1": len(MODULE_ORDER),
        "M2_code": len(staff_codes),
        "M2_frame": staff_frames,
        "M2c": len(patient_ids),
        "M2d_code": len(staff_codes) + len(patient_ids),
        "M2d_frame": staff_frames + len(patient_ids),
        "M3_shared": len(shared_modules),
        "M3_total": len(MODULE_ORDER),
        "M3b_shared": len(shared_codes),
        "M3b_total": len(code_roles),
        "auth_rows": len(auth_ids),
        "role_rows": role_rows,
        "perm_rows": len(auth_ids) + role_rows,
        "role_frames": role_frame_rows,
        "filters": total_filters,
        "sub_rows": sub_rows,
        "cross_rows": cross_rows,
    }

    P = print
    P("=" * WIDTH)
    P("SITEMAP METRICS · GSV Mobile App")
    P("nguồn: ux/sitemap-by-role.md + ux/IA-Architecture.md (§4.2 + §5.2)")
    P("mô hình: tab → tab con → detail (QĐ-4) · 3 loại: Màn · Tab trong màn · Filter")
    P("=" * WIDTH)
    P("mục role parse được: %d — %s" % (len(order), ", ".join(order)))
    P("mã khai báo trong IA (§4.2 + §5.2): %d" % len(inv))
    P("tab không map được vào 7 module: %s"
      % (", ".join(sorted(set(unknown_tabs))) if unknown_tabs else "(không có)"))

    # ---------- M1
    P("")
    P(rule("M1 · MODULE CHỨC NĂNG"))
    P("M1 = %d" % len(MODULE_ORDER))
    for i, m in enumerate(MODULE_ORDER, 1):
        P("  %d. %-14s %d role: %s" % (i, m, len(module_roles[m]), ", ".join(module_roles[m])))
    P("loại trừ: `— (auth)` %d mã · `— (ngoài tab)` %d role: %s"
      % (len(auth_ids), len(offtab), ", ".join(offtab)))
    P("`Vận hành` (Admin) = tab NHÓM — 4 tab con đổ về module đã có ⇒ KHÔNG sinh module mới")
    P("nhãn đã gộp: `Kho` (cũ `Cảnh báo kho`, D3) · `Khách hàng` (cũ `Tiếp đón`)")

    # ---------- M2
    P("")
    P(rule("M2 · SỐ MÀN HÌNH (mã vs màn thật)"))
    P("M2 (Staff App) = %d mã · %d màn thật (frame riêng)" % (len(staff_codes), staff_frames))
    P("  auth shell       %2d mã · %2d màn thật: %s"
      % (len(auth_ids), len(auth_ids), ", ".join(auth_ids)))
    P("  role             %2d mã · %2d màn thật (union 6 role)"
      % (len(role_ids), len(role_frames)))
    if sub_ids:
        P("  tab trong màn    %2d mã (%s…%s) — KHÔNG phải màn, không frame"
          % (len(sub_ids), sub_ids[0], sub_ids[-1]))
    P("  filter           %2d state trong S-30 (Chờ khám · Đang khám · Đã khám) — không mã, không tính"
      % total_filters)
    P("M2 (Patient App) = %d mã · %d màn thật" % (len(patient_ids), len(patient_ids)))
    P("M2 (2 app)       = %d mã · %d màn thật"
      % (len(staff_codes) + len(patient_ids), staff_frames + len(patient_ids)))
    P("dòng phân quyền  = %d (%d auth + %d dòng role; dòng link chéo KHÔNG tính)"
      % (len(auth_ids) + role_rows, len(auth_ids), role_rows))
    P("màn thật theo role = %d (%s = %d mã role − %d dòng tab trong màn)"
      % (role_frame_rows, "+".join(str(len(per_role[r]["screens"])) for r in ROLE_ORDER),
         role_rows, sub_rows))

    # ---------- theo vai trò
    P("")
    P(rule("SỐ THEO VAI TRÒ (mã · màn thật · tab · tab con · filter · cấp)"))
    for r in ROLE_ORDER:
        d = per_role[r]
        P("%-18s %2d mã · %2d màn thật · %d tab · %2d tab con · %d filter · cấp 2/3/4 = %d/%d/%d"
          % (r, len(d["codes"]), len(d["screens"]), d["tab_count"], len(d["tabcons"]),
             d["filters"], d["levels"][2], d["levels"][3], d["levels"][4]))
    P("%-18s %3d mã (không gồm auth) · union %d mã · %d màn thật · %d dòng tab trong màn"
      % ("tổng dòng role", role_rows, len(role_ids), len(role_frames), sub_rows))
    P("filter chỉ đếm 1 lần ở §1 (Bác sĩ) — Admin **không còn** `S-30` sau QĐ #5 nên filter của `S-30` chỉ thuộc Bác sĩ")
    P("dòng `Loại = Link chéo` = %d (%s) — KHÔNG đếm; bảng `## Link chéo` trong md là mô tả"
      % (cross_rows, " · ".join("%s/%s" % (r, x["id"]) for r in ROLE_ORDER
                                for x in per_role[r]["rows"] if x["kind"] == "Link chéo")))

    # ---------- M2b
    P("")
    P(rule("M2b · FRAME CẦN DỰNG"))
    P("M2b = %d frame = %d màn nghiệp vụ + %d auth"
      % (staff_frames, len(role_frames), len(auth_ids)))
    P("  không vẽ frame cho: tab bottom nav (cấp 1) · tab con (chỉ là segmented trong frame cha)")
    P("  không vẽ frame cho: %s (%d tab trong màn của `S-21`)" % (", ".join(sub_ids), len(sub_ids)))

    # ---------- M3
    P("")
    P(rule("M3 · MODULE DÙNG CHUNG"))
    for m in MODULE_ORDER:
        P("%-14s %d role · %s" % (m, len(module_roles[m]), ", ".join(module_roles[m])))
    P("SỐ MODULE DÙNG CHUNG = %d / %d" % (len(shared_modules), len(MODULE_ORDER)))
    P("SỐ MÃ DÙNG CHUNG    = %d / %d mã role (+ %d auth = %d / %d)"
      % (len(shared_codes), len(code_roles), len(auth_ids),
         len(shared_codes) + len(auth_ids), len(code_roles) + len(auth_ids)))
    P("mã chỉ 1 role: %s"
      % (", ".join("%s (%s)" % (i, code_roles[i][0]) for i in solo_codes) or "(không có)"))
    P("chi tiết: %s" % ", ".join("%s(%d)" % (i, len(code_roles[i])) for i in shared_codes))

    # ---------- độ sâu
    P("")
    P(rule("ĐỘ SÂU (ux-sitemap: tối đa 3 tầng)"))
    max_lvl = max([lv for r in ROLE_ORDER for lv, n in per_role[r]["levels"].items() if n],
                  default=0)
    deepest = sorted({x["id"] for r in ROLE_ORDER for x in per_role[r]["rows"]
                      if x["lvl"] == max_lvl and x["kind"] == "Màn"}, key=id_key)
    P("cấp sâu nhất = %d — VƯỢT ngưỡng 3 tầng ⇒ ghi nhận XĐ-31 (không tự sửa)" % max_lvl)
    P("  màn cấp %d: %s (+ %d tab trong màn `S-21a…h`)" % (max_lvl, ", ".join(deepest), len(sub_ids)))
    P("tab con / role: %s" % " · ".join("%s %d" % (r, len(per_role[r]["tabcons"]))
                                        for r in ROLE_ORDER))
    over = []
    for r in ROLE_ORDER:
        counts = {}
        for top, _sub in per_role[r]["tabcons"]:
            counts[top] = counts.get(top, 0) + 1
        for top, n in counts.items():
            if n > 4:
                over.append("%s/%s %d" % (r, top, n))
    P("tab có > 4 tab con: %s ⇒ XĐ-31" % (", ".join(over) or "(không có)"))
    P("chuỗi sâu nhất có bằng chứng: S-30 → S-31 → S-32 (cấp 2 → 3 → 4)")

    # ---------- patient
    P("")
    P(rule("PHỤ LỤC · PATIENT APP"))
    p_tabs, p_groups = [], {}
    for row in patient["rows"]:
        if not row["id"]:
            continue
        t = tab_label(row["tab"])
        if t not in p_groups:
            p_groups[t] = []
            p_tabs.append(t)
        p_groups[t].append(row)
    for t in p_tabs:
        P("  %-14s %2d màn" % ("Auth" if t == "Auth" else t, len(p_groups[t])))
    P("Patient: %d tab bottom nav + auth shell · %d màn"
      % (len([t for t in p_tabs if t not in ("Auth", "Ngoài tab")]), len(patient_ids)))

    # ---------- EXPECTED
    P("")
    P(rule("KIỂM TRA (EXPECTED)"))
    P("M1 %d · M2 %d/%d · M2b %d · M2c %d · M2d %d/%d · M3 %d/%d · M3b %d/%d"
      % (num["M1"], num["M2_code"], num["M2_frame"], num["M2_frame"], num["M2c"],
         num["M2d_code"], num["M2d_frame"], num["M3_shared"], num["M3_total"],
         num["M3b_shared"], num["M3b_total"]))
    P("dòng role %d (+%d auth = %d) · màn thật role %d · filter %d · dòng tab trong màn %d · link chéo %d"
      % (num["role_rows"], num["auth_rows"], num["perm_rows"], num["role_frames"],
         num["filters"], num["sub_rows"], num["cross_rows"]))

    bad = [(k, num[k], v) for k, v in EXPECT.items() if num[k] != v]
    if bad:
        for k, got, want in bad:
            P("  ✗ %-12s script %s · chốt %s" % (k, got, want))
        P("KẾT LUẬN: LỆCH %d con số — tài liệu hoặc script đã bị sửa, xem lại trước khi dùng."
          % len(bad))
        return 1
    P("KẾT LUẬN: ✓ khớp toàn bộ %d con số đã chốt." % len(EXPECT))
    return 0


if __name__ == "__main__":
    sys.exit(main())
