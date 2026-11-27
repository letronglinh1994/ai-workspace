#!/usr/bin/env python3
"""Audit wireframe HTML — kiểm tính nhất quán thay cho 4 script audit của Figma.

Chạy:  python3 projects/gsv-mobile-app/ui/wireframe/audit-wireframe.py
Mục tiêu: mọi màn dựng từ cùng 1 bộ component + 1 thang token, không có giá trị rời.
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
HTML = (HERE / "index.html").read_text(encoding="utf-8")
CSS = (HERE / "wireframe.css").read_text(encoding="utf-8")

TYPE_SCALE = {12, 14, 16, 18, 24}
RADIUS_SCALE = {0, 8, 12, 16, 24, 999}
SPACING_SCALE = {0, 2, 4, 8, 12, 16, 24, 32}  # = token spacing/25…spacing/200
PLACEHOLDERS = ["Lorem", "TODO", "Label", "N/A", "Text 01", "Nội dung mẫu", "Frame 1", "Rectangle"]

errors, warnings = [], []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


# ---------------------------------------------------------------- screens
screens = re.findall(r'<div class="screen">(.*?)</nav>\s*</div>', HTML, re.S)
if not screens:
    err("Không tìm thấy .screen nào")

cap_re = re.compile(r'<span class="screen__code">(S-\d+)</span>')
codes = cap_re.findall(HTML)
if len(codes) != len(screens):
    err(f"{len(screens)} .screen nhưng {len(codes)} caption mã màn — mỗi màn phải có 1 caption")

for i, s in enumerate(screens, 1):
    tabs = s.count('class="tabbar__item')
    on = s.count("tabbar__item--on")
    appbar = s.count('class="appbar"')
    if tabs != 4:
        err(f"Màn #{i}: {tabs} tab bottom nav (phải = 4)")
    if on != 1:
        err(f"Màn #{i}: {on} tab active (phải = 1)")
    if appbar != 1:
        err(f"Màn #{i}: {appbar} app bar (phải = 1)")
    if "empty" not in s and s.count('class="row"') > 0 and s.count("row__title") != s.count("row__title"):
        err(f"Màn #{i}: row thiếu cấu trúc")

# ---------------------------------------------------------------- no inline style / raw colour
inline = re.findall(r'\sstyle="', HTML)
if inline:
    err(f"{len(inline)} chỗ dùng inline style — phải chuyển thành class trong wireframe.css")

raw_color = re.findall(r'(?:color|background|border-color)\s*:', HTML)
if raw_color:
    err(f"{len(raw_color)} khai báo màu trong HTML — màu chỉ sống trong :root của CSS")

# ---------------------------------------------------------------- placeholders
for word in PLACEHOLDERS:
    for m in re.finditer(rf'\b{re.escape(word)}\b', HTML):
        err(f"Placeholder '{word}' trong HTML")

# ---------------------------------------------------------------- CSS scale
for m in re.finditer(r'font-size:\s*([\d.]+)px', CSS):
    if int(float(m.group(1))) not in TYPE_SCALE:
        err(f"font-size {m.group(1)}px ngoài thang {sorted(TYPE_SCALE)}")
for m in re.finditer(r'border-radius:\s*([\d.]+)px', CSS):
    if int(float(m.group(1))) not in RADIUS_SCALE:
        err(f"border-radius {m.group(1)}px ngoài thang {sorted(RADIUS_SCALE)}")
for m in re.finditer(r'(?:padding|margin|gap)\s*:\s*([^;]+);', CSS):
    for n in re.findall(r'(\d+)px', m.group(1)):
        if int(n) not in SPACING_SCALE:
            err(f"khoảng cách {n}px ngoài thang {sorted(SPACING_SCALE)}")

# ---------------------------------------------------------------- contrast
def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def lum(h):
    c = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in hex_to_rgb(h)]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def css_var(name):
    key = name.lstrip("-")
    m = re.search(rf'--{key}:\s*(#[0-9a-fA-F]{{6}})', CSS)
    return m.group(1) if m else None


pairs = [
    ("--c-ink-900", "--c-surface", 4.5),
    ("--c-ink-700", "--c-surface", 4.5),
    ("--c-ink-500", "--c-surface", 4.5),
    ("--c-success-fg", "--c-success-bg", 4.5),
    ("--c-warn-fg", "--c-warn-bg", 4.5),
    ("--c-danger-fg", "--c-danger-bg", 4.5),
    ("--c-info-fg", "--c-info-bg", 4.5),
]
contrast_rows = []
for fg, bg, need in pairs:
    r = ratio(css_var(fg), css_var(bg))
    contrast_rows.append((fg.replace("--c-", ""), round(r, 2), need))
    if r < need:
        err(f"Contrast {fg} trên {bg} = {r:.2f} < {need}")

# ---------------------------------------------------------------- report
rows = HTML.count('class="row"')
chips = HTML.count('class="chip')
tab_items = sum(s.count('class="tabbar__item') for s in screens)
ph_count = sum(len(re.findall(rf"\b{w}\b", HTML)) for w in PLACEHOLDERS)
print("=" * 62)
print("AUDIT WIREFRAME HTML — GSV Mobile App")
print("=" * 62)
print(f"màn dựng        : {len(screens)}  ({', '.join(codes)})")
print(f"tab bottom nav  : {tab_items} ({4 * len(screens)} mong đợi)")
print(f"list row        : {rows}")
print(f"chip            : {chips}")
print(f"inline style    : {len(inline)}")
print(f"màu trong HTML  : {len(raw_color)}")
print(f"placeholder     : {ph_count}")
print("-" * 62)
print("Contrast (≥ 4.5:1 cho chữ thường):")
for name, r, need in contrast_rows:
    flag = "ok  " if r >= need else "FAIL"
    print(f"  {flag} {name:16s} {r:5.2f}:1")
print("-" * 62)
if errors:
    print(f"✗ {len(errors)} lỗi")
    for e in errors:
        print("  -", e)
if warnings:
    print(f"! {len(warnings)} cảnh báo")
    for w in warnings:
        print("  -", w)
if not errors:
    print("✓ PASS — 0 lỗi: mọi màn cùng khung, cùng 4 tab, không màu/size rời, contrast đạt")
sys.exit(1 if errors else 0)
