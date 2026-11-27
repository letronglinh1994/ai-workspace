#!/usr/bin/env python3
"""Sinh sơ đồ cây sitemap: plan.json + preview.svg + preview.png

Toàn bộ toạ độ tính ở đây (không đo trong Figma, không vòng lặp sửa).
- Rail: x = cha.x + 16, top = cha.bottom, bottom = tâm con cuối
- Stub: từ rail.x đến đúng con.x, y = con.y + con.h/2

Dùng: python3 gen-tree.py [role]
"""
import json, os, subprocess, sys

# ---------- dữ liệu cây (nguồn: ux/sitemap-by-role.md) ----------
TREES = {
    "bac-si": {
        "title": "Sơ đồ màn hình Bác sĩ",
        "lead": "4 nhánh cấp 1 · 18 màn · 8 tab trong màn S-21 · 3 filter ở S-30 · C3: 3 màn",
        "branches": [
            {"label": "Trang chủ", "count": "4 màn · tab 1", "nodes": [
                {"code": "S-10", "name": "Dashboard", "desc": "3 khối theo vai trò: thống kê · lịch · tắt; menu"},
                {"code": "S-11", "name": "Lịch hẹn hôm nay", "desc": "Lịch hẹn của bác sĩ trong ngày"},
                {"code": "S-12", "name": "Nhắc hẹn hôm nay", "desc": "Khách nào chưa đến trong ngày"},
                {"code": "S-14", "name": "Ca khám hôm nay", "desc": "Ca khám của bác sĩ trong ngày"},
            ]},
            {"label": "Khám bệnh", "count": "5 màn · 3 filter", "nodes": [
                {"code": "S-30", "name": "Danh sách khám", "desc": "Lọc: Chờ khám · Đang khám · Đã khám"},
                {"code": "S-31", "name": "Ca khám", "desc": "5 mục: khám, ảnh, đơn", "children": [
                    {"code": "S-32", "name": "Kê đơn", "desc": "Form kê đơn cho ca đang khám"},
                ]},
                {"code": "S-33", "name": "Bệnh án (tra cứu & xem)", "desc": "Tra cứu và xem bệnh án"},
                {"code": "S-34", "name": "Đơn đã kê", "desc": "Chi tiết 1 đơn → mở S-21e"},
            ]},
            {"label": "Tiếp đón", "count": "5 màn · 8 tab", "nodes": [
                {"code": "S-20", "name": "Danh sách khách hàng", "desc": "Tìm theo SĐT · tên · mã; sắp xếp"},
                {"code": "S-21", "name": "Hồ sơ khách hàng", "desc": "Mọi đơn mua dịch, 8 tab bên trong", "panel": True},
                {"code": "S-23", "name": "Lịch hẹn (theo ngày)", "desc": "Lịch hẹn theo ngày: danh sách, luồng gợi ý", "children": [
                    {"code": "S-24", "name": "Đặt lịch hẹn", "desc": "Tạo lịch hẹn mới theo 4 bước"},
                    {"code": "S-25", "name": "Chi tiết lịch hẹn", "desc": "Xem, sửa, huỷ và gửi xác nhận"},
                ]},
            ]},
            {"label": "Tài khoản", "count": "4 màn · tab 4", "nodes": [
                {"code": "S-60", "name": "Tài khoản", "desc": "Thông tin cá nhân, cài đặt, trợ giúp"},
                {"code": "S-61", "name": "Đổi mật khẩu", "desc": "Đổi mật khẩu đang nhập"},
                {"code": "S-62", "name": "Cài đặt", "desc": "Thông báo, bảo mật, ngôn ngữ"},
                {"code": "S-63", "name": "Trợ giúp / phiên bản", "desc": "Trợ giúp và phiên bản ứng dụng"},
            ]},
        ],
        "tabs": [("S-21a", "Thông tin"), ("S-21b", "Lịch hẹn"), ("S-21c", "Dịch vụ & điều trị"),
                 ("S-21d", "Khám bệnh"), ("S-21e", "Đơn thuốc"), ("S-21f", "Thanh toán"),
                 ("S-21g", "Tiền sử"), ("S-21h", "CSKH & khiếu nại")],
    }
}

# ---------- bố cục ----------
W = {1: 318, 2: 278, 3: 238}   # rộng card theo cấp
IND = {1: 0, 2: 40, 3: 96}     # thụt lề so với cột
GAP = 24
PAD = 100
SLOT, SLOT_GAP = 318, 40

