#!/usr/bin/env python3
"""Build **bản NHIỀU TRANG** của wireframe — mỗi màn = 1 URL thật.

Vì sao cần: Maze (và mọi công cụ usability) chỉ ghi nhận click khi URL đổi theo
màn. Bản `app.html` là SPA 1 URL (`?role=<id>#S-31`) → Maze báo
"no clicks were detected". Script này tách mỗi màn ra 1 file HTML riêng để
deploy Cloudflare Pages (hoặc mở bằng file://) và test trên Maze.

Cách chạy:
    python3 projects/gsv-mobile-app/ui/wireframe/build-pages.py
    python3 .../build-pages.py --snippet ~/maze-snippet.html   # chèn Maze vào <head>
    python3 .../build-pages.py --out /tmp/pages                # đổi thư mục ra

Kết quả: projects/gsv-mobile-app/ui/wireframe/dist/pages/  (gitignore như dist/)
    index.html                     màn chọn vai trò (không nạp app.js)
    _headers  _redirects  robots.txt
    _manifest.json                 danh sách trang đã build (audit-pages.py đọc)
    assets/  daisyui.css app.css picker.css roles.js demo-data.js
             app.js boot.js pages-audit.js maze.js
    <role>/S-xx.html               mỗi màn 1 trang (13+21+14+8+14+20 = 90)
    auth/S-00.html … S-05.html     6 màn trước phiên, dùng chung 6 vai trò

KHÔNG đổi nội dung/luồng/dữ liệu demo, KHÔNG đổi look: mọi trang nạp đúng
app.css + app.js như app.html; khác biệt duy nhất là boot.js (đổi href thành
đường dẫn thật + mang state qua query).

Số trang được ĐẾM LẠI từ roles.js mỗi lần build và so với bảng EXPECTED —
lệch là script dừng, không build ra bản sai.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).parent
DEFAULT_OUT = HERE / "dist" / "pages"

# Số màn mỗi vai trò = roleAllScreens(id) (màn của vai trò + frame link chéo).
# Nguồn: ux/sitemap-by-role.md (bản 4) · roles.js `count` + `cross`.
EXPECTED = {
    "bac-si": 13,
    "hotline": 21,
    "ke-toan": 14,
    "duoc-sy": 8,      # 7 màn của vai trò + 1 frame link chéo S-21
    "marketing": 14,
    "admin": 20,
}
EXPECTED_AUTH = ["S-00", "S-01", "S-02", "S-03", "S-04", "S-05"]
AUTH_LABEL = "Trước phiên"

# file nguồn → file trong dist/pages/assets/
ASSETS = [
    ("vendor/daisyui.css", "daisyui.css"),
    ("app.css", "app.css"),
    ("picker.css", "picker.css"),
    ("roles.js", "roles.js"),
    ("demo-data.js", "demo-data.js"),
    ("app.js", "app.js"),
    ("boot.js", "boot.js"),
    ("pages-audit.js", "pages-audit.js"),
    ("maze.js", "maze.js"),
]

HEADERS = """# Cloudflare Pages — bản test nội bộ (Maze / usability)
/assets/*
  Cache-Control: no-cache

/*.html
  Cache-Control: no-cache

/*
  X-Robots-Tag: noindex
"""

def build_redirects(order):
    """_redirects của Cloudflare Pages: chỉ cần luật cho đường dẫn gốc thư mục —
    Pages tự phục vụ /bac-si/S-10 cho file S-10.html. Liệt kê từng vai trò thay vì
    dùng placeholder /:role/ để /auth/ không bị đẩy sang /auth/S-10.html (404)."""
    lines = [
        "# Chỉ luật cho đường dẫn gốc thư mục (không có tên file).",
        "# Đích KHÔNG ghi .html: Workers assets tự bỏ .html khi phục vụ; ghi .html",
        "# vào đây sẽ bị chuẩn hoá ngược lại và Cloudflare báo 'infinite loop'.",
        "# '/' không cần luật: index.html được phục vụ tự động.",
    ]
    for rid in order:
        lines.append(f"/{rid:<18} /{rid}/S-10           200")
    lines.append("/auth/             /auth/S-00          200")
    return "\n".join(lines) + "\n"

ROBOTS = "User-agent: *\nDisallow: /\n"

PAGE = """<!doctype html>
<html lang="vi" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="../assets/daisyui.css">
<link rel="stylesheet" href="../assets/app.css">
{snippet}</head>
<body data-role="{role}" data-screen="{code}">

<header class="pagebar" id="pagebar"></header>

<div id="app"></div>

<script src="../assets/roles.js"></script>
<script src="../assets/demo-data.js"></script>
<script>window.__WF_PAGE = {{role:'{role}', screen:'{code}'{auth}}};</script>
<script src="../assets/boot.js"></script>
<script src="../assets/pages-audit.js"></script>
<script src="../assets/maze.js"></script>
<script src="../assets/app.js"></script>
</body>
</html>
"""


# ----------------------------------------------------------------- đọc roles.js
def _strip_comments(src):
    src = re.sub(r"/\*.*?\*/", "", src, flags=re.S)
    return "\n".join("" if ln.strip().startswith("//") else ln for ln in src.split("\n"))


