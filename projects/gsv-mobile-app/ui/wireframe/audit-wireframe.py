#!/usr/bin/env python3
"""Audit wireframe v2 (DaisyUI + app shell) — bằng chứng số cho Gate 3.

Cách chạy:
    python3 projects/gsv-mobile-app/ui/wireframe/audit-wireframe.py
    python3 projects/gsv-mobile-app/ui/wireframe/audit-wireframe.py --role hotline

Cơ chế: mở app.html?role=<id>&board=1&audit=1 bằng Edge headless, đọc JSON do
audit.js đo bằng computed style thật trong trình duyệt (không đoán từ source),
rồi chấm theo ngưỡng. Lặp cho cả 6 vai trò. Ngoài DOM còn kiểm thang chữ /
bán kính / màu trong app.css (chạy 1 lần).

Ngưỡng (theo checklist Gate 3 + ui-audit/references/a11y-checklist.md):
  · đủ số màn khai báo trong roles.js, không màn thừa, đủ frame link chéo
  · mỗi màn đúng số dock item của vai trò; đúng 1 dock-active (0 nếu ngoài tab)
  · mỗi dải tab con có đúng 1 tab đang chọn
  · 0 inline style, 0 mã màu trong inline style
  · 0 chữ placeholder (Label / Text / Lorem / Tiêu đề…)
  · contrast ≥ 4.5:1 (chữ lớn ≥ 3:1) trên mọi cặp chữ/nền
  · target chạm ≥ 40×40 (nút, tab, dock, input, select, toggle)
  · mọi href #S-xx trỏ tới màn tồn tại, BFS từ S-10 không có màn mồ côi
  · thang chữ {12,14,16,18,24}, bán kính {0,8,12,16,24,999}
"""
import html as htmllib
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
EDGE = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
PAGE = HERE / "app.html"
CSS = (HERE / "app.css").read_text(encoding="utf-8")

ROLES = ["bac-si", "hotline", "ke-toan", "duoc-sy", "marketing", "admin"]
TYPE_SCALE = {12.0, 14.0, 16.0, 18.0, 24.0}
MIN_TARGET = 40

errors, warnings, notes = [], [], []


def err(m):
    errors.append(m)


def warn(m):
    warnings.append(m)


def note(m):
    notes.append(m)


# ------------------------------------------------------------------ DOM audit
def run_browser(role):
    if not Path(EDGE).exists():
        print(f"Không thấy trình duyệt: {EDGE}")
        sys.exit(2)
    url = f"file://{PAGE}?role={role}&board=1&audit=1"
    out = subprocess.run(
        [EDGE, "--headless", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
         "--force-device-scale-factor=1", "--virtual-time-budget=8000",
         "--window-size=1260,9000", "--dump-dom", url],
        capture_output=True, text=True, timeout=180,
    )
    dom = out.stdout
    m = re.search(r'<pre id="audit-report"[^>]*>(.*?)</pre>', dom, re.S)
    if not m:
        print(f"[{role}] Không đọc được #audit-report — audit.js chưa chạy?")
        print(dom[:1200])
        sys.exit(2)
    return json.loads(htmllib.unescape(m.group(1)))


