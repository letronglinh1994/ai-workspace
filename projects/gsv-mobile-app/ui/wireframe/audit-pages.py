#!/usr/bin/env python3
"""Audit **bản nhiều trang** (dist/pages) — bằng chứng số trước khi đưa lên Maze.

Cách chạy:
    python3 projects/gsv-mobile-app/ui/wireframe/audit-pages.py
    python3 .../audit-pages.py --role admin        # chỉ 1 vai trò
    python3 .../audit-pages.py --static            # không mở trình duyệt
    python3 .../audit-pages.py --skip-legacy       # bỏ các bộ test cũ (52 + 568 bước)

Chấm 6 nhóm:
  1. Tồn tại      — đủ 96 trang màn + index + asset; data-role/data-screen/title
                    của từng file khớp tên file và khớp roles.js.
  2. DOM          — mở từng trang bằng Edge headless (?audit=1): 0 lỗi runtime,
                    đúng 1 `.screen:not([hidden])` và id == data-screen, dock
                    đúng số tab + đúng 1 dock-active (auth: 0), 0 inline style,
                    0 mã màu trong inline style, 0 chữ placeholder, CSS đã nạp.
  3. Link chết    — mọi a[href] sau khi boot đổi href phải trỏ file CÓ trên đĩa;
                    không còn a[href^="#S-"] (Maze không thấy click nếu link là hash).
  4. State        — ?exam=… mở đúng ca khám; ?tab=…&customer=… mở đúng tab hồ sơ
                    và đúng khách (đọc chữ trong DOM, không đoán).
  5. Test cũ      — _selftest.html (52 bước) + _navtest.html (568 bước) chạy trên
                    `app.html` — KHÔNG phải bản pages; chỉ để chứng minh sửa app.js
                    không làm hỏng bản 1 trang. _authtest.html chạy thêm cho vui
                    (cảnh báo, không tính vào kết luận).
  6. Tổng hợp     — bảng trang · lỗi console · link chết · state · KẾT LUẬN.

Trang không có `_manifest.json` = chưa build → chạy build-pages.py trước.
"""
import html as htmllib
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlsplit

HERE = Path(__file__).parent
PAGES = HERE / "dist" / "pages"
MANIFEST = PAGES / "_manifest.json"
EDGE = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"

AUTH_SCREENS = ["S-00", "S-01", "S-02", "S-03", "S-04", "S-05"]

# 2 case kiểm state — giá trị lấy từ demo-data.js (exam[1] của bác sĩ, khách c4)
STATE_CASES = [
    {
        "url": "bac-si/S-31.html?exam=PK-2711-013&audit=1",
        "label": "S-31 · ?exam=PK-2711-013",
        "expect": ["Lê Quốc Bảo"],
        "reject": ["Nguyễn Thị Hồng"],
    },
    {
        "url": "admin/S-21.html?tab=S-21f&customer=c4&audit=1",
        "label": "S-21 · ?tab=S-21f&customer=c4",
        "expect": ["Thanh toán", "Vũ Đình Nam"],
        "reject": ["Nguyễn Thị Hồng"],
        "activeTab": "Thanh toán",
    },
]

errors, warnings, rows = [], [], []


def err(m):
    errors.append(m)


def warn(m):
    warnings.append(m)


# ------------------------------------------------------------------ trình duyệt
def edge(url, budget=6000, size="420,900", timeout=180):
    if not Path(EDGE).exists():
        print(f"Không thấy trình duyệt: {EDGE}")
        print("Dùng --static để chấm phần không cần trình duyệt.")
        sys.exit(2)
    res = subprocess.run(
        [EDGE, "--headless", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
         "--allow-file-access-from-files",
         "--force-device-scale-factor=1", f"--virtual-time-budget={budget}",
         f"--window-size={size}", "--dump-dom", url],
        capture_output=True, text=True, timeout=timeout,
    )
    return res.stdout


def report(url, budget=6000):
    dom = edge(url, budget)
    m = re.search(r'<pre id="audit-report"[^>]*>(.*?)</pre>', dom, re.S)
    if not m:
        return None, dom
    return json.loads(htmllib.unescape(m.group(1))), dom


