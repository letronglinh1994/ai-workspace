#!/usr/bin/env python3
"""Sơ đồ sitemap — bản thiết kế tay (không dùng khung thẻ mặc định).

Nguyên tắc thị giác:
- 1 màu nhấn duy nhất: thẻ cấp 1 là khối mực đậm, cấp 2/3 là giấy trắng có viền mảnh
  → phân cấp bằng ĐỘ ĐẬM, không bằng màu mè.
- Mọi đường nối là elbow bán kính 10, đầu nối có chấm 2.5px.
- Lưới 8px, nhịp dòng 8/12/16.
- Nhãn cột là chữ nhỏ in hoa giãn cách, có đường kẻ mảnh — không dùng khung.

Chạy: python3 gen-design.py bac-si
Ra:  design.png (2x → 1x), design.svg (chỉ khung, dùng khi cần vector)
"""
import importlib.util, json, os, sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
S = 2  # vẽ 2x rồi hạ mẫu cho nét chữ mượt

# ---------- bảng màu ----------
PAPER = "#FBFAF8"
INK = "#16130F"
INK_SOFT = "#26221D"
BODY = "#6E6860"
MUTED = "#9A948B"
HAIR = "#E7E3DC"
HAIR_SOFT = "#F2EFEA"
CARD = "#FFFFFF"
CARD_LINE = "#E5E1DA"
DARK_TXT = "#F5F2ED"
DARK_SUB = "#A8A29A"
PILL_L = "#F1EEE9"
PILL_L_TX = "#8A847B"
PILL_D = "#2C2822"
PILL_D_TX = "#A8A29A"

LAT = {1: 0, 2: 32, 3: 56}
WCOL = {1: 318, 2: 272, 3: 244}
COL_GAP = 40
PADX = 80
HDR_H = 96