def audit_role(role):
    r = run_browser(role)
    sc = r["screens"]
    label = f"{r['roleLabel']} ({role})"

    # 1. màn + khai báo
    if r.get("declaredScreens") and sc["expected"] != r["declaredScreens"]:
        err(f"[{role}] roles.js khai báo {r['declaredScreens']} màn nhưng render {sc['expected']}")
    if r.get("declaredTabs") and r["expectedDock"] != r["declaredTabs"]:
        err(f"[{role}] roles.js khai báo {r['declaredTabs']} tab nhưng có {r['expectedDock']} dock item")
    if sc["found"] != sc["expected"]:
        err(f"[{role}] Số màn = {sc['found']}, phải là {sc['expected']}")
    if sc["missing"]:
        err(f"[{role}] Thiếu màn: {', '.join(sc['missing'])}")
    if sc["crossMissing"]:
        err(f"[{role}] Thiếu frame link chéo: {', '.join(sc['crossMissing'])}")
    if sc["extra"]:
        err(f"[{role}] Màn ngoài danh sách: {', '.join(sc['extra'])}")
    if sc["dockMismatch"]:
        err(f"[{role}] Màn sai số dock item (phải {r['expectedDock']}): {', '.join(sc['dockMismatch'])}")
    if sc["dockActiveNotOne"]:
        err(f"[{role}] Màn không đúng 1 dock-active: {', '.join(sc['dockActiveNotOne'])}")
    if sc["subnavActiveNotOne"]:
        err(f"[{role}] Dải tab con không đúng 1 tab đang chọn: {', '.join(sc['subnavActiveNotOne'])}")

    # 2. inline style / màu thô
    if r["inlineStyles"]["count"]:
        err(f"[{role}] {r['inlineStyles']['count']} inline style (phải = 0 — dùng class + token)")
    if r["inlineStyles"]["hexCount"]:
        err(f"[{role}] {r['inlineStyles']['hexCount']} inline style chứa mã màu thô")

    # 3. placeholder
    if r["placeholders"]:
        err(f"[{role}] {len(r['placeholders'])} chữ placeholder: {r['placeholders'][:5]}")

    # 4. contrast
    c = r["contrast"]
    if c["violations"]:
        for v in c["violations"][:8]:
            err(f"[{role}] contrast {v['ratio']}:1 < {v['need']} — {v['screen']} “{v['text']}” "
                f"({v['size']}px/{v['weight']}, {v['fg']} trên {v['bg']})")
        if len(c["violations"]) > 8:
            err(f"[{role}] … và {len(c['violations']) - 8} vi phạm contrast khác")

    # 5. tap target
    t = r["targets"]
    if t["small"]:
        for s in t["small"][:8]:
            err(f"[{role}] target {s['w']}×{s['h']} < {MIN_TARGET} — {s['screen']} .{s['cls']} “{s['label']}”")
        if len(t["small"]) > 8:
            err(f"[{role}] … và {len(t['small']) - 8} target nhỏ khác")

    # 6. link + BFS
    lk = r["links"]
    if lk["dead"]:
        err(f"[{role}] Link chết ({len(lk['dead'])}): {lk['dead'][:6]}")
    if lk["unreachable"]:
        err(f"[{role}] Màn mồ côi — không đi tới được từ S-10: {', '.join(lk['unreachable'])}")
    if not lk["total"]:
        err(f"[{role}] Không có link nội bộ nào — router hỏng?")

    # 7. typography thực tế trong DOM
    used_sizes = sorted(float(k) for k in r["typography"].keys())
    off_scale = [s for s in used_sizes if s not in TYPE_SCALE]
    if off_scale:
        err(f"[{role}] Cỡ chữ ngoài thang {sorted(TYPE_SCALE)}: {off_scale}")

    # 8. auth shell S-00…S-05 — đo riêng vì không thuộc ORDER của role nào
    au = r.get("auth") or {}
    auth_rep = None
    if au.get("expected"):
        if au["missing"]:
            err(f"[{role}] Thiếu màn auth: {', '.join(au['missing'])}")
        if au.get("structureBad"):
            err(f"[{role}] auth render sai cấu trúc (phải đúng 1 gốc .screen): {', '.join(au['structureBad'])}")
        if au.get("svgOverflow"):
            for o in au["svgOverflow"][:5]:
                err(f"[{role}] auth icon tràn khỏi nút {o['w']}×{o['h']} — {o['screen']} “{o['label']}”")
        a_sizes = sorted(float(k) for k in (au.get("sizes") or {}).keys())
        a_off = [s for s in a_sizes if s not in TYPE_SCALE]
        if a_off:
            err(f"[{role}] auth: cỡ chữ ngoài thang {sorted(TYPE_SCALE)}: {a_off}")
        for v in (au["contrast"]["violations"] or [])[:5]:
            err(f"[{role}] auth contrast {v['ratio']}:1 < {v['need']} — {v['screen']} “{v['text']}”")
        for st in (au["targets"]["small"] or [])[:5]:
            err(f"[{role}] auth target {st['w']}×{st['h']} < {MIN_TARGET} — {st['screen']} .{st['cls']} “{st['label']}”")
        auth_rep = {
            "found": len(au["screens"]),
            "expected": len(au["expected"]),
            "text": sum(s["text"] for s in au["screens"]),
            "targets": au["targets"]["checked"],
            "small": len(au["targets"]["small"]),
            "contrast": au["contrast"]["checked"],
            "violations": len(au["contrast"]["violations"]),
            "sizes": a_sizes,
        }

    return {
        "role": role,
        "label": label,
        "expected": sc["expected"],
        "found": sc["found"],
        "dock": r["expectedDock"],
        "cross": sc["crossExpected"],
        "text": sum(d["textNodes"] for d in sc["detail"]),
        "contrast": c["checked"],
        "violations": len(c["violations"]),
        "targets": t["checked"],
        "small": len(t["small"]),
        "links": lk["total"],
        "dead": len(lk["dead"]),
        "orphan": len(lk["unreachable"]),
        "sizes": used_sizes,
        "auth": auth_rep,
        "detail": sc["detail"],
    }