def _js_to_json(text):
    """Chuyển object literal của roles.js → JSON (chỉ dùng khi không có node)."""
    text = re.sub(r"'((?:[^'\\]|\\.)*)'", lambda m: json.dumps(m.group(1)), text)
    text = re.sub(r"([{,]\s*)([A-Za-z_$][A-Za-z0-9_$]*)(\s*:)", r'\1"\2"\3', text)
    text = re.sub(r",(\s*[}\]])", r"\1", text)
    return json.loads(text)


def _roles_via_node():
    js = (
        "global.window = {};\n"
        "require(%s);\n"
        "var out = {order: window.ROLE_ORDER, auth: window.AUTH_SCREENS, roles: {}, all: {}};\n"
        "window.ROLE_ORDER.forEach(function (id) {\n"
        "  out.roles[id] = window.ROLES[id];\n"
        "  out.all[id] = window.roleAllScreens(id);\n"
        "});\n"
        "process.stdout.write(JSON.stringify(out));\n"
    ) % json.dumps(str(HERE / "roles.js"))
    res = subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=60)
    if res.returncode != 0:
        raise RuntimeError(res.stderr.strip()[:400])
    return json.loads(res.stdout)


def _roles_via_python():
    src = _strip_comments((HERE / "roles.js").read_text(encoding="utf-8"))
    m = re.search(r"window\.ROLES\s*=\s*\{", src)
    if not m:
        raise RuntimeError("không thấy window.ROLES trong roles.js")
    start = m.end() - 1
    depth, i, in_str = 0, start, False
    while i < len(src):
        ch = src[i]
        if in_str:
            if ch == "\\":
                i += 2
                continue
            if ch == "'":
                in_str = False
        else:
            if ch == "'":
                in_str = True
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    break
        i += 1
    roles = _js_to_json(src[start:i + 1])

    order = json.loads(
        json.dumps(re.search(r"window\.ROLE_ORDER\s*=\s*(\[[^\]]*\])", src).group(1).replace("'", '"'))
    )
    auth = json.loads(
        json.dumps(re.search(r"window\.AUTH_SCREENS\s*=\s*(\[[^\]]*\])", src).group(1).replace("'", '"'))
    )

    def screens(r):
        out = []

        def add(c):
            if c and c not in out:
                out.append(c)

        for t in r.get("tabs", []):
            add(t.get("root"))
            for s in t.get("subs", []) or []:
                for c in (s.get("screens") or [s.get("root")]):
                    add(c)
        for c in (r.get("outside") or {}):
            add(c)
        return out

    def all_screens(r):
        out = screens(r)
        for c in (r.get("cross") or {}):
            if c not in out:
                out.append(c)
        return out

    return {
        "order": order,
        "auth": auth,
        "roles": roles,
        "all": {i: all_screens(roles[i]) for i in order},
    }


def load_roles():
    if shutil.which("node"):
        try:
            return _roles_via_node(), "node"
        except Exception as e:                       # noqa: BLE001
            print(f"  · node lỗi ({e}) → dùng bộ đọc Python")
    return _roles_via_python(), "python"


