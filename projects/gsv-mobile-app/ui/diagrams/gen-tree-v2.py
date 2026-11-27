#!/usr/bin/env python3
"""Sitemap tree — bản đọc/kiểm (indent tree + badge theo loại node).

Vì sao kiểu này: mọi case đều có mặt (tab · tab con · màn · tab trong màn ·
filter · section · link chéo), độ sâu không giới hạn, và sửa chỉ cần sửa file txt.

    python3 gen-tree-v2.py sitemap-bac-si.txt
"""
import json, os, sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
S = 2

PAPER = "#FBFAF8"
INK = "#17140F"
BODY = "#6E6860"
MUTED = "#9A948B"
HAIR = "#E7E3DC"
HAIR2 = "#EFECE6"
BAND = "#FFFFFF"
BAND_LINE = "#E8E4DD"
CHIP = "#F3F0EA"
CHIP_TX = "#7C766D"

KIND = {
    "tabcon": ("Tab con", "#ECE8E1", "#5F5A53"),
    "man": ("Màn", "#17140F", "#F7F4EF"),
    "tabman": ("Tab trong màn", "#F1EDE5", "#6E6860"),
    "filter": ("Filter", "#FBFAF8", "#8E887F"),
    "section": ("Section", None, "#9A948B"),
    "link": ("↗ Link chéo", None, "#8A847B"),
}

W = 1800
PADX = 60
BANDW = W - 2 * PADX
ROW = 30
IND = 26
CHIPW = 46
KIND_X = BANDW - 168      # badge phải
LEV_X = BANDW - 250       # cột cấp
PERM_X = BANDW - 22       # quyền phải


def fonts():
    reg = "/System/Library/Fonts/Supplemental/Arial.ttf"
    bold = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
    mono = "/System/Library/Fonts/Menlo.ttc" if os.path.exists("/System/Library/Fonts/Menlo.ttc") else reg
    c = {}

    def f(kind, size):
        k = (kind, size)
        if k not in c:
            p = {"r": reg, "b": bold, "m": mono}[kind]
            c[k] = ImageFont.truetype(p, int(size * S), index=0) if p.endswith(".ttc") else ImageFont.truetype(p, int(size * S))
        return c[k]

    return f


F = fonts()


def parse(path):
    roots, stack = [], []   # stack: (depth, node)
    for raw in open(path, encoding="utf-8"):
        line = raw.rstrip("\n")
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        depth = (len(line) - len(line.lstrip(" "))) // 2
        parts = [p.strip() for p in line.strip().split("|")]
        name = parts[0]
        kind = parts[1] if len(parts) > 1 else "man"
        note = parts[2] if len(parts) > 2 else ""
        code, title = "", name
        if " · " in name:
            code, title = name.split(" · ", 1)
        node = {"code": code, "name": title, "kind": kind, "note": note, "depth": depth, "kids": []}
        if depth == 0:
            roots.append(node)
            stack = [node]
        else:
            while stack and stack[-1]["depth"] >= depth:
                stack.pop()
            if not stack:
                roots.append(node)
                stack = [node]
            else:
                stack[-1]["kids"].append(node)
                stack.append(node)
    return roots


def find_level(note):
    import re
    m = re.search(r"cấp (\d)", note)
    return m.group(1) if m else ""


def find_perm(note):
    for tok in [t.strip() for t in note.split("·")]:
        if tok in ("R", "W", "RW"):
            return tok
    return ""


def strip_perm(note):
    import re
    out = []
    for t in note.split("·"):
        t = t.strip()
        if not t or t in ("R", "W", "RW") or re.fullmatch(r"cấp \d", t):
            continue
        out.append(t)
    return " · ".join(out)


def layout(roots):
    rows = []
    y = 0
    for tab in roots:
        band = {"tab": tab, "y": y}
        y += 46                                    # header band
        walk(tab["kids"], 1, y, rows, band)
        y = band["bottom"] + 22
        band["h"] = band["bottom"] - band["y"]
        band.pop("bottom", None)
        rows.append(("band", band))
    return [r for r in rows], y