C = {"page": "#F7F7F5", "card": "#1A1A1A", "line_card": "#2B2B2B", "title": "#FFFFFF",
     "desc": "#A1A1A1", "chip": "#2F2F2F", "chip_tx": "#D4D4D4", "line": "#B8B8B8",
     "panel": "#FFFFFF", "panel_line": "#E5E5E5", "panel_hd": "#6B6B6B",
     "panel_tx": "#1A1A1A", "panel_key": "#8A8A8A"}
F = "Inter, -apple-system, sans-serif"


def wrap(text, px, fs):
    per = max(8, int(px / (fs * 0.53)))
    out, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if len(t) <= per:
            cur = t
        else:
            if cur:
                out.append(cur)
            cur = w
    if cur:
        out.append(cur)
    return out or [""]


def h_card(nd, w):
    # master Screen cần tối thiểu 86 (padding 16 + 2 dòng mô tả) — thấp hơn sẽ bị cắt chữ
    return max(86, 34 + len(wrap(nd.get("desc", ""), w - 40, 12)) * 17 + 14)


def build(tree):
    nodes, segs = [], []
    panel_after = tree.get("panel_after", 2)   # chèn 1 slot cho panel tab sau nhánh này
    for bi, br in enumerate(tree["branches"]):
        slot = bi + (1 if bi > panel_after else 0)
        cx = PAD + slot * (SLOT + SLOT_GAP)
        y = 0
        nodes.append({"kind": "header", "x": cx, "y": y, "w": W[1], "h": 86,
                      "label": br["label"], "count": br["count"], "tag": "Tab"})
        y += 86 + GAP

        def place(nd, level):
            nonlocal y
            x = cx + IND[level]
            w = W[level]
            h = h_card(nd, w)
            n = {"kind": "card", "level": level, "x": x, "y": y, "w": w, "h": h,
                 "code": nd["code"], "name": nd["name"], "desc": nd.get("desc", ""),
                 "panel": nd.get("panel", False)}
            nodes.append(n)
            y += h + GAP
            placed = []
            for k in nd.get("children", []):
                placed.append(place(k, level + 1))
            if placed:
                rail_x = x + 16
                segs.append({"kind": "rail", "x": rail_x, "y": n["y"] + n["h"], "w": 1,
                             "h": placed[-1]["y"] + placed[-1]["h"] / 2 - (n["y"] + n["h"])})
                for k in placed:
                    segs.append({"kind": "stub", "x": rail_x, "y": k["y"] + k["h"] / 2 - 0.5,
                                 "w": k["x"] - rail_x, "h": 1})
            return n

        for i, nd in enumerate(br["nodes"]):
            place(nd, 1 if i == 0 else 2)
    return nodes, segs