def screen_titles():
    """Mã màn → title, đọc từ app.js (SCREENS['S-xx'] = { title: '…' })."""
    src = (HERE / "app.js").read_text(encoding="utf-8")
    return {
        m.group(1): m.group(2)
        for m in re.finditer(r"SCREENS\['([^']+)'\]\s*=\s*\{\s*title:\s*'([^']*)'", src)
    }


# ------------------------------------------------------------------ trang chọn
PICKER_REPLACEMENTS = [
    ('<link rel="stylesheet" href="picker.css">',
     '<link rel="stylesheet" href="assets/picker.css">'),
    ('<script src="roles.js"></script>',
     '<script src="assets/roles.js"></script>'),
    ('<a href="app.html#S-00">Luồng đăng nhập',
     '<a href="auth/S-00.html">Luồng đăng nhập'),
    ("""        '<a class="btn-enter" href="app.html?role=' + id + '">Mở wireframe ' + arrow + '</a>' +
        '<a class="btn-board" href="app.html?role=' + id + '&amp;board=1">' + grid + ' Xem board</a>' +""",
     """        '<a class="btn-enter" href="' + id + '/S-10.html">Mở wireframe ' + arrow + '</a>' +"""),
    ("""<p>Mỗi vai trò có bộ tab và màn riêng theo sitemap bản 4. Chạm <b>Mở wireframe</b> để thao tác luồng thật trên khung 375×812; <b>Xem board</b> để xem toàn bộ màn của vai trò đó trên một trang.</p>""",
     """<p>Mỗi vai trò có bộ tab và màn riêng theo sitemap bản 4. Chạm <b>Mở wireframe</b> để thao tác luồng thật trên khung 375×812. <b>Bản nhiều trang:</b> mỗi màn là một URL riêng (<code>bac-si/S-31.html</code>) để test trên Maze / Cloudflare Pages.</p>"""),
    ("""<li>Deep link: <code>app.html?role=&lt;id&gt;#S-31</code> · board: <code>app.html?role=&lt;id&gt;&amp;board=1</code></li>""",
     """<li>Mỗi màn là 1 URL: <code>&lt;role&gt;/S-31.html</code> · state đi theo query: <code>?exam=…</code> · <code>?tab=S-21f&amp;customer=c4</code></li>"""),
]


def build_picker(snippet=""):
    html = (HERE / "index.html").read_text(encoding="utf-8")
    for old, new in PICKER_REPLACEMENTS:
        if old not in html:
            raise SystemExit(
                "index.html đã đổi cấu trúc — build-pages.py không thay được:\n" + old[:120]
            )
        html = html.replace(old, new)
    # nút thứ 2 đã bỏ → nhãn "Quy ước" giữ nguyên, chỉ cần chắc không còn app.html
    if "app.html" in html:
        left = [ln.strip() for ln in html.split("\n") if "app.html" in ln]
        raise SystemExit("index.html còn tham chiếu app.html:\n" + "\n".join(left))
    # Snippet Maze phải có cả ở màn chọn vai trò: participant mở site từ URL gốc,
    # thiếu snippet ở đây là mất heatmap/click path của bước đầu tiên.
    if snippet and snippet.strip()[:60] not in html:
        if "</head>" not in html:
            raise SystemExit("index.html thiếu </head> — không chèn được snippet analytics")
        html = html.replace("</head>", snippet + "</head>", 1)
    return html