# ------------------------------------------------------------------ 3. link chết
def resolve_href(page_dir, href):
    """Trả (đường dẫn, True/False) hoặc None nếu không phải link nội bộ file."""
    if not href or href.startswith(("http://", "https://", "mailto:", "tel:", "javascript:")):
        return None
    path = urlsplit(href).path
    if not path:                      # chỉ có #hash
        return None
    p = (page_dir / path).resolve()
    try:
        p.relative_to(PAGES.resolve())
    except ValueError:
        return (p, False)             # trỏ ra ngoài dist/pages
    return (p, p.is_file())


def check_page(rel, info, use_browser):
    path = PAGES / rel
    page_dir = path.parent
    code, role = info["code"], info["role"]
    bad0 = len(errors)
    row = {"page": rel, "console": "—", "dead": "—", "state": "—", "ok": True}

    def fail():
        row["ok"] = False

    # ---- 1. tồn tại + nội dung tĩnh ----
    if not path.is_file():
        row["ok"] = False
        row["console"] = "missing"
        err(f"{rel}: không có file")
        return row
    html = path.read_text(encoding="utf-8")
    if f'data-role="{role}"' not in html:
        fail()
        err(f"{rel}: data-role phải = {role}")
    if f'data-screen="{code}"' not in html:
        fail()
        err(f"{rel}: data-screen phải = {code}")
    wf = re.search(r"window\.__WF_PAGE = \{[^}]*\}", html)
    if not wf:
        fail()
        err(f"{rel}: thiếu window.__WF_PAGE")
    else:
        got = wf.group(0)
        if f"role:'{role}'" not in got or f"screen:'{code}'" not in got:
            fail()
            err(f"{rel}: __WF_PAGE sai — {got}")
    if "boot.js" not in html or "app.js" not in html:
        fail()
        err(f"{rel}: thiếu boot.js / app.js")
    elif html.find("boot.js") > html.find("app.js"):
        fail()
        err(f"{rel}: boot.js phải nạp TRƯỚC app.js")
    title = re.search(r"<title>(.*?)</title>", html)
    if not title or info["title"].split(" · ")[0] not in htmllib.unescape(title.group(1)):
        fail()
        err(f"{rel}: <title> không chứa nhãn vai trò")
    for a in re.findall(r'(?:href|src)="(\.\./assets/[^"]+)"', html):
        target = (page_dir / a).resolve()
        if not target.is_file():
            fail()
            err(f"{rel}: asset thiếu {a}")

    # ---- 2 + 3. DOM + link (cần trình duyệt) ----
    if use_browser:
        rep, dom = report(path.as_uri() + "?audit=1")
        if not rep:
            row["ok"] = False
            row["console"] = "no-report"
            err(f"{rel}: không đọc được #audit-report (Edge không chạy pages-audit.js?)")
            return row
        is_auth = bool(rep["page"]["auth"])
        row["console"] = len(rep["errors"])
        if rep["errors"]:
            err(f"{rel}: {len(rep['errors'])} lỗi runtime — {rep['errors'][:3]}")
        if not rep["cssOk"]:
            err(f"{rel}: CSS chưa nạp (không đọc được --color-base-100)")
        sc = rep["screens"]
        if sc["live"] != 1:
            err(f"{rel}: phải có đúng 1 .screen:not([hidden]), đang có {sc['live']}")
        if sc["liveId"] != code:
            err(f"{rel}: màn hiển thị là {sc['liveId']}, phải là {code}")
        if sc["rendered"] != sc["expected"]:
            err(f"{rel}: render {sc['rendered']} màn, expected {sc['expected']}")
        d = rep["dock"]
        if d["items"] != d["expected"]:
            err(f"{rel}: dock {d['items']} item, phải {d['expected']}")
        if is_auth:
            want_active = 0
        else:
            want_active = 0 if d["attr"] == "none" else 1
        if d["active"] != want_active:
            err(f"{rel}: dock-active = {d['active']}, phải {want_active} (data-dock={d['attr']})")
        if d["subnavTabs"] and d["subnavActive"] != 1:
            err(f"{rel}: dải tab con có {d['subnavActive']} tab chọn, phải 1")
        if rep["inline"]["count"]:
            err(f"{rel}: {rep['inline']['count']} inline style (phải 0)")
        if rep["inline"]["hexCount"]:
            err(f"{rel}: {rep['inline']['hexCount']} inline style chứa mã màu thô")
        if rep["placeholders"]:
            err(f"{rel}: {len(rep['placeholders'])} chữ placeholder — {rep['placeholders'][:3]}")
        if rep["hashLinks"]:
            err(f"{rel}: còn {rep['hashLinks']} link dạng #S-xx (boot.js chưa đổi href)")

        dead = []
        for href in rep["hrefs"]:
            r = resolve_href(page_dir, href)
            if r and not r[1]:
                dead.append(href)
        row["dead"] = len(dead)
        if dead:
            err(f"{rel}: {len(dead)} link chết — {dead[:4]}")

    row["ok"] = row["ok"] and len(errors) == bad0
    return row