def verify(nodes, segs, panel=None):
    errs, cards = [], [n for n in nodes if n["kind"] == "card"]
    boxes = list(cards) + ([{"x": panel["x"], "y": panel["y"], "w": panel["w"],
                              "h": panel["h"], "code": "panel"}] if panel else [])
    for s in segs:
        if s["kind"] == "stub":
            cy = s["y"] + 0.5
            own = [c for c in boxes if abs((s["x"] + s["w"]) - c["x"]) < 1.5
                   and c["y"] - 1 <= cy <= c["y"] + c["h"] + 1]
            if not own:
                errs.append("stub không tới card x=%s" % round(s["x"], 1))
            elif abs(cy - (own[0]["y"] + own[0]["h"] / 2)) > 0.51:
                errs.append("stub lệch tâm %.2f (%s)" % (abs(cy - (own[0]["y"] + own[0]["h"] / 2)), own[0]["code"]))
        else:
            if not [c for c in cards if abs((c["x"] + 16) - s["x"]) < 1.5
                    and abs((c["y"] + c["h"]) - s["y"]) < 1.5]:
                errs.append("rail không ở đáy card x=%s" % round(s["x"], 1))
    for s in segs:
        for c in cards:
            if (s["x"] + s["w"] > c["x"] + 0.5 and s["x"] < c["x"] + c["w"] - 0.5
                    and s["y"] + s["h"] > c["y"] + 0.5 and s["y"] < c["y"] + c["h"] - 0.5):
                errs.append("segment đè card %s" % c["code"])
                break
    return errs


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def to_svg(tree, nodes, segs, panel):
    h = int(max([n["y"] + n["h"] for n in nodes] + ([panel["y"] + panel["h"]] if panel else [])) + 30)
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="1950" height="{h}" viewBox="0 0 1950 {h}" '
         f'font-family="{F}">', f'<rect width="1950" height="{h}" fill="{C["page"]}"/>']
    for s in segs:
        o.append(f'<rect x="{s["x"]:.1f}" y="{s["y"]:.1f}" width="{s["w"]:.1f}" height="{s["h"]:.1f}" fill="{C["line"]}"/>')
    for n in nodes:
        if n["kind"] == "header":
            o.append(f'<rect x="{n["x"]}" y="{n["y"]}" width="{n["w"]}" height="{n["h"]}" rx="12" fill="{C["card"]}" stroke="{C["line_card"]}"/>')
            o.append(f'<text x="{n["x"]+16}" y="{n["y"]+34}" fill="{C["title"]}" font-size="16" font-weight="600">{esc(n["label"])}</text>')
            o.append(f'<text x="{n["x"]+16}" y="{n["y"]+58}" fill="{C["desc"]}" font-size="12">{esc(n["count"])}</text>')
            o.append(f'<rect x="{n["x"]+n["w"]-54}" y="{n["y"]+14}" width="38" height="20" rx="6" fill="{C["chip"]}"/>')
            o.append(f'<text x="{n["x"]+n["w"]-35}" y="{n["y"]+28}" fill="{C["chip_tx"]}" font-size="11" text-anchor="middle">{n["tag"]}</text>')
        else:
            o.append(f'<rect x="{n["x"]}" y="{n["y"]}" width="{n["w"]}" height="{n["h"]}" rx="12" fill="{C["card"]}" stroke="{C["line_card"]}"/>')
            o.append(f'<text x="{n["x"]+16}" y="{n["y"]+18}" fill="{C["desc"]}" font-size="10">{n["code"]}</text>')
            o.append(f'<text x="{n["x"]+16}" y="{n["y"]+36}" fill="{C["title"]}" font-size="14" font-weight="600">{esc(n["name"])}</text>')
            o.append(f'<rect x="{n["x"]+n["w"]-38}" y="{n["y"]+10}" width="26" height="18" rx="5" fill="{C["chip"]}"/>')
            o.append(f'<text x="{n["x"]+n["w"]-25}" y="{n["y"]+23}" fill="{C["chip_tx"]}" font-size="10" text-anchor="middle">C{n["level"]}</text>')
            y = n["y"] + 56
            for ln in wrap(n["desc"], n["w"] - 34, 12):
                o.append(f'<text x="{n["x"]+16}" y="{y}" fill="{C["desc"]}" font-size="12">{esc(ln)}</text>')
                y += 17
    if panel:
        p = panel
        o.append(f'<rect x="{p["x"]}" y="{p["y"]}" width="{p["w"]}" height="{p["h"]}" rx="12" fill="{C["panel"]}" stroke="{C["panel_line"]}"/>')
        o.append(f'<text x="{p["x"]+14}" y="{p["y"]+28}" fill="{C["panel_hd"]}" font-size="12">8 tab trong màn</text>')
        o.append(f'<rect x="{p["x"]+p["w"]-52}" y="{p["y"]+12}" width="38" height="20" rx="6" fill="#EFEFEF"/>')
        o.append(f'<text x="{p["x"]+p["w"]-33}" y="{p["y"]+26}" fill="{C["panel_hd"]}" font-size="11" text-anchor="middle">Tab</text>')
        yy = p["y"] + 44
        for code, name in tree["tabs"]:
            o.append(f'<text x="{p["x"]+14}" y="{yy+16}" fill="{C["panel_key"]}" font-size="11">{code}</text>')
            o.append(f'<text x="{p["x"]+76}" y="{yy+16}" fill="{C["panel_tx"]}" font-size="12">{esc(name)}</text>')
            yy += 28
    o.append("</svg>")
    return "\n".join(o), h