# ------------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(description="Build wireframe bản nhiều trang")
    ap.add_argument("--out", default=str(DEFAULT_OUT), help="thư mục ra (mặc định dist/pages)")
    ap.add_argument("--snippet", default=None, help="file snippet analytics chèn vào <head> (mặc định clarity-snippet.html)")
    args = ap.parse_args()

    out = Path(args.out).expanduser().resolve()
    data, how = load_roles()
    order, roles, auth = data["order"], data["roles"], data["auth"]
    allscreens = data["all"]
    titles = screen_titles()

    # --- chốt số trang: lệch là dừng ---
    bad = []
    for rid in order:
        exp = EXPECTED.get(rid)
        got = len(allscreens[rid])
        if exp is None or exp != got:
            bad.append(f"{rid}: build {got} ≠ EXPECTED {exp}")
    if sorted(order) != sorted(EXPECTED):
        bad.append(f"ROLE_ORDER = {order} ≠ {sorted(EXPECTED)}")
    if auth != EXPECTED_AUTH:
        bad.append(f"AUTH_SCREENS = {auth} ≠ {EXPECTED_AUTH}")
    if bad:
        raise SystemExit("Số màn không khớp bảng chốt:\n  " + "\n  ".join(bad))

    snippet = ""
    # Mặc định dùng clarity-snippet.html (Clarity project zkj24bjb92) nếu có;
    # --snippet vẫn override được cho công cụ khác.
    default_snip = HERE / "clarity-snippet.html"
    if not args.snippet and default_snip.exists():
        args.snippet = str(default_snip)
    if args.snippet:
        snip = Path(args.snippet).expanduser()
        if not snip.exists():
            raise SystemExit(f"không thấy snippet: {snip}")
        snippet = snip.read_text(encoding="utf-8").strip() + "\n"

    if out.exists():
        shutil.rmtree(out)
    (out / "assets").mkdir(parents=True)

    # --- assets ---
    for src, dst in ASSETS:
        shutil.copyfile(HERE / src, out / "assets" / dst)
    (out / "assets" / "maze.js").write_text(
        "/* Snippet Maze đã được chèn vào <head> của mọi trang (build --snippet).\n"
        "   File này để rỗng cho khỏi khởi tạo Maze 2 lần. */\n"
        if snippet else (HERE / "maze.js").read_text(encoding="utf-8"),
        encoding="utf-8",
    )

    # --- trang màn ---
    pages = {}
    for rid in order:
        d = out / rid
        d.mkdir()
        for code in allscreens[rid]:
            name = titles.get(code, "Màn " + code)
            title = f"{roles[rid]['label']} · {code} · {name}"
            html = PAGE.format(title=_esc(title), role=rid, code=code, snippet=snippet, auth="")
            (d / f"{code}.html").write_text(html, encoding="utf-8")
            pages[f"{rid}/{code}.html"] = {"role": rid, "code": code, "title": title}

    authdir = out / "auth"
    authdir.mkdir()
    for code in auth:
        name = titles.get(code, "Màn " + code)
        title = f"{AUTH_LABEL} · {code} · {name}"
        html = PAGE.format(
            title=_esc(title), role="bac-si", code=code, snippet=snippet, auth=", auth:true"
        )
        (authdir / f"{code}.html").write_text(html, encoding="utf-8")
        pages[f"auth/{code}.html"] = {"role": "bac-si", "code": code, "title": title, "auth": True}

    # --- index + file deploy ---
    (out / "index.html").write_text(build_picker(snippet), encoding="utf-8")
    (out / "_headers").write_text(HEADERS, encoding="utf-8")
    (out / "_redirects").write_text(build_redirects(order), encoding="utf-8")
    (out / "robots.txt").write_text(ROBOTS, encoding="utf-8")

    manifest = {
        "generated": datetime.now().isoformat(timespec="seconds"),
        "assets": [a[1] for a in ASSETS],
        "order": order,
        "auth": auth,
        "screens": {rid: allscreens[rid] for rid in order},
        "pages": pages,
        "snippet": bool(snippet),
    }
    (out / "_manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8"
    )

    # --- bảng số ---
    print("=" * 62)
    print("BUILD BẢN NHIỀU TRANG — dist/pages")
    print("=" * 62)
    print(f"{'Vai trò':<24}{'mã sitemap':>10}{'trang':>8}")
    total = 0
    for rid in order:
        n = len(allscreens[rid])
        total += n
        print(f"{roles[rid]['label']:<24}{roles[rid]['count']['roles']:>10}{n:>8}")
    print(f"{'Auth S-00…S-05':<24}{len(auth):>10}{len(auth):>8}")
    print(f"{'TỔNG':<24}{'':>10}{total + len(auth):>8}")
    print(f"\n+ index.html · {len(ASSETS)} asset · _headers · _redirects · robots.txt · _manifest.json")
    print(f"Đọc roles.js bằng: {how} · snippet Maze: {'có' if snippet else 'không'}")
    print(f"→ {out}")
    print("\nKiểm tiếp: python3 " + str(HERE / "audit-pages.py"))


def _esc(s):
    return (
        str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
    )


if __name__ == "__main__":
    main()
