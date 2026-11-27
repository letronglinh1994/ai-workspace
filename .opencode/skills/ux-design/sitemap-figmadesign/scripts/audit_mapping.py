#!/usr/bin/env python3
"""Audit mapping: cây DSL (nguồn dựng canvas) ⟷ bảng màn + bảng link chéo trong tài liệu UX.

Vì canvas được dựng 1:1 từ DSL (builder trả số liệu khớp plan), audit DSL ⟷ doc
= audit canvas ⟷ doc.

    python3 audit_mapping.py tree.txt --doc ux/sitemap-by-role.md --role 1 [--json]

Kiểm 5 thứ cho từng mã:
  1. mã có trong tài liệu nhưng không có trong cây (thiếu màn)
  2. mã có trong cây nhưng không có trong tài liệu (bịa mã)
  3. tên: tên màn trong tài liệu vs nhãn node
  4. cấp: cột trên sơ đồ vs cột `Cấp` của tài liệu
  5. cha: cạnh cha → con có đúng như cột `Cha` không
  + tab: tên tab con (vd. `Lịch khám`) có xuất hiện trên sơ đồ không (bẫy gộp tab làm mất nhãn tab)
  + link chéo: mọi dòng `Link chéo` của role phải có cạnh nét đứt đúng 2 đầu.

Exit 0 = PASS (0 lỗi, 0 cảnh báo), 1 = có lỗi/cảnh báo.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
DEVIATION_KINDS = ("LINK-PARENT", "LINK-EXTERNAL")   # deviation có khai `from-parent` trong DSL — không chặn gate
PLAN = os.path.join(HERE, "sitemap_plan.py")
CODE = re.compile(r"S-\d+[a-z]?")


def norm(s):
    s = s.replace("`", " ").replace("*", " ")
    s = re.sub(r"\bTab\b", " ", s)          # "Tab Đơn thuốc" → "Đơn thuốc"
    s = re.sub(r"\s+", " ", s).strip().lower()
    return s


def codes(s):
    return CODE.findall(s or "")


def section(text, role):
    """Cắt phần `## <role>.` … `## <role+1>.` của tài liệu."""
    lines = text.splitlines()
    out, on = [], False
    head = re.compile(r"^##\s+%d\.\s" % role)
    any_head = re.compile(r"^##\s+\d+\.\s")
    for ln in lines:
        if head.match(ln):
            on = True
            continue
        if on and any_head.match(ln):
            break
        if on:
            out.append(ln)
    return "\n".join(out)


def tables(text):
    """Trả [ (header_cells, [rows]) ] cho mọi bảng markdown."""
    res, block = [], []
    for ln in text.splitlines() + [""]:
        if ln.strip().startswith("|"):
            block.append(ln)
        else:
            if len(block) >= 3:
                cells = [c.strip() for c in block[0].strip().strip("|").split("|")]
                rows = []
                for raw in block[2:]:
                    rows.append([c.strip() for c in raw.strip().strip("|").split("|")])
                res.append((cells, rows))
            block = []
    return res


def pick(header, *names):
    for i, h in enumerate(header):
        if norm(h) in {norm(n) for n in names}:
            return i
    return None


def doc_screens(doc_text, role):
    sec = section(doc_text, role)
    for header, rows in tables(sec):
        i_code, i_name = pick(header, "Mã"), pick(header, "Tên")
        if i_code is None or i_name is None:
            continue
        i_tab, i_lvl, i_par = pick(header, "Tab"), pick(header, "Cấp"), pick(header, "Cha")
        i_kind = pick(header, "Loại")
        out = {}
        for r in rows:
            if i_code >= len(r):
                continue
            cs = codes(r[i_code])
            if not cs:
                continue
            if i_kind is not None and i_kind < len(r) and norm(r[i_kind]) == "link chéo":
                continue          # link chéo là dòng tham chiếu, không phải màn
            out[cs[0]] = {
                "name": r[i_name] if i_name < len(r) else "",
                "tab": r[i_tab] if i_tab is not None and i_tab < len(r) else "",
                "level": (int(r[i_lvl].strip())
                          if i_lvl is not None and i_lvl < len(r)
                          and re.fullmatch(r"\d+", r[i_lvl].strip()) else None),
                "parent": (codes(r[i_par])[0] if i_par is not None and i_par < len(r) and codes(r[i_par]) else None),
                "parent_note": r[i_par] if i_par is not None and i_par < len(r) else "",
            }
        if out:
            return out
    return {}


def doc_links(doc_text, role_key):
    out = []
    for header, rows in tables(doc_text):
        if norm(header[0] if header else "") != "từ":
            continue
        i_to = pick(header, "Tới")
        i_role = pick(header, "Role")
        if i_to is None:
            continue
        for r in rows:
            if i_role is not None and i_role < len(r):
                if role_key and role_key not in norm(r[i_role]):
                    continue
            a, b = codes(r[0]), codes(r[i_to])
            for x in a:
                for y in b:
                    out.append((x, y, r[0], r[i_to]))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("tree")
    ap.add_argument("--doc", required=True)
    ap.add_argument("--role", type=int, default=1)
    ap.add_argument("--role-name", default="Bác sĩ")
    ap.add_argument("--role-key", default=None,
                    help="khoá khớp cột Role của bảng Link chéo (mặc định: phần trước dấu / của --role-name)")
    ap.add_argument("--max-level", type=int, default=4)
    ap.add_argument("--allow", default="S-00,S-01,S-02,S-03,S-04,S-05",
                    help="mã auth shell — không nằm trong bảng role")
    ap.add_argument("--strict", action="store_true", help="warn cũng tính là fail")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()

    tmp = tempfile.NamedTemporaryFile(suffix=".json", delete=False)
    tmp.close()
    r = subprocess.run([sys.executable, PLAN, a.tree, "--json", tmp.name],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stdout + r.stderr)
        return 1
    plan = json.load(open(tmp.name, encoding="utf-8"))
    os.unlink(tmp.name)

    nodes = {n["code"]: n for n in plan["nodes"] if n["code"]}
    edges_solid = {(e["from"], e["to"]) for e in plan["edges"] if not e["dashed"]}
    edges_dash = {(e["from"], e["to"]) for e in plan["edges"] if e["dashed"]}
    dash_note = {(e["from"], e["to"]): (e.get("note") or "") for e in plan["edges"] if e["dashed"]}
    ext_links = {(e["from"], e["to"]) for e in plan.get("external", [])}
    parent_of = {t: f for f, t in edges_solid}

    def ancestors(code):
        out, cur = [], parent_of.get(code)
        while cur and cur not in out:
            out.append(cur)
            cur = parent_of.get(cur)
        return out

    doc = open(a.doc, encoding="utf-8").read()
    screens = doc_screens(doc, a.role)

    # cha theo tài liệu cho mã không thuộc role này (vd. S-21e của role Dược) → gom toàn tài liệu
    gparent = {}
    for r0 in range(0, 8):
        for c0, d0 in doc_screens(doc, r0).items():
            if d0.get("parent"):
                gparent.setdefault(c0, d0["parent"])

    def ancestors_doc(code):
        out, cur = [], (screens.get(code) or {}).get("parent") or gparent.get(code)
        while cur and cur not in out:
            out.append(cur)
            cur = (screens.get(cur) or {}).get("parent") or gparent.get(cur)
        return out
    role_key = (a.role_key or a.role_name.split("/")[0]).strip().lower()
    links = doc_links(doc, role_key)

    errors, warns, ok = [], [], []

    # 1–4: mã / tên / cấp / cha
    for code, d in screens.items():
        n = nodes.get(code)
        if not n:
            errors.append(("MISSING-NODE", code, f"tài liệu có `{code}` ({d['name']}) nhưng sơ đồ không có"))
            continue
        label = n["label"]
        name = label.split("·", 1)[1].strip() if "·" in label else label
        dn, sn = norm(d["name"]), norm(name)
        # tên màn có thể được thay bằng NHÃN TAB ở cấp 2 (thứ người dùng thấy trên app)
        dtab = norm(d.get("tab", "").split("›")[-1])
        if dn and not (dn.startswith(sn) or sn.startswith(dn) or dn == sn
                       or (dtab and dtab == sn)):
            warns.append(("NAME", code, f"tài liệu `{d['name']}` vs sơ đồ `{name}`"))

        if d["level"] and n["col"] and n["kind"] in ("man", "tabman"):
            if n["col"] != d["level"]:
                errors.append(("LEVEL", code, f"tài liệu cấp {d['level']} vs cột {n['col']}"))

        if d["parent"]:
            if (d["parent"], code) in edges_solid:
                pass
            elif (d["parent"], code) in edges_dash:
                errors.append(("PARENT-DASHED", code, f"cha `{d['parent']}` nhưng vẽ nét đứt (phải là cấp con = nét liền)"))
            else:
                got = [f for f, t in edges_solid if t == code]
                errors.append(("PARENT", code, f"tài liệu cha `{d['parent']}` vs sơ đồ nối từ {got or '—'}"))

        # tab con: nhãn tab phải còn đọc được
        m = re.search(r"tab con\s+([^)]+)", d["parent_note"] or "")
        if m:
            tab = norm(m.group(1))
            hay = norm(label) + " " + " ".join(norm(x["label"]) for x in plan["nodes"]
                                              if x["code"] and (x["code"], code) in edges_solid)
            if tab and tab not in hay:
                warns.append(("TAB-LABEL", code, f"tab con `{m.group(1).strip()}` không xuất hiện trên sơ đồ — node chỉ ghi tên màn `{name}`"))

        ok.append(code)

    allow = {c for c in (a.allow or "").replace(" ", "").split(",") if c}
    skipped = [l for l in links if l[1] in allow]
    links = [l for l in links if l[1] not in allow]       # link sang auth shell: không vẽ trong sitemap
    for code, n in nodes.items():
        if code not in screens and code not in allow:
            errors.append(("EXTRA-NODE", code, f"sơ đồ có `{code}` ({n['label']}) nhưng tài liệu role không có"))

    # 5: link chéo
    accepted = set()
    for a_code, b_code, a_txt, b_txt in links:
        if (a_code, b_code) in edges_dash:
            ok.append(f"{a_code}→{b_code}")
            continue
        if (b_code, a_code) in edges_dash:
            warns.append(("LINK-DIR", f"{a_code}→{b_code}", "vẽ ngược chiều tài liệu"))
            continue
        srcs_all = [a_code] + ancestors(a_code) + ancestors_doc(a_code)
        tgts_all = [b_code] + ancestors(b_code) + ancestors_doc(b_code)
        ext_hit = next(((x, y) for x in srcs_all for y in tgts_all if (x, y) in ext_links), None)
        if not ext_hit:      # đích là tab con của màn khai `external` (vd. S-21e ⊂ S-21)
            ext_hit = next(((x, y) for x, y in ext_links
                            if x in srcs_all and b_code.startswith(y)), None)
        if ext_hit:
            warns.append(("LINK-EXTERNAL", f"{a_code}→{b_code}",
                          f"tài liệu: `{a_txt}` → `{b_txt}`; sơ đồ khai `{ext_hit[0]}→{ext_hit[1]}` "
                          f"`external` (đích ngoài cây role, không vẽ) — deviation có lý do"))
            continue
        # deviation cho phép: cắm vào màn cha của nguồn/đích (tab nằm sâu, không cắm được line sạch)
        # → phải khai `from-parent` trong ghi chú của node `link`
        srcs = [a_code] + ancestors(a_code)
        tgts = [b_code] + ancestors(b_code)
        hit = next(((x, y) for x in srcs for y in tgts
                    if (x, y) in edges_dash and "from-parent" in dash_note.get((x, y), "")), None)
        if hit:
            accepted.add(hit)
            move = []
            if hit[0] != a_code:
                move.append(f"nguồn → màn cha `{hit[0]}`")
            if hit[1] != b_code:
                move.append(f"đích → màn cha `{hit[1]}`")
            warns.append(("LINK-PARENT", f"{a_code}→{b_code}",
                          f"tài liệu: `{a_txt}` → `{b_txt}`; sơ đồ {' · '.join(move)} (khai `from-parent`) — deviation có lý do"))
        else:
            errors.append(("LINK", f"{a_code}→{b_code}",
                           f"tài liệu có link chéo `{a_txt}` → `{b_txt}` nhưng sơ đồ không vẽ"))

    extra_links = [f"{f}→{t}" for f, t in edges_dash
                   if (f, t) not in accepted
                   and not any((f, t) == (x[0], x[1]) for x in links)]
    for x in extra_links:
        warns.append(("LINK-EXTRA", x, "sơ đồ có nét đứt mà tài liệu role không khai"))

    if a.json:
        print(json.dumps({"ok": len(ok), "errors": errors, "warns": warns}, ensure_ascii=False, indent=1))
    else:
        print(f"doc: {a.doc} §{a.role} {a.role_name} · {len(screens)} mã · link chéo {len(links)}")
        print(f"tree: {len(nodes)} node · {len(edges_solid)} cạnh liền · {len(edges_dash)} nét đứt")
        print()
        for k, c, m in errors:
            print(f"  ERROR  {k:14s} {c:22s} {m}")
        for k, c, m in warns:
            print(f"  WARN   {k:14s} {c:22s} {m}")
        dev = [w for w in warns if w[0] in DEVIATION_KINDS]
        if not errors:
            print(f"  PASS — 0 error; {len(dev)}/{len(warns)} warn là deviation đã khai (`from-parent`)")
        print(f"\n{len(errors)} error · {len(warns)} warn ({len(dev)} deviation đã khai)")
    blocking = errors or (a.strict and warns)
    return 1 if blocking else 0


if __name__ == "__main__":
    sys.exit(main())