def render_png(plan, path):
    """Raster hoá plan bằng PIL (không cần Chrome/rsvg)."""
    from PIL import Image, ImageDraw, ImageFont
    S = 1  # 1:1
    W_, H_ = plan["width"], plan["height"]
    img = Image.new("RGB", (W_ * S, H_ * S), C["page"])
    d = ImageDraw.Draw(img)
    FR = "/System/Library/Fonts/Supplemental/Arial.ttf"
    FB = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
    cache = {}

    def f(size, bold=False):
        k = (size, bold)
        if k not in cache:
            cache[k] = ImageFont.truetype(FB if bold else FR, size * S)
        return cache[k]

    def rr(x, y, w, h, r, fill, outline=None):
        d.rounded_rectangle([x * S, y * S, (x + w) * S, (y + h) * S], radius=r * S,
                            fill=fill, outline=outline, width=1 if outline else 0)

    def tx(x, y, s, size, color, bold=False, anchor="la"):
        d.text((x * S, y * S), s, font=f(size, bold), fill=color, anchor=anchor)

    for s in plan["segments"]:
        d.rectangle([s["x"] * S, s["y"] * S, (s["x"] + s["w"]) * S, (s["y"] + s["h"]) * S], fill=C["line"])
    for n in plan["nodes"]:
        rr(n["x"], n["y"], n["w"], n["h"], 12, C["card"], C["line_card"])
        if n["kind"] == "header":
            tx(n["x"] + 16, n["y"] + 22, n["label"], 16, C["title"], True)
            tx(n["x"] + 16, n["y"] + 46, n["count"], 12, C["desc"])
            rr(n["x"] + n["w"] - 54, n["y"] + 14, 38, 20, 6, C["chip"])
            tx(n["x"] + n["w"] - 35, n["y"] + 18, n["tag"], 11, C["chip_tx"], False, "ma")
            continue
        tx(n["x"] + 16, n["y"] + 10, n["code"], 10, C["desc"])
        tx(n["x"] + 16, n["y"] + 25, n["name"], 14, C["title"], True)
        rr(n["x"] + n["w"] - 38, n["y"] + 10, 26, 18, 5, C["chip"])
        tx(n["x"] + n["w"] - 25, n["y"] + 14, "C%d" % n["level"], 10, C["chip_tx"], False, "ma")
        y = n["y"] + 48
        for ln in wrap(n["desc"], n["w"] - 34, 12):
            tx(n["x"] + 16, y, ln, 12, C["desc"])
            y += 17
    p = plan.get("panel")
    if p:
        rr(p["x"], p["y"], p["w"], p["h"], 12, C["panel"], C["panel_line"])
        tx(p["x"] + 14, p["y"] + 16, "8 tab trong màn", 12, C["panel_hd"])
        rr(p["x"] + p["w"] - 52, p["y"] + 12, 38, 20, 6, "#EFEFEF")
        tx(p["x"] + p["w"] - 33, p["y"] + 16, "Tab", 11, C["panel_hd"], False, "ma")
        yy = p["y"] + 44
        for code, name in TREES[plan["role"]]["tabs"]:
            tx(p["x"] + 14, yy, code, 11, C["panel_key"])
            tx(p["x"] + 76, yy, name, 12, C["panel_tx"])
            yy += 28
    img.save(path)


def main():
    role = sys.argv[1] if len(sys.argv) > 1 else "bac-si"
    tree = TREES[role]
    nodes, segs = build(tree)
    s21 = next(n for n in nodes if n.get("code") == "S-21")
    panel = {"x": PAD + (tree.get("panel_after", 2) + 1) * (SLOT + SLOT_GAP), "y": s21["y"] + s21["h"] / 2 - (44 + 28 * len(tree["tabs"]) + 10) / 2, "w": 278,
             "h": 44 + 28 * len(tree["tabs"]) + 10}
    segs.append({"kind": "stub", "x": s21["x"] + s21["w"], "y": s21["y"] + s21["h"] / 2 - 0.5,
                 "w": panel["x"] - (s21["x"] + s21["w"]), "h": 1})
    errs = verify(nodes, segs, panel)
    svg, h = to_svg(tree, nodes, segs, panel)
    here = os.path.dirname(os.path.abspath(__file__))
    p_svg = os.path.join(here, "preview.svg")
    open(p_svg, "w").write(svg)
    p_plan = os.path.join(here, "plan.json")
    plan_obj = {"role": role, "title": tree["title"], "lead": tree["lead"], "width": 1950,
                "height": h, "nodes": nodes, "segments": segs, "panel": panel}
    json.dump(plan_obj, open(p_plan, "w"), ensure_ascii=False, indent=1)
    try:
        render_png(plan_obj, os.path.join(here, "preview.png"))
    except Exception as e:
        print("png lỗi:", e, file=sys.stderr)
    cnt = {}
    for n in nodes:
        if n["kind"] == "card":
            cnt[n["level"]] = cnt.get(n["level"], 0) + 1
    print(json.dumps({"size": [1950, h], "cards": cnt, "total_cards": sum(cnt.values()),
                      "segments": {"rail": sum(1 for s in segs if s["kind"] == "rail"),
                                   "stub": sum(1 for s in segs if s["kind"] == "stub")},
                      "errors": errs,
                      "files": [p_svg, os.path.join(here, "plan.json"), os.path.join(here, "preview.png")]},
                     ensure_ascii=False, indent=1))
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
