#!/usr/bin/env python3
"""Sitemap diagram planner — cây text → toạ độ cột/hàng + JS dựng trong Figma.

Vì sao có script này: mọi lỗi khi vẽ sitemap trên Figma đều là lỗi hình học
(cột lệch, node chồng, line không thẳng). Tính hết ở đây rồi mới đẩy lên Figma
1 lần — không đo–sửa vòng lặp trong canvas.

    python3 sitemap_plan.py tree.txt --check
    python3 sitemap_plan.py tree.txt --js build.js --json plan.json \
        --space 10230:49229 --screen 10230:49162 --proto-conn 10230:49180 \
        --tag 2062:42 --lead 10230:49227

DSL (1 dòng 1 node, thụt lề 2 dấu cách = 1 cấp):

    <Tên> | <kind> | <ghi chú> | <type>
    S-31 · Ca khám | man | cấp 3 · RW | Detail

type (nhãn phân loại in trên tag của Screen — BẮT BUỘC với kind `man`):
  Main    màn chính (màn chính dưới bottom nav / dashboard gốc)
  List    màn danh sách (danh sách, worklist, đơn đã kê, cài đặt…)
  Detail  màn chi tiết (hồ sơ, ca khám, form, xem chi tiết)
  Login   màn đăng nhập (1 điểm vào)
  Section tab / khối nội dung nằm trong màn Main hoặc Detail
  Dialog · Toast · Popup  lớp phủ — note thêm khi làm kỹ

kind: login · tab · tabcon · man · tabman · filter · section · dialog · toast · popup · link
  - login    : màn đăng nhập, 1 điểm vào duy nhất → cột 0; con của nó = main screen
  - tab      : main screen = cấp 1 (màn chính dưới bottom nav) → cột 1
  - tabcon   : tab con, không phải màn       → cột 2
  - man      : màn thật, cột = "cấp N" + 1 (cấp 2 → cột 3)
  - tabman   : tab nằm trong màn             → cột theo "cấp N"
  - filter   : state của màn → chip ngay dưới màn cha
  - section  : khối trong màn → chip ngay dưới màn cha
  - dialog · toast · popup : lớp phủ trong màn → chip ngay dưới màn cha
  - link     : link chéo, KHÔNG tạo node — nối tới node có mã trong tên (nét đứt)

Quy tắc hình học (đổi bằng cờ nếu file khác):
  cột X = 16 · 470 · 926 · 1382 · 1838 (thêm cột thì nới đều 456)
  Screen 344×58, bước dọc 88, header cột ở y 20, TOP 60
  con đầu tiên của tab/tabcon NẰM CÙNG HÀNG với cha (line đầu tiên đi thẳng)
  mỗi nhánh (tab) cách nhánh sau 2 hàng trống
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
W = 344
H = 58
PITCH = 88
TOP = 60
COL_GAP = 456          # bước cột; cột 0 bắt đầu ở X0
X0 = 16
LANE_GAP = 3           # nhánh sau bắt đầu ở max_row + LANE_GAP
PAD_RIGHT = 40
PAD_BOTTOM = 46
HEADER_Y = 20
HEADERS = ["Login", "Cấp 1 · Main", "Cấp 2 · List", "Cấp 3 · Detail",
           "Cấp 4 · Tab / Detail"]
LEGEND = ("Main = màn chính dưới bottom nav (tab = 1 node, không tạo màn trùng tên) · "
          "List = màn danh sách · Detail = màn chi tiết · Tab = tab trong màn · "
          "Dialog · Toast · Popup = lớp phủ (ghi khi làm kỹ) · chip = filter / section · nét đứt = link chéo")

# nhãn hợp lệ
TYPES = {"main": "Main", "list": "List", "detail": "Detail", "login": "Login",
         "section": "Section", "dialog": "Dialog", "toast": "Toast", "popup": "Popup"}
CHIP_KINDS = ("filter", "section", "dialog", "toast", "popup")


# ---------------------------------------------------------------- parse
def parse(path):
    roots, stack = [], []
    for ln, raw in enumerate(open(path, encoding="utf-8"), 1):
        line = raw.rstrip("\n")
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        depth = (len(line) - len(line.lstrip(" "))) // 2
        parts = [p.strip() for p in line.strip().split("|")]
        if len(parts) < 2:
            sys.exit(f"{path}:{ln}: thiếu '| <kind> |' → {line.strip()}")
        name, kind = parts[0], parts[1]
        note = parts[2] if len(parts) > 2 else ""
        raw_type = parts[3] if len(parts) > 3 else ""
        code, title = ("", name)
        if " · " in name:
            code, title = name.split(" · ", 1)
        node = {"code": code, "label": name, "title": title, "kind": kind,
                "note": note, "depth": depth, "kids": [], "line": ln}
        node["type"] = norm_type(node, raw_type, path, ln)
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


def norm_type(n, raw, path, ln):
    """Chuẩn hoá nhãn phân loại; suy ra từ kind nếu để trống."""
    raw = (raw or "").strip()
    if raw:
        if raw.lower() not in TYPES:
            sys.exit(f"{path}:{ln}: type lạ '{raw}' — dùng: {', '.join(sorted(set(TYPES.values())))}")
        return TYPES[raw.lower()]
    default = {"login": "Login", "tab": "Main", "tabcon": "Section", "tabman": "Section"}
    if n["kind"] in default:
        return default[n["kind"]]
    if n["kind"] == "man":
        sys.exit(f"{path}:{ln}: kind 'man' phải ghi type (Main / List / Detail) → {n['label']}")
    if n["kind"] == "tab":
        return "Main"
    return ""


def level_of(n):
    m = re.search(r"cấp\s*(\d)", n["note"])
    if m:
        return int(m.group(1))
    return None


# ---------------------------------------------------------------- layout
def col_of(n, parent_col):
    if n["kind"] == "login":
        return 0
    if n["kind"] == "tab":
        return 1                      # main screen = cấp 1, ngay sau Login
    if n["kind"] == "tabcon":
        return parent_col + 1
    if n["kind"] in ("man", "tabman"):
        lv = level_of(n)              # cột = đúng số cấp trong ghi chú (cấp 2 → cột 2)
        return lv if lv else parent_col + 1
    return parent_col + 1


def walk(parent, parent_row, parent_col, lane, nodes, chips, edges, cursor):
    """Con đầu tiên đi CÙNG HÀNG với cha → line đầu tiên luôn thẳng."""
    first = True
    for ch in parent["kids"]:
        if ch["kind"] in CHIP_KINDS:
            chips.append({"label": ch["label"], "parent": parent["code"] or parent["title"],
                          "col": parent_col, "row": parent_row + 1, "_lane": lane})
            continue
        if ch["kind"] == "link":
            e = {"from": parent["code"] or parent["title"],
                 "to": ch["code"] or ch["title"], "dashed": True,
                 "note": ch["note"]}
            mm = re.search(r"magnet\s+([A-Z]+)\s*>\s*([A-Z]+)", ch["note"] or "")
            if mm:
                e["m1"], e["m2"] = mm.group(1), mm.group(2)
            if "external" in (ch["note"] or "").lower():
                e["external"] = True      # đích nằm ngoài cây của role → không vẽ, chỉ ghi chú
            edges.append(e)
            continue
        r = parent_row if first else cursor
        col = col_of(ch, parent_col)
        nodes.append({"code": ch["code"], "label": ch["label"], "kind": ch["kind"],
                      "type": ch["type"], "note": ch["note"], "row": r, "col": col,
                      "_lane": lane})
        edges.append({"from": parent["code"] or parent["title"],
                      "to": ch["code"] or ch["title"], "dashed": False})
        cursor = max(cursor, r + 1)
        cursor = walk(ch, r, col, lane, nodes, chips, edges, cursor)
        first = False
    return cursor


def layout(roots):
    nodes, chips, edges = [], [], []
    logins, lanes = [], []
    for r in roots:
        if r["kind"] == "login":
            logins.append(r)
            lanes.extend(r["kids"])          # main screen = con của Login
        else:
            lanes.append(r)

    cursor = 0
    for root in lanes:                        # mỗi main screen = 1 nhánh
        lane = id(root)
        r0 = cursor
        nodes.append({"code": root["code"], "label": root["label"], "kind": root["kind"],
                      "type": root["type"], "note": root["note"], "row": r0, "col": 1,
                      "_lane": lane})
        cursor = walk(root, r0, 1, lane, nodes, chips, edges, r0 + 1)
        lane_max = max([n["row"] for n in nodes if n["_lane"] == lane] +
                       [c["row"] for c in chips if c["_lane"] == lane] + [r0])
        cursor = lane_max + LANE_GAP

    # Login: 1 điểm vào, cùng hàng với main screen đầu → line đầu tiên đi thẳng
    for lg in logins:
        row = 0
        if lg["kids"]:
            key = lg["kids"][0]["code"] or lg["kids"][0]["label"]
            hit = next((n for n in nodes if (n["code"] or n["label"]) == key), None)
            if hit:
                row = hit["row"]
        nodes.append({"code": lg["code"], "label": lg["label"], "kind": "login",
                      "type": "Login", "note": lg["note"], "row": row, "col": 0,
                      "_lane": id(lg)})
        for kid in lg["kids"]:
            edges.append({"from": lg["code"] or lg["label"],
                          "to": kid["code"] or kid["label"], "dashed": False})
    return nodes, chips, edges


# ---------------------------------------------------------------- validate
def assign_xy(nodes, chips):
    for n in nodes:
        n["x"] = X0 + n["col"] * COL_GAP
        n["y"] = TOP + n["row"] * PITCH
        n["w"], n["h"] = W, H

    groups = {}
    for c in chips:
        groups.setdefault((c["col"], c["row"]), []).append(c)
    node_rects = [(n["x"], n["y"], n["x"] + n["w"], n["y"] + n["h"]) for n in nodes]
    for (col, row), group in groups.items():
        x = X0 + col * COL_GAP
        for i, c in enumerate(group):
            c["x"] = x + i * 110
            c["y"] = TOP + row * PITCH
            c["w"], c["h"] = 104, 24
        # đẩy chip xuống nếu đè màn khác trong cùng cột
        for _ in range(6):
            box = (x, group[0]["y"], x + len(group) * 110, group[0]["y"] + 24)
            if not any(intersects(box, nr) for nr in node_rects):
                break
            for c in group:
                c["y"] += PITCH
                c["row"] += 1
    return nodes, chips


def rects(nodes, chips):
    out = []
    for n in nodes:
        out.append(("node", n, (n["x"], n["y"], n["x"] + n["w"], n["y"] + n["h"])))
    for c in chips:
        out.append(("chip", c, (c["x"], c["y"], c["x"] + 110, c["y"] + 24)))
    return out


def intersects(a, b):
    return not (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1])


def check(nodes, chips, edges):
    errors = []
    seen = {}
    for n in nodes:
        k = (n["col"], n["row"])
        if k in seen:
            errors.append(f"node chồng: {seen[k]} và {n['label']} tại cột {k[0]} hàng {k[1]}")
        seen[k] = n["label"]
        if n["col"] < 0:
            errors.append(f"{n['label']}: không xác định được cột (thiếu 'cấp N')")
    keys = {n["code"] or n["label"] for n in nodes}
    for e in edges:
        if e["from"] not in keys:
            errors.append(f"edge từ node lạ: {e['from']}")
        if e["to"] not in keys and not e.get("external"):
            errors.append(f"edge tới node lạ: {e['to']} (link chéo phải trỏ tới mã có thật, "
                          f"hoặc ghi 'external' nếu đích ngoài cây role)")
    rs = rects(nodes, chips)
    for i in range(len(rs)):
        for j in range(i + 1, len(rs)):
            if i != j and intersects(rs[i][2], rs[j][2]):
                errors.append(f"đè nhau: {rs[i][1].get('label')} × {rs[j][1].get('label')}")
    return errors


def counts(nodes):
    c = {}
    for n in nodes:
        c[n["kind"]] = c.get(n["kind"], 0) + 1
    by_lvl = {}
    for n in nodes:
        m = re.search(r"cấp\s*(\d)", n["note"])
        if m:
            by_lvl[m.group(1)] = by_lvl.get(m.group(1), 0) + 1
    return c, by_lvl


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("tree")
    ap.add_argument("--check", action="store_true", help="chỉ in số liệu + lỗi")
    ap.add_argument("--js", help="ghi file JS dán vào use_figma")
    ap.add_argument("--json", help="ghi plan.json")
    ap.add_argument("--space"), ap.add_argument("--screen")
    ap.add_argument("--proto-conn"), ap.add_argument("--tag"), ap.add_argument("--lead")
    ap.add_argument("--lead-text", default="")
    a = ap.parse_args()

    nodes, chips, edges = layout(parse(a.tree))
    assign_xy(nodes, chips)
    errs = check(nodes, chips, edges)
    ext = [e for e in edges if e.get("external")]
    edges = [e for e in edges if not e.get("external")]      # nét đứt ngoài cây: không vẽ

    ncol = max([n["col"] for n in nodes] + [0]) + 1
    max_row = max([n["row"] for n in nodes] + [c["row"] for c in chips] + [0])
    space_w = X0 + (ncol - 1) * COL_GAP + W + PAD_RIGHT
    space_h = TOP + (max_row + 1) * PITCH + PAD_BOTTOM
    plan = {
        "space": {"w": space_w, "h": space_h, "cols": ncol, "rows": max_row + 1},
        "nodes": nodes, "chips": chips, "edges": edges, "external": ext,
        "headers": [{"label": t, "x": X0 + i * COL_GAP, "y": HEADER_Y}
                    for i, t in enumerate(HEADERS[:ncol])],
        "legend": LEGEND,
    }
    for n in plan["nodes"]:
        n.pop("_lane", None)
    for c in plan["chips"]:
        c.pop("_lane", None); c.pop("_lane_row", None)
    c, lv = counts(nodes)
    by_type = {}
    for n in nodes:
        by_type[n["type"]] = by_type.get(n["type"], 0) + 1
    summary = {"nodes": len(nodes), "edges": len(edges), "chips": len(chips),
               "external": len(ext),
               "types": by_type, "kinds": c, "levels": lv,
               "space": [space_w, space_h], "cols": ncol, "rows": max_row + 1,
               "errors": errs}

    if a.js:
        tpl = open(os.path.join(HERE, "..", "references", "builder.js"), encoding="utf-8").read()
        out = (tpl.replace("__SPACE__", a.space or "__SPACE__")
                  .replace("__SCREEN__", a.screen or "__SCREEN__")
                  .replace("__PROTO__", a.proto_conn or "__PROTO__")
                  .replace("__TAG__", a.tag or "__TAG__")
                  .replace("__LEAD__", a.lead or "__LEAD__")
                  .replace("__LEADTEXT__", (a.lead_text or "").replace('"', '\\"'))
                  .replace("__PLAN__", json.dumps(plan, ensure_ascii=False)))
        open(a.js, "w", encoding="utf-8").write(out)
        summary["js"] = a.js
    if a.json:
        json.dump(plan, open(a.json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        summary["json"] = a.json
    print(json.dumps(summary, ensure_ascii=False, indent=1))
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