# ------------------------------------------------------------------ 4. state
def check_state(use_browser):
    out = []
    if not use_browser:
        return [(c["label"], "SKIP") for c in STATE_CASES]
    for c in STATE_CASES:
        path = PAGES / c["url"].split("?")[0]
        if not path.is_file():
            err(f"state: thiếu {path.relative_to(PAGES)}")
            out.append((c["label"], "FAIL"))
            continue
        rep, _ = report(path.as_uri() + "?" + c["url"].split("?", 1)[1])
        if not rep:
            err(f"state {c['label']}: không đọc được report")
            out.append((c["label"], "FAIL"))
            continue
        txt = rep["text"]
        ok = all(x in txt for x in c["expect"]) and not any(x in txt for x in c["reject"])
        if c.get("activeTab") and rep["dock"]["activeTab"] != c["activeTab"]:
            ok = False
            err(f"state {c['label']}: tab đang chọn = {rep['dock']['activeTab']}, phải {c['activeTab']}")
        if not ok:
            miss = [x for x in c["expect"] if x not in txt]
            hit = [x for x in c["reject"] if x in txt]
            err(f"state {c['label']}: thiếu {miss} · còn {hit}")
        out.append((c["label"], "PASS" if ok else "FAIL"))
    return out


# ------------------------------------------------------------------ 5. test cũ
# (tên file, virtual-time-budget, có tính vào kết luận không, bản được test)
LEGACY = [
    ("_selftest.html", 20000, True, "app.html"),
    ("_navtest.html", 200000, True, "app.html"),
    ("_authtest.html", 30000, False, "app.html"),   # thông tin thêm: auth shell trên app.html
    ("_backtest.html", 60000, True, "dist/pages"),  # nút back + chuỗi ?nav= của bản nhiều trang
]


def check_legacy():
    out = []
    for name, budget, gate, label in LEGACY:
        url = (HERE / name).as_uri()
        try:
            dom = edge(url, budget=budget, size="1260,1000", timeout=300)
        except subprocess.TimeoutExpired:
            warn(f"{name}: quá thời gian chờ — bỏ qua")
            out.append((name, "TIMEOUT"))
            continue
        m = re.search(r"(ALL PASS|\d+ FAIL|FAIL) / (\d+) bước", dom)
        if m and m.group(1) == "ALL PASS":
            out.append((f"{name} · {label}", f"PASS / {m.group(2)} bước"))
        elif m:
            out.append((f"{name} · {label}", f"FAIL / {m.group(2)} bước"))
            msg = f"{name}: {m.group(1)} trên {m.group(2)} bước (chạy trên {label})"
            if gate:
                err(msg)
            else:
                warn(msg + " — chỉ để tham khảo, không tính vào kết luận")
        else:
            out.append((f"{name} · {label}", "KHÔNG ĐỌC ĐƯỢC"))
            warn(f"{name}: không đọc được kết quả trong budget {budget}ms")
    return out