def walk(kids, depth, y0, out, band):
    y = y0
    for i, nd in enumerate(kids):
        out.append(("row", {"node": nd, "depth": depth, "y": y,
                            "last": i == len(kids) - 1}))
        y += ROW
        if nd["kids"]:
            y = walk(nd["kids"], depth + 1, y, out, band)
    band["bottom"] = y + 8
    return y


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "sitemap-bac-si.txt")
    roots = parse(path)
    rows, body_h = layout(roots)

    TOP = 196
    H_ = TOP + body_h + 74
    img = Image.new("RGB", (W * S, H_ * S), PAPER)
    d = ImageDraw.Draw(img)

    def T(x, y, s, kind, size, color):
        d.text((x * S, y * S), s, font=F(kind, size), fill=color)

    def TW(s, kind, size):
        return d.textlength(s, font=F(kind, size)) / S

    def R(x, y, w, h, r, fill, line=None, lw=1):
        d.rounded_rectangle([x * S, y * S, (x + w) * S, (y + h) * S], radius=r * S,
                            fill=fill, outline=line, width=lw if line else 0)

    def L(x1, y1, x2, y2, color, w=1):
        d.line([x1 * S, y1 * S, x2 * S, y2 * S], fill=color, width=max(1, int(w * S)))

    def clip(s, maxw, kind="r", size=10.5):
        if TW(s, kind, size) <= maxw:
            return s
        while s and TW(s + "…", kind, size) > maxw:
            s = s[:-1]
        return s + "…"

    # ---- đầu trang ----
    T(PADX, 48, "Sitemap Bác sĩ", "b", 30, INK)
    n_man = sum(1 for r in rows if r[0] == "row" and r[1]["node"]["kind"] == "man")
    n_tabman = sum(1 for r in rows if r[0] == "row" and r[1]["node"]["kind"] == "tabman")
    n_tabcon = sum(1 for r in rows if r[0] == "row" and r[1]["node"]["kind"] == "tabcon")
    n_filter = sum(1 for r in rows if r[0] == "row" and r[1]["node"]["kind"] == "filter")
    lv = {}
    for k, it in rows:
        if k == "row":
            L_ = find_level(it["node"]["note"])
            if L_:
                lv[L_] = lv.get(L_, 0) + 1
    lv_s = " · ".join(f"cấp {a} = {lv[a]}" for a in sorted(lv))
    T(PADX, 96, f"4 tab · {n_man} màn thật · {n_tabman} tab trong màn · {n_tabcon} tab con · "
                f"{n_filter} filter · {lv_s} · nguồn ux/sitemap-by-role.md §1", "r", 12, BODY)
    L(PADX, 138, W - PADX, 138, HAIR)

    # legend
    lx = PADX
    for kind in ("man", "tabman", "tabcon", "filter", "section", "link"):
        label, bg, tx = KIND[kind]
        wlab = TW(label, "r", 9.5) + 12
        R(lx, 152, wlab, 17, 5, bg if bg else PAPER, None if bg else HAIR2)
        T(lx + 6, 155.5, label, "r", 9.5, tx)
        lx += wlab + 8

    # ---- thân ----
    for kind, item in rows:
        if kind != "band":
            continue
        b = item
        by = TOP + b["y"]
        R(PADX, by, BANDW, b["h"], 14, BAND, BAND_LINE)
        tab = b["tab"]
        T(PADX + 20, by + 14, tab["name"], "b", 15.5, INK)
        cw = TW(tab["note"], "r", 10.5)
        T(PADX + BANDW - 22 - cw, by + 18, tab["note"], "r", 10.5, MUTED)
        bw = TW("Tab", "r", 9.5) + 12
        R(PADX + 20 + TW(tab["name"], "b", 15.5) + 10, by + 15, bw, 17, 5, "#17140F")
        T(PADX + 20 + TW(tab["name"], "b", 15.5) + 16, by + 18.5, "Tab", "r", 9.5, "#F7F4EF")
        L(PADX + 20, by + 38, PADX + BANDW - 20, by + 38, HAIR2)

    # guides + elbow + nội dung
    for kind, item in rows:
        if kind != "row":
            continue
        nd, dep, ry, last = item["node"], item["depth"], TOP + item["y"], item["last"]
        x0 = PADX + 20 + (dep - 1) * IND
        cy = ry + ROW / 2
        # guide dọc của cấp hiện tại
        gx = x0 + 6
        if not last:
            L(gx, cy, gx, ry + ROW, HAIR2, 1)
        L(x0, ry, x0, cy, HAIR2, 1)
        # elbow
        L(x0, cy, x0 + 6, cy, HAIR2, 1)

        cx = x0 + 16
        label, bg, tx = KIND[nd["kind"]]
        if nd["code"]:
            R(cx, ry + 7, CHIPW, 16, 4, CHIP)
            T(cx + 5, ry + 10, nd["code"], "m", 9, CHIP_TX)
            cx += CHIPW + 8
        name_size = 12.5 if nd["kind"] in ("man",) else 12
        name_bold = nd["kind"] == "man"
        T(cx, ry + 8, nd["name"], "b" if name_bold else "r", name_size,
          INK if nd["kind"] == "man" else (BODY if nd["kind"] != "section" else "#8A847B"))
        nx = cx + TW(nd["name"], "b" if name_bold else "r", name_size) + 10
        note = strip_perm(nd["note"])
        if note:
            avail = (PADX + KIND_X) - nx - 12
            if avail > 40:
                T(nx, ry + 9, clip(note, avail), "r", 10.5, MUTED)

        # badge loại
        if bg:
            wl = TW(label, "r", 9) + 12
            R(PADX + KIND_X - wl, ry + 7, wl, 16, 4, bg, None if bg != PAPER else HAIR2)
            T(PADX + KIND_X - wl + 6, ry + 10, label, "r", 9, tx)
        else:
            wl = TW(label, "r", 9)
            T(PADX + KIND_X - wl, ry + 10, label, "r", 9, tx)

        lev = find_level(nd["note"])
        if lev:
            lw = TW(lev, "m", 9.5)
            T(PADX + LEV_X - lw, ry + 10, lev, "m", 9.5, MUTED)

        perm = find_perm(nd["note"])
        if perm:
            pw = TW(perm, "m", 9.5)
            T(PADX + PERM_X - pw, ry + 10, perm, "m", 9.5, INK if perm != "R" else MUTED)

    # ---- chân ----
    fy = TOP + body_h + 16
    L(PADX, fy, W - PADX, fy, HAIR)
    T(PADX, fy + 14, "Cấp: tab = cấp 1 · màn gốc của tab/tab con = cấp 2 · chi tiết = cấp 3 · "
                     "detail của detail = cấp 4. Tab trong màn KHÔNG phải màn, filter/section "
                     "KHÔNG phải màn → không đếm vào số màn.", "r", 10.5, MUTED)

    n_cells = export_drawio(rows, os.path.join(HERE, "sitemap-bac-si.drawio"), TOP)
    out = os.path.join(HERE, "sitemap-tree.png")
    img.resize((W, H_), Image.LANCZOS).save(out)
    print(json.dumps({"file": out, "size": [W, H_], "rows": sum(1 for k, _ in rows if k == "row"),
                      "man": n_man, "tabman": n_tabman, "tabcon": n_tabcon, "filter": n_filter,
                      "drawio": "sitemap-bac-si.drawio", "cells": n_cells},
                     ensure_ascii=False))