def load_data(role):
    spec = importlib.util.spec_from_file_location("gt", os.path.join(HERE, "gen-tree.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m.TREES[role]


def fonts():
    reg = "/System/Library/Fonts/Supplemental/Arial.ttf"
    bold = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
    mono = None
    for c in ["/System/Library/Fonts/Menlo.ttc", "/System/Library/Fonts/Supplemental/Courier New.ttf"]:
        if os.path.exists(c):
            mono = c
            break
    cache = {}

    def f(kind, size):
        k = (kind, size)
        if k in cache:
            return cache[k]
        path = {"r": reg, "b": bold, "m": mono or reg}[kind]
        fnt = ImageFont.truetype(path, int(size * S), index=0) if path.endswith(".ttc") else ImageFont.truetype(path, int(size * S))
        cache[k] = fnt
        return fnt

    return f


def wrap(text, font, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if font.getlength(t) <= max_w * S:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines or [""]


def build(role):
    tree = load_data(role)
    items, cols = [], []
    n = len(tree["branches"])
    for bi, br in enumerate(tree["branches"]):
        col_slot = bi if bi <= 2 else bi + 1  # chèn 1 cột cho panel 8 tab sau Tiếp đón
        cx = PADX + col_slot * (WCOL[1] + COL_GAP)
        cols.append({"x": cx, "label": br["label"], "count": br["count"]})
        y = HDR_H + 24
        for i, nd in enumerate(br["nodes"]):
            lvl = 1 if i == 0 else 2
            items.append({"kind": "card", "level": lvl, "x": cx + LAT[lvl], "y": y,
                          "w": WCOL[lvl], "code": nd["code"], "name": nd["name"],
                          "desc": nd.get("desc", ""), "panel": nd.get("panel"),
                          "children": []})
            y += _h(nd, WCOL[lvl]) + 20
            for k in nd.get("children", []):
                lvl3 = 3
                items.append({"kind": "card", "level": lvl3, "x": cx + LAT[lvl3], "y": y,
                              "w": WCOL[lvl3], "code": k["code"], "name": k["name"],
                              "desc": k.get("desc", ""), "children": []})
                y += _h(k, WCOL[lvl3]) + 20
        cols[-1]["bottom"] = y - 20
    return tree, items, cols


def _h(nd, w):
    f = fonts()
    lines = wrap(nd.get("desc", ""), f("r", 11.5), w - 40)
    return 16 + 18 + len(lines) * 16 + 16


def main():
    role = sys.argv[1] if len(sys.argv) > 1 else "bac-si"
    tree, items, cols = build(role)
    f = fonts()

    # panel 8 tab: cột 4 (slot 3)
    panel_x = PADX + 3 * (WCOL[1] + COL_GAP)
    p_row = 30
    panel_h = 46 + p_row * len(tree["tabs"]) + 8
    s21 = next(i for i in items if i["code"] == "S-21")
    panel_y = s21["y"] + 8
    body_bottom = max(max(i["y"] + _h2(i) for i in items), panel_y + panel_h)
    # H = lề trên (title+lead+legend) + body + footer
    TOP = 172
    FOOT = 56
    W_ = 1950
    H_ = TOP + body_bottom + 40 + FOOT

    img = Image.new("RGB", (W_ * S, H_ * S), PAPER)
    d = ImageDraw.Draw(img)

    def T(x, y, s, kind, size, color, ls=0):
        if ls:
            cx = x
            for ch in s:
                d.text((cx * S, y * S), ch, font=f(kind, size), fill=color)
                cx += d.textlength(ch, font=f(kind, size)) / S + ls
        else:
            d.text((x * S, y * S), s, font=f(kind, size), fill=color)

    def R(x, y, w, h, r, fill, line=None):
        d.rounded_rectangle([x * S, y * S, (x + w) * S, (y + h) * S], radius=r * S,
                            fill=fill, outline=line, width=1 if line else 0)

    def L(x1, y1, x2, y2, color, w=1):
        d.line([x1 * S, y1 * S, x2 * S, y2 * S], fill=color, width=max(1, int(w * S)))

    # ---- đầu trang ----
    T(PADX, 56, tree["title"], "b", 30, INK)
    T(PADX, 104, tree["lead"], "r", 13, BODY)
    L(PADX, 148, W_ - PADX, 148, HAIR)

    # ---- legend ----
    lx = PADX
    for lvl, txt in [(1, "màn gốc của tab"), (2, "màn trong tab"), (3, "màn con")]:
        R(lx, 160, 20, 15, 4, PILL_L if lvl > 1 else PILL_D)
        T(lx + (4 if lvl > 1 else 4), 162.5, "C%d" % lvl, "m", 8.5,
          PILL_L_TX if lvl > 1 else PILL_D_TX)
        T(lx + 27, 161, txt, "r", 10.5, MUTED)
        lx += 27 + d.textlength(txt, font=f("r", 10.5)) / S + 26
    R(lx, 160, 20, 15, 4, "#EFE9E1")
    T(lx + 4, 162.5, "Tab", "m", 8.5, "#8A847B")
    T(lx + 27, 161, "tab trong màn S-21", "r", 10.5, MUTED)
    lx += 27 + d.textlength("tab trong màn S-21", font=f("r", 10.5)) / S + 26
    L(lx, 167.5, lx + 26, 167.5, "#CFCAC2", 1.25)
    d.ellipse([(lx + 26 - 2.5) * S, (167.5 - 2.5) * S, (lx + 26 + 2.5) * S, (167.5 + 2.5) * S], fill="#CFCAC2")
    T(lx + 34, 161, "quan hệ cha → con", "r", 10.5, MUTED)

    # ---- nhãn cột ----
    for c in cols:
        T(c["x"], TOP - 40, c["label"].upper(), "r", 10.5, "#8A847B", ls=0.9)
        tw = d.textlength(c["count"], font=f("r", 10))
        T(c["x"] + WCOL[1] - tw / S, TOP - 40, c["count"], "r", 10, "#B0AAA1")
        L(c["x"], TOP - 22, c["x"] + WCOL[1], TOP - 22, HAIR)

    # ---- đường nối (vẽ trước, dưới thẻ) ----
    def elbow(x0, y_top, yc, x_end):
        r = 10
        L(x0, y_top, x0, yc - r, "#CFCAC2", 1.25)
        d.arc([x0 * S, (yc - 2 * r) * S, (x0 + 2 * r) * S, yc * S], start=90, end=180,
              fill="#CFCAC2", width=int(1.25 * S))
        L(x0 + r, yc, x_end, yc, "#CFCAC2", 1.25)
        d.ellipse([(x_end - 2.5) * S, (yc - 2.5) * S, (x_end + 2.5) * S, (yc + 2.5) * S],
                  fill="#CFCAC2")

    by_code = {i["code"]: i for i in items}
    for it in items:
        kids = [c for c in items if c["y"] > it["y"] and abs(c["x"] - (it["x"] + 24)) < 40
                and c["code"][:4] == it["code"][:4] or False]
    # cha–con xác định theo thứ tự nhóm trong dữ liệu
    for br in tree["branches"]:
        for i, nd in enumerate(br["nodes"]):
            kids = nd.get("children", [])
            if not kids:
                continue
            p = by_code[nd["code"]]
            x0 = p["x"] + 24
            kk = [by_code[k["code"]] for k in kids]
            y_last = kk[-1]["y"] + _h2(kk[-1]) / 2
            L(x0, p["y"] + _h2(p) - 16, x0, y_last - 10, "#CFCAC2", 1.25)
            for k in kk:
                yc = k["y"] + _h2(k) / 2
                elbow(x0, yc - 10, yc, k["x"])
    # nối S-21 → panel
    x0 = s21["x"] + 24
    L(x0, s21["y"] + _h2(s21) - 16, s21["y"] + _h2(s21) - 16, s21["y"] + 8 + 20, "#CFCAC2", 1.25)
    elbow(x0, s21["y"] + 8 + 20, s21["y"] + 8 + 20, panel_x)
    # cột: nối cột 1 → cột 2 → ... ở đỉnh (dải ngang mảnh)

    # ---- thẻ ----
    for it in items:
        h = _h2(it)
        lvl = it["level"]
        if lvl == 1:
            R(it["x"], it["y"], it["w"], h, 14, INK)
            R(it["x"] + it["w"] - 30, it["y"] + 13, 20, 15, 4, PILL_D)
            T(it["x"] + it["w"] - 26, it["y"] + 15.5, "C1", "m", 8.5, PILL_D_TX)
            T(it["x"] + 16, it["y"] + 14, it["name"], "b", 15, DARK_TXT)
            yy = it["y"] + 38
            for ln in wrap(it["desc"], f("r", 11.5), it["w"] - 36):
                T(it["x"] + 16, yy, ln, "r", 11.5, DARK_SUB)
                yy += 16
            T(it["x"] + 16, it["y"] + h - 16, it["code"], "m", 8.5, "#6F6960")
        else:
            fill = CARD if lvl == 2 else "#FDFCFA"
            R(it["x"], it["y"], it["w"], h, 12, fill, CARD_LINE)
            R(it["x"] + it["w"] - 30, it["y"] + 13, 20, 15, 4, PILL_L)
            T(it["x"] + it["w"] - 26, it["y"] + 15.5, "C%d" % lvl, "m", 8.5, PILL_L_TX)
            T(it["x"] + 14, it["y"] + 13, it["name"], "b", 13.5, INK)
            yy = it["y"] + 35
            for ln in wrap(it["desc"], f("r", 11.5), it["w"] - 34):
                T(it["x"] + 14, yy, ln, "r", 11.5, BODY)
                yy += 16
            T(it["x"] + 14, it["y"] + h - 15, it["code"], "m", 8.5, MUTED)

    # ---- panel 8 tab ----
    R(panel_x, panel_y, 272, panel_h, 12, CARD, CARD_LINE)
    T(panel_x + 14, panel_y + 15, "8 tab trong màn", "b", 12, INK)
    R(panel_x + 272 - 34, panel_y + 13, 22, 15, 4, PILL_L)
    T(panel_x + 272 - 30, panel_y + 15.5, "Tab", "m", 8.5, PILL_L_TX)
    L(panel_x + 14, panel_y + 38, panel_x + 272 - 14, panel_y + 38, HAIR_SOFT)
    yy = panel_y + 46
    for i, (code, name) in enumerate(tree["tabs"]):
        T(panel_x + 14, yy + 4, code, "m", 9.5, MUTED)
        T(panel_x + 62, yy + 3, name, "r", 11.5, INK)
        if i < len(tree["tabs"]) - 1:
            L(panel_x + 14, yy + p_row - 2, panel_x + 272 - 14, yy + p_row - 2, HAIR_SOFT)
        yy += p_row

    # ---- chân ----
    fy = TOP + body_bottom + 40
    L(PADX, fy, W_ - PADX, fy, HAIR)
    T(PADX, fy + 16, "Nguồn ux/sitemap-by-role.md · 18 màn · 8 tab trong màn S-21 · 3 filter ở S-30 · "
                    "tab trong màn không tính là màn", "r", 10.5, MUTED)

    out = os.path.join(HERE, "design.png")
    img.resize((W_, H_), Image.LANCZOS).save(out)
    print(json.dumps({"file": out, "size": [W_, H_], "cards": len(items),
                      "screens": sum(1 for i in items if i["kind"] == "card")},
                     ensure_ascii=False))


def _h2(it):
    f = fonts()
    return 16 + 18 + len(wrap(it.get("desc", ""), f("r", 11.5), it["w"] - 40)) * 16 + 16


if __name__ == "__main__":
    main()