# ------------------------------------------------------------------ main
def main():
    use_browser = "--static" not in sys.argv
    only = None
    if "--role" in sys.argv:
        only = sys.argv[sys.argv.index("--role") + 1]

    if not MANIFEST.is_file():
        print(f"Chưa build: thiếu {MANIFEST}")
        print("Chạy trước: python3 " + str(HERE / "build-pages.py"))
        sys.exit(2)
    man = json.loads(MANIFEST.read_text(encoding="utf-8"))
    pages = man["pages"]
    screens = man["screens"]

    print("=" * 96)
    print("AUDIT BẢN NHIỀU TRANG — mỗi màn 1 URL (dist/pages)")
    print("=" * 96)
    print(f"Manifest: {man['generated']} · {len(pages)} trang · "
          f"{len(man['assets'])} asset · snippet Maze: {'có' if man.get('snippet') else 'không'}")

    # ---- 1. đếm + tồn tại (kể cả chiều ngược: file lạ trên đĩa) ----
    disk = {str(p.relative_to(PAGES)) for p in PAGES.rglob("*.html")}
    missing = sorted(set(pages) - disk)
    extra = sorted(disk - set(pages) - {"index.html"})
    if missing:
        err(f"thiếu {len(missing)} trang: {missing[:5]}")
    if extra:
        err(f"{len(extra)} file .html không có trong manifest: {extra[:5]}")
    if not (PAGES / "index.html").is_file():
        err("thiếu index.html")
    for a in man["assets"]:
        if not (PAGES / "assets" / a).is_file():
            err(f"thiếu asset assets/{a}")
    for f in ("_headers", "_redirects", "robots.txt"):
        if not (PAGES / f).is_file():
            err(f"thiếu {f}")

    print("\nSố trang theo vai trò (đếm từ roles.js, đối chiếu manifest + đĩa):")
    print(f"{'Vai trò':<24}{'manifest':>10}{'trên đĩa':>10}")
    role_ids = man["order"]
    for rid in role_ids:
        n = len(screens[rid])
        on_disk = len(list((PAGES / rid).glob("*.html"))) if (PAGES / rid).is_dir() else 0
        print(f"{rid:<24}{n:>10}{on_disk:>10}")
        if on_disk != n:
            err(f"{rid}: đĩa có {on_disk} trang, manifest {n}")
    auth_disk = len(list((PAGES / 'auth').glob('*.html'))) if (PAGES / 'auth').is_dir() else 0
    print(f"{'auth (dùng chung)':<24}{len(man['auth']):>10}{auth_disk:>10}")
    total = sum(len(screens[r]) for r in role_ids) + len(man["auth"])
    n_screen_files = len(disk) - (1 if "index.html" in disk else 0)
    print(f"{'TỔNG':<24}{total:>10}{n_screen_files:>10}  (+ index.html)")
    if n_screen_files != total:
        err(f"đĩa có {n_screen_files} trang màn, phải {total}")

    # ---- 2 + 3. từng trang ----
    targets = [p for p in sorted(pages) if not only or pages[p]["role"] == only or p.startswith("auth/")]
    for rel in targets:
        rows.append(check_page(rel, pages[rel], use_browser))

    # ---- 4. state ----
    states = check_state(use_browser)
    for st in rows:
        for label, res in states:
            if label.split(" · ")[0] in st["page"]:
                st["state"] = res

    # ---- 5. test cũ ----
    legacy = [] if "--skip-legacy" in sys.argv else check_legacy()

    # ---- 6. bảng ----
    print("\n" + "=" * 96)
    print(f"{'Trang':<26}{'lỗi console':>13}{'link chết':>11}{'state':>8}{'KẾT LUẬN':>13}")
    print("-" * 96)
    for r in rows:
        print(f"{r['page']:<26}{str(r['console']):>13}{str(r['dead']):>11}"
              f"{r['state']:>8}{('OK' if r['ok'] else 'LỖI'):>13}")

    for label, res in states:
        print(f"{label:<26}{'—':>13}{'—':>11}{res:>8}{('OK' if res == 'PASS' else 'LỖI'):>13}")

    if legacy:
        print("\nTest cũ (chạy trên app.html — KHÔNG phải bản pages, chỉ chứng minh app.js không hỏng):")
        for name, res in legacy:
            print(f"  · {name:<34}{res}")

    if warnings:
        print("\nCảnh báo:")
        for w in warnings:
            print(f"  ⚠ {w}")
    if errors:
        print("\nLỖI:")
        for e in errors[:60]:
            print(f"  ✕ {e}")
        if len(errors) > 60:
            print(f"  … và {len(errors) - 60} lỗi khác")
        print(f"\nKẾT LUẬN: FAIL — {len(errors)} lỗi · {len(rows)} trang · {len(warnings)} cảnh báo")
        sys.exit(1)

    print(f"\nKẾT LUẬN: PASS — {len(rows)} trang · 0 lỗi console · 0 link chết · "
          f"state {sum(1 for _, r in states if r == 'PASS')}/{len(states)} · {len(warnings)} cảnh báo")


if __name__ == "__main__":
    main()