# ---------------- xuất Draw.io (.drawio / mxGraph XML) ----------------
TOP_DEFAULT = 196
KIND_STYLE = {
    # màn thật: có frame riêng → hộp viền liền
    "man": "rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#C9C4BB;"
           "fontColor=#17140F;fontSize=12;fontStyle=1;align=left;spacingLeft=10;arcSize=14;",
    # tab trong màn: KHÔNG có frame riêng → viền đứt
    "tabman": "rounded=1;whiteSpace=wrap;html=1;fillColor=#FDFCFA;strokeColor=#CFCAC2;"
              "dashed=1;fontColor=#4A453E;fontSize=11;align=left;spacingLeft=10;arcSize=14;",
    # tab con: điều hướng, không phải màn → nền xám nhạt
    "tabcon": "rounded=1;whiteSpace=wrap;html=1;fillColor=#F1EDE6;strokeColor=#E2DDD4;"
              "fontColor=#5F5A53;fontSize=11;fontStyle=1;align=left;spacingLeft=10;arcSize=14;",
    # filter: state trong màn → viên thuốc
    "filter": "rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#DDD8CE;"
              "fontColor=#6E6860;fontSize=10;align=center;arcSize=50;",
    # section: không phải node điều hướng → không khung
    "section": "text;html=1;align=left;verticalAlign=middle;fontColor=#8A847B;fontSize=10;",
    "link": "rounded=1;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#B7B1A8;dashed=1;"
            "fontColor=#6E6860;fontSize=10;align=left;spacingLeft=10;arcSize=14;",
}


def xml_escape(s):
    return (s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
             .replace('"', "&quot;"))