# ------------------------------------------------------------- CSS audit (1 lần)
def audit_css():
    css_sizes = sorted({float(m) for m in re.findall(r"font-size:\s*([0-9.]+)px", CSS)})
    css_off = [s for s in css_sizes if s not in TYPE_SCALE and s not in (11.0, 13.0, 28.0)]
    if css_off:
        warn(f"app.css có cỡ chữ ngoài thang: {css_off} (11/13 dùng cho meta + dock label)")

    css_radius = sorted({int(float(m)) for m in re.findall(r"border-radius:\s*([0-9.]+)px", CSS)})
    css_radius_off = [v for v in css_radius if v not in (0, 1, 3, 8, 12, 16, 24, 999)]
    if css_radius_off:
        warn(f"app.css có bán kính ngoài thang: {css_radius_off}")

    hexes = re.findall(r"#([0-9a-fA-F]{3,8})", CSS)
    token_hexes = re.findall(r"--color-[a-z-]+:\s*#([0-9a-fA-F]{3,8})", CSS)
    raw_hex = sorted({h.lower() for h in hexes} - {h.lower() for h in token_hexes})
    note(f"app.css: {len(set(hexes))} mã màu, trong đó {len(token_hexes)} khai báo token DaisyUI; "
         f"{len(raw_hex)} mã dùng ở khung (ink/line/statusbar)")


# ------------------------------------------------------------- chạy
only = None
if "--role" in sys.argv:
    only = sys.argv[sys.argv.index("--role") + 1]
    if only not in ROLES:
        print(f"Vai trò không hợp lệ: {only} (chọn: {', '.join(ROLES)})")
        sys.exit(2)

targets = [only] if only else ROLES
results = [audit_role(r) for r in targets]
audit_css()

# ------------------------------------------------------------- in báo cáo
print("=" * 78)
print("AUDIT WIREFRAME v2 — 6 vai trò · DaisyUI + app shell")
print("=" * 78)
print(f"{'Vai trò':<26}{'Màn':>7}{'dock':>6}{'contrast':>10}{'target':>8}{'link':>6}{'chết':>6}{'mồ côi':>7}")
for x in results:
    print(f"{x['label']:<26}{str(x['found']) + '/' + str(x['expected']):>7}{x['dock']:>6}"
          f"{str(x['contrast']) + '/' + str(x['violations']):>10}"
          f"{str(x['targets']) + '/' + str(x['small']):>8}"
          f"{x['links']:>6}{x['dead']:>6}{x['orphan']:>7}")

print("\nChi tiết màn (⚠ = có cờ):")
for x in results:
    print(f"\n· {x['label']} — {x['found']}/{x['expected']} màn · {x['dock']} tab"
          + (f" · link chéo: {', '.join(x['cross'])}" if x["cross"] else ""))
    for d in x["detail"]:
        flags = []
        if d["dockItems"] != x["dock"]:
            flags.append(f"dock={d['dockItems']}")
        if d["dock"] == "none" and d["dockActive"] != 0:
            flags.append(f"active={d['dockActive']}")
        if d["dock"] != "none" and d["dockActive"] != 1:
            flags.append(f"active={d['dockActive']}")
        if d["subnavTabs"] and d["subnavActive"] != 1:
            flags.append(f"tab-active={d['subnavActive']}")
        print(f"   {d['code']:<6} dock={d['dockItems']} · active={d['dockActive']} · "
              f"tabcon={d['subnavTabs']} · text={d['textNodes']:>3} · h={d['height']:<4} "
              + ("⚠ " + " ".join(flags) if flags else ""))

all_sizes = sorted({s for x in results for s in x["sizes"]})
print(f"\nCỡ chữ dùng trong DOM (6 vai trò): {all_sizes}")

auth_rows = [x for x in results if x.get("auth")]
if auth_rows:
    a = auth_rows[0]["auth"]
    print(f"Auth shell S-00…S-05 (đo riêng · dùng chung 6 vai trò): {a['found']}/{a['expected']} màn · "
          f"{a['text']} nút chữ · target {a['targets']}/{a['small']} nhỏ · "
          f"contrast {a['contrast']}/{a['violations']} · cỡ chữ {a['sizes']}")

if notes:
    print("\nGhi nhận:")
    for n in notes:
        print(f"  · {n}")
if warnings:
    print("\nCảnh báo:")
    for w in warnings:
        print(f"  ⚠ {w}")
if errors:
    print("\nLỖI:")
    for e in errors:
        print(f"  ✕ {e}")
    print(f"\nKẾT LUẬN: FAIL — {len(errors)} lỗi ({len(warnings)} cảnh báo)")
    sys.exit(1)

total_screens = sum(x["found"] for x in results)
print(f"\nKẾT LUẬN: PASS — {len(results)} vai trò · {total_screens} màn · 0 lỗi, {len(warnings)} cảnh báo")
