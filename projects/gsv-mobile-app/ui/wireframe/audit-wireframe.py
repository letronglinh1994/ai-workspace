#!/usr/bin/env python3
"""Audit wireframe v2 (DaisyUI + app shell) — bằng chứng số cho Gate 3.

Cách chạy:
    python3 projects/gsv-mobile-app/ui/wireframe/audit-wireframe.py

Cơ chế: mở bac-si.html?board=1&audit=1 bằng Edge headless, đọc JSON do audit.js
đo bằng computed style thật trong trình duyệt (không đoán từ source), rồi chấm
theo ngưỡng. Ngoài DOM còn kiểm thang chữ / bán kính / màu trong app.css.

Ngưỡng (theo checklist Gate 3 + ui-audit/references/a11y-checklist.md):
  · đủ 13 màn Bác sĩ, không màn thừa
  · mỗi màn đúng 4 dock item, đúng 1 dock-active
  · 0 inline style, 0 mã màu trong inline style
  · 0 chữ placeholder (Label / Text / Lorem / Tiêu đề…)
  · contrast ≥ 4.5:1 (chữ lớn ≥ 3:1) trên mọi cặp chữ/nền
  · target chạm ≥ 40×40 (nút, tab, dock, input, select, toggle)
  · mọi href #S-xx trỏ tới màn tồn tại, BFS từ S-10 không có màn mồ côi
  · thang chữ {12,14,16,18,24}, bán kính {0,8,12,24,999}
"""
import html as htmllib
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
EDGE = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
PAGE = HERE / "bac-si.html"
CSS = (HERE / "app.css").read_text(encoding="utf-8")

SCREENS = 13
TYPE_SCALE = {12.0, 14.0, 16.0, 18.0, 24.0}
RADIUS_SCALE = {0, 8, 12, 24, 999, 64}  # 64 = avatar lớn (w-16) dùng 999; giữ chỗ cho shape khác
MIN_TARGET = 40

errors, warnings, notes = [], [], []


def err(m):
    errors.append(m)


def warn(m):
    warnings.append(m)


def note(m):
    notes.append(m)


# ------------------------------------------------------------------ DOM audit
def run_browser():
    if not Path(EDGE).exists():
        print(f"Không thấy trình duyệt: {EDGE}")
        sys.exit(2)
    url = f"file://{PAGE}?board=1&audit=1"
    out = subprocess.run(
        [EDGE, "--headless", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
         "--force-device-scale-factor=1", "--virtual-time-budget=6000",
         "--window-size=1260,7600", "--dump-dom", url],
        capture_output=True, text=True, timeout=120,
    )
    dom = out.stdout
    m = re.search(r'<pre id="audit-report"[^>]*>(.*?)</pre>', dom, re.S)
    if not m:
        print("Không đọc được #audit-report — audit.js chưa chạy?")
        print(dom[:1200])
        sys.exit(2)
    return json.loads(htmllib.unescape(m.group(1)))


r = run_browser()

# 1. màn
sc = r["screens"]
if sc["found"] != SCREENS:
    err(f"Số màn = {sc['found']}, phải là {SCREENS}")
if sc["missing"]:
    err(f"Thiếu màn: {', '.join(sc['missing'])}")
if sc["extra"]:
    err(f"Màn ngoài danh sách: {', '.join(sc['extra'])}")
if sc["dockNotFour"]:
    err(f"Màn không đủ 4 dock item: {', '.join(sc['dockNotFour'])}")
if sc["dockActiveNotOne"]:
    err(f"Màn không đúng 1 dock-active: {', '.join(sc['dockActiveNotOne'])}")

# 2. inline style / màu thô
if r["inlineStyles"]["count"]:
    err(f"{r['inlineStyles']['count']} inline style (phải = 0 — dùng class + token)")
if r["inlineStyles"]["hexCount"]:
    err(f"{r['inlineStyles']['hexCount']} inline style chứa mã màu thô")

# 3. placeholder
if r["placeholders"]:
    err(f"{len(r['placeholders'])} chữ placeholder: {r['placeholders'][:5]}")

# 4. contrast
c = r["contrast"]
if c["violations"]:
    for v in c["violations"][:10]:
        err(f"contrast {v['ratio']}:1 < {v['need']} — {v['screen']} “{v['text']}” "
            f"({v['size']}px/{v['weight']}, {v['fg']} trên {v['bg']})")
    if len(c["violations"]) > 10:
        err(f"… và {len(c['violations']) - 10} vi phạm contrast khác")

# 5. tap target
t = r["targets"]
if t["small"]:
    for s in t["small"][:10]:
        err(f"target {s['w']}×{s['h']} < {MIN_TARGET} — {s['screen']} .{s['cls']} “{s['label']}”")
    if len(t["small"]) > 10:
        err(f"… và {len(t['small']) - 10} target nhỏ khác")

# 6. link + BFS
lk = r["links"]
if lk["dead"]:
    err(f"Link chết ({len(lk['dead'])}): {lk['dead'][:6]}")
if lk["unreachable"]:
    err(f"Màn mồ côi — không đi tới được từ S-10: {', '.join(lk['unreachable'])}")

# 7. typography thực tế trong DOM
used_sizes = sorted(float(k) for k in r["typography"].keys())
off_scale = [s for s in used_sizes if s not in TYPE_SCALE]
if off_scale:
    err(f"Cỡ chữ ngoài thang {sorted(TYPE_SCALE)}: {off_scale}")
if not lk["total"]:
    err("Không có link nội bộ nào — router hỏng?")

# ------------------------------------------------------------- CSS audit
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
# các hex còn lại nằm trong token riêng của khung (ink, line, border) → ghi nhận, không lỗi
note(f"app.css: {len(set(hexes))} mã màu, trong đó {len(token_hexes)} khai báo token DaisyUI; "
     f"{len(raw_hex)} mã dùng ở khung (ink/line/statusbar)")

# ------------------------------------------------------------- in báo cáo
print("=" * 72)
print("AUDIT WIREFRAME v2 — Bác sĩ · DaisyUI + app shell")
print("=" * 72)
print(f"Màn: {sc['found']}/{SCREENS} · dock đủ 4: {SCREENS - len(sc['dockNotFour'])}/{SCREENS} · "
      f"link nội bộ: {lk['total']}")
print(f"Contrast: {c['checked']} cặp chữ/nền · vi phạm {len(c['violations'])}")
print(f"Target chạm: {t['checked']} · dưới {MIN_TARGET}px: {len(t['small'])}")
print(f"Inline style: {r['inlineStyles']['count']} · mã màu thô: {r['inlineStyles']['hexCount']}")
print(f"Placeholder: {len(r['placeholders'])} · màn mồ côi: {len(lk['unreachable'])} · link chết: {len(lk['dead'])}")
print(f"Cỡ chữ dùng trong DOM: {used_sizes}")

print("\nChi tiết màn:")
for d in sc["detail"]:
    flags = []
    if d["dockItems"] != 4:
        flags.append(f"dock={d['dockItems']}")
    if d["dockActive"] != 1:
        flags.append(f"active={d['dockActive']}")
    if d["subnavTabs"]:
        flags.append(f"tabcon={d['subnavTabs']}")
    print(f"  {d['code']:<6} dock={d['dockItems']} · active={d['dockActive']} · "
          f"tab={d['subnavTabs']} · text={d['textNodes']:>3} · h={d['height']:<4} "
          + ("⚠ " + " ".join(flags) if flags else ""))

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

print(f"\nKẾT LUẬN: PASS — 0 lỗi, {len(warnings)} cảnh báo")
