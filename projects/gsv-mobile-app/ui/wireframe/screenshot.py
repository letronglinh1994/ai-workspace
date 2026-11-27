#!/usr/bin/env python3
"""Chụp ảnh review của wireframe bằng Edge headless rồi cắt phần trắng thừa.

Cách chạy:
    python3 projects/gsv-mobile-app/ui/wireframe/screenshot.py
    python3 projects/gsv-mobile-app/ui/wireframe/screenshot.py --only picker

Vì sao cần script: ảnh board chụp ở khung cao 11000px nhưng nội dung chỉ ~6000-10000px,
phần còn lại là nền trắng do trình duyệt đệm → phải cắt, nếu không ảnh review rất nặng
và có khoảng trắng lớn ở cuối. Ảnh 1 màn luôn giữ đúng 460×990 để so layout.

Ghi chú: deep link dùng `#S-xx` (hash), nên mỗi màn phải chụp riêng — không chụp
nhiều màn trong 1 ảnh.
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
OUT = HERE / "preview"
EDGE = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"

PAGE_BG = (244, 245, 251)   # --color-base-200
WHITE = (255, 255, 255)

BOARDS = ["bac-si", "hotline", "ke-toan", "duoc-sy", "marketing", "admin"]
SCREENS = [("hotline", "S-40"), ("hotline", "S-50"), ("bac-si", "S-31")]
# 6 màn auth dùng chung 6 vai trò → chụp bằng vai trò admin (đủ nhánh chọn chi nhánh)
AUTH = ["S-00", "S-01", "S-02", "S-03", "S-04", "S-05"]


def shoot(name, url, size, trim=False):
    OUT.mkdir(exist_ok=True)
    path = OUT / name
    subprocess.run(
        [EDGE, "--headless", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
         "--force-device-scale-factor=1", "--virtual-time-budget=6000",
         f"--window-size={size}", f"--screenshot={path}", url],
        capture_output=True, timeout=180,
    )
    if trim:
        crop_tail(path)
    return path


def crop_tail(path, include_white=True, pad=40):
    """Cắt các hàng trống ở cuối ảnh (nền trang, và nền trắng đệm của trình duyệt)."""
    im = Image.open(path).convert("RGB")
    w, h = im.size
    px = im.load()

    def is_bg(p):
        if all(abs(p[i] - PAGE_BG[i]) <= 6 for i in range(3)):
            return True
        return include_white and all(p[i] >= 250 for i in range(3))

    last = h - 1
    while last > 0:
        if any(not is_bg(px[x, last]) for x in range(0, w, 3)):
            break
        last -= 1
    target = min(h, last + pad)
    if target < h:
        im.crop((0, 0, w, target)).save(path)
    return im.size[1] if target == h else target


def main():
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None

    if only in (None, "picker"):
        p = shoot("picker.png", f"file://{HERE}/index.html", "1260,1400")
        print("picker.png", "->", crop_tail(p, include_white=False))

    if only in (None, "board", *BOARDS):
        for role in BOARDS:
            if only not in (None, "board", role):
                continue
            p = shoot(f"board-{role}.png", f"file://{HERE}/app.html?role={role}&board=1", "1260,11000")
            print(f"board-{role}.png", "->", crop_tail(p))

    if only in (None, "screen", *[s for _, s in SCREENS]):
        for role, code in SCREENS:
            if only not in (None, "screen", code):
                continue
            p = shoot(f"screen-{code}.png", f"file://{HERE}/app.html?role={role}#{code}", "460,990")
            print(f"screen-{code}.png", "->", Image.open(p).size)

    if only in (None, "auth", *AUTH):
        for code in AUTH:
            if only not in (None, "auth", code):
                continue
            p = shoot(f"auth-{code}.png", f"file://{HERE}/app.html?role=admin#{code}", "460,990")
            print(f"auth-{code}.png", "->", Image.open(p).size)


if __name__ == "__main__":
    main()