def export_drawio(rows, out_path, top=TOP_DEFAULT, title="Sitemap Bác sĩ"):
    from html import escape as html_escape
    cells = []
    nid = [0]

    def newid():
        nid[0] += 1
        return "c%d" % nid[0]

    def value(nd):
        # dựng HTML thô, escape 1 lần ở cuối (đúng cách draw.io lưu value)
        code = ("<font color='#9A948B' face='Menlo'>" + nd["code"] + "</font>&nbsp; ") if nd["code"] else ""
        note = strip_perm(nd["note"])
        tail = ("&nbsp; <font color='#9A948B'>" + note + "</font>") if note else ""
        return html_escape(code + nd["name"] + tail, quote=True)

    ids = {}
    containers = []
    for kind, item in rows:
        if kind != "band":
            continue
        b = item
        cid = newid()
        tab = b["tab"]
        containers.append((cid, tab, b))
        cells.append(
            f'<mxCell id="{cid}" value="{xml_escape(tab["name"])} · {xml_escape(tab["note"])}" '
            f'style="rounded=1;whiteSpace=wrap;html=1;container=1;collapsible=0;fillColor=#FFFFFF;'
            f'strokeColor=#E8E4DD;verticalAlign=top;align=left;spacingLeft=16;spacingTop=10;'
            f'fontSize=15;fontStyle=1;fontColor=#17140F;arcSize=6;" vertex="1" parent="1">'
            f'<mxGeometry x="{PADX}" y="{top + b["y"]}" width="{BANDW}" height="{b["h"]}" as="geometry"/></mxCell>')

    # node con: toạ độ tương đối trong container
    def band_of_row(y):
        for c, tab, b in containers:
            if b["y"] <= y <= b["y"] + b["h"]:
                return c, tab["name"]
        return containers[0][0], containers[0][1]["name"]

    parent_of = {}
    for kind, item in rows:
        if kind != "row":
            continue
        nd = item["node"]
        cid = newid()
        ids[id(nd)] = cid
        cont_id, tab_name = band_of_row(item["y"])
        cont = next(c for c in containers if c[0] == cont_id)
        bx, by = PADX, top + cont[2]["y"]
        dep = item["depth"]
        ax = PADX + 20 + (dep - 1) * IND
        w = BANDW - (ax - PADX) - 20
        h = 26 if nd["kind"] != "section" else 20
        if nd["kind"] == "filter":
            w = 108
        cells.append(
            f'<mxCell id="{cid}" value="{value(nd)}" style="{KIND_STYLE.get(nd["kind"], KIND_STYLE["man"])}" '
            f'vertex="1" parent="{cont[0]}">'
            f'<mxGeometry x="{ax - bx}" y="{item["y"] - cont[2]["y"] + 2}" width="{w}" height="{h}" as="geometry"/>'
            f'</mxCell>')

    # cạnh cha → con (draw.io tự route lại khi kéo)
    def edges(kids, parent_cell):
        for nd in kids:
            cid = ids.get(id(nd))
            if cid and parent_cell:
                dashed = nd["kind"] == "link"
                cells.append(
                    f'<mxCell id="{newid()}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;'
                    f'strokeColor={"#B7B1A8" if dashed else "#CFCAC2"};'
                    f'{"dashed=1;" if dashed else ""}endArrow=block;endSize=4;'
                    f'exitX=0.5;exitY=1;entryX=0;entryY=0.5;" edge="1" '
                    f'parent="1" source="{parent_cell}" target="{cid}">'
                    f'<mxGeometry relative="1" as="geometry"/></mxCell>')
            edges(nd["kids"], cid)

    for _, tab, _b in containers:
        cont_id = next(c[0] for c in containers if c[1] is tab)
        edges(tab["kids"], cont_id)

    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<mxfile host="app.diagrams.net" modified="2026-11-27T00:00:00.000Z" agent="pm-orchestrator" '
           'version="24.0.0" type="device">\n'
           f'  <diagram id="sitemap" name="{xml_escape(title)}">\n'
           f'    <mxGraphModel dx="1400" dy="900" grid="1" gridSize="8" guides="1" tooltips="1" '
           f'connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1850" '
           f'pageHeight="2100" '
           'math="0" shadow="0">\n'
           '      <root>\n        <mxCell id="0"/>\n        <mxCell id="1" parent="0"/>\n')
    xml += "\n".join("        " + c for c in cells)
    xml += '\n      </root>\n    </mxGraphModel>\n  </diagram>\n</mxfile>\n'
    open(out_path, "w", encoding="utf-8").write(xml)
    return len(cells)


if __name__ == "__main__":
    main()
