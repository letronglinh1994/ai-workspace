#!/usr/bin/env python3
"""Đóng gói wireframe thành **1 file HTML duy nhất** để gửi khách review.

Cách chạy:
    python3 projects/gsv-mobile-app/ui/wireframe/build-single.py

Kết quả: projects/gsv-mobile-app/ui/wireframe/dist/gsv-staff-wireframe.html
  · 1 file, không thư mục kèm theo, không CDN, không cần mạng
  · mở bằng Chrome / Edge / Safari / Firefox, double-click là chạy
  · có màn chọn 6 vai trò, nút Xem board / Xem 1 màn / Đổi vai trò

Vì sao phải build: bản nhiều file cần `vendor/daisyui.css` + `app.css` + 4 file JS,
nên copy mỗi `bac-si.html` (giờ chỉ là redirect) sẽ trắng trang. Script này inline
toàn bộ CSS/JS và thêm lớp điều hướng riêng cho chế độ 1 file:
  #picker            → màn chọn vai trò
  #role:<id>         → 1 màn tương tác của vai trò
  #board:<id>        → board cả bộ màn của vai trò
  #S-xx              → deep link màn (theo vai trò đang mở)
"""
import re
from pathlib import Path

HERE = Path(__file__).parent
OUT_DIR = HERE / "dist"
OUT = OUT_DIR / "gsv-staff-wireframe.html"


def read(name):
    return (HERE / name).read_text(encoding="utf-8")


# CSS/JS được nhúng nguyên văn; chỉ chặn thẻ đóng sớm nếu có </script> trong JS.
def js_safe(src):
    return src.replace("</script>", "<\\/script>")


TEMPLATE = """<!doctype html>
<html lang="vi" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GSV Staff App · Wireframe 6 vai trò (bản gửi review)</title>
<style>
__DAISYUI__
</style>
<style>
__APPCSS__
</style>
<style>
/* ---------- lớp chỉ có ở bản 1 file (không ảnh hưởng bản nhiều file) ---------- */
.xbar {
  position: sticky; top: 0; z-index: 55;
  display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px;
  width: 100%; max-width: 1180px; margin: 0 auto 16px; padding: 8px 12px;
  background: var(--color-base-100); border: 1px solid var(--line);
  border-radius: 12px; box-shadow: var(--shadow-1);
  font-size: 12px; color: var(--ink-2);
}
.xbar[hidden], .xpick[hidden] { display: none !important; }
.xbar__role {
  display: inline-flex; align-items: center; min-height: 28px; padding: 0 12px;
  background: var(--color-primary); color: var(--color-primary-content);
  border-radius: 999px; font-weight: 600;
}
.xbar__meta { margin-right: auto; color: var(--ink-3); }
.xbar__btn {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 40px; padding: 0 12px;
  background: var(--color-base-100); color: var(--color-base-content);
  border: 1px solid var(--line-strong); border-radius: 8px;
  font: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
}
.xbar__btn:hover { background: var(--color-base-200); }
.xbar__btn[hidden] { display: none !important; }
.xpick__auth { margin: 16px 0 0 !important; }
.xpick__auth a { text-decoration: none; }

/* Màn chọn vai trò: phủ toàn trang, không phụ thuộc body padding của app shell */
.xpick {
  position: fixed; inset: 0; z-index: 60; overflow: auto;
  padding: 48px 32px 64px; background: var(--color-base-200);
}
.xpick__wrap { max-width: 1180px; margin: 0 auto; }
.xpick__head { max-width: 760px; margin-bottom: 32px; }
.xpick__eyebrow {
  display: inline-flex; margin-bottom: 16px; padding: 6px 12px;
  background: var(--color-primary-soft); color: var(--color-primary);
  border-radius: 999px; font-size: 12px; font-weight: 600;
  letter-spacing: .04em; text-transform: uppercase;
}
.xpick__head h1 { margin: 0 0 12px; font-size: 24px; line-height: 1.25; font-weight: 600; }
.xpick__head p { margin: 0; font-size: 16px; line-height: 1.5; color: var(--ink-2); }
.xpick__head p + p { margin-top: 8px; font-size: 14px; }
.xpick__grid { display: grid; gap: 24px; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); }
.xcard {
  display: flex; flex-direction: column; gap: 16px; padding: 24px;
  background: var(--color-base-100); border: 1px solid var(--line);
  border-radius: 16px; box-shadow: var(--shadow-1);
}
.xcard__top { display: flex; align-items: flex-start; gap: 12px; }
.xcard__num {
  flex: 0 0 auto; display: grid; place-items: center; width: 40px; height: 40px;
  background: var(--color-primary-soft); border-radius: 12px;
  font-size: 14px; font-weight: 600; color: var(--color-primary);
}
.xcard__name { margin: 0; font-size: 18px; line-height: 1.3; font-weight: 600; }
.xcard__meta { margin-top: 2px; font-size: 12px; color: var(--ink-3); }
.xcard__tag { margin: 0; font-size: 14px; line-height: 1.5; color: var(--ink-2); }
.xcard__task {
  padding: 12px 16px; background: var(--color-base-200);
  border-left: 2px solid var(--color-primary); border-radius: 0 8px 8px 0;
  font-size: 12px; line-height: 1.5; color: var(--ink-2);
}
.xcard__task b {
  display: block; margin-bottom: 2px; color: var(--color-base-content);
  letter-spacing: .03em; text-transform: uppercase;
}
.xcard__tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.xcard__tabs span {
  padding: 4px 10px; border: 1px solid var(--line-strong); border-radius: 999px;
  font-size: 12px; line-height: 1.4; color: var(--ink-2);
}
.xcard__act { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; }
.xcard__act .btn { flex: 1 1 auto; min-height: 44px; text-decoration: none; }
.xpick__note {
  margin-top: 40px; padding: 20px 24px;
  background: var(--color-base-100); border: 1px solid var(--line);
  border-radius: 12px; box-shadow: var(--shadow-1);
}
.xpick__note h2 { margin: 0 0 8px; font-size: 14px; font-weight: 600; }
.xpick__note ul { margin: 0; padding-left: 18px; font-size: 12px; line-height: 1.6; color: var(--ink-2); }

@media (max-width: 719px) {
  .xpick { padding: 24px 16px 40px; }
  .xpick__head h1 { font-size: 18px; }
  .xpick__grid { gap: 16px; grid-template-columns: 1fr; }
  .xcard { padding: 20px; }
}
</style>
</head>
<body>

<div class="xbar" id="xbar" hidden>
  <span class="xbar__role" id="xbarRole"></span>
  <span class="xbar__meta" id="xbarMeta"></span>
  <button type="button" class="xbar__btn" id="xbarBoard">Xem board</button>
  <button type="button" class="xbar__btn" id="xbarPick">Đổi vai trò</button>
</div>

<div id="app"></div>

<div class="xpick" id="xpick" hidden>
  <div class="xpick__wrap">
    <div class="xpick__head">
      <span class="xpick__eyebrow">GSV Staff App · Wireframe</span>
      <h1>Chọn vai trò để xem wireframe</h1>
      <p>Mỗi vai trò có bộ tab và màn riêng theo sitemap. Chạm <b>Mở wireframe</b> để đi luồng thật trên khung điện thoại; <b>Xem board</b> để xem toàn bộ màn của vai trò đó trên một trang.</p>
      <p>Toàn bộ tên, số điện thoại và số liệu là <b>dữ liệu demo giả</b> — không phải khách thật, không phải số liệu vận hành.</p>
      <p class="xpick__auth"><a class="xbar__btn" href="#S-00">Luồng đăng nhập &amp; bảo mật — 6 màn S-00 → S-05</a></p>
    </div>
    <div class="xpick__grid" id="xpickGrid"></div>
    <div class="xpick__note">
      <h2>Quy ước khi review</h2>
      <ul>
        <li><b>Tab</b> = điều hướng màn (chữ + gạch chân 2px). <b>Chip</b> = lọc trạng thái trong màn (pill nhỏ). Hai thứ khác nhau, không thay thế nhau.</li>
        <li>Mỗi màn có đúng 1 tab đang chọn; màn ngoài tab (mở bằng link chéo) không tô tab nào.</li>
        <li>Ô chưa có dữ liệu thật ghi <code>[?]</code> hoặc <b>Chờ dữ liệu</b> kèm mã câu hỏi — không hiện số 0 giả.</li>
        <li>Gửi phản hồi theo mã màn: mỗi màn có mã <code>S-xx</code> ở đầu khung.</li>
      </ul>
    </div>
  </div>
</div>

<script>
__ROLES__
</script>
<script>
__DATA__
</script>
<script>
__APP__
</script>
<script>
/* ===== Lớp điều hướng của bản 1 file ===== */
(function () {
  var ROLES = window.ROLES, ORDER = window.ROLE_ORDER;
  var grid = document.getElementById('xpickGrid');
  var pick = document.getElementById('xpick');
  var bar = document.getElementById('xbar');

  grid.innerHTML = ORDER.map(function (id, i) {
    var r = ROLES[id];
    var tabs = r.tabs.map(function (t) { return '<span>' + t.label + '</span>'; }).join('');
    return '<article class="xcard" data-role="' + id + '">' +
        '<div class="xcard__top"><span class="xcard__num">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<div><h2 class="xcard__name">' + r.label + '</h2>' +
          '<div class="xcard__meta">' + r.count.tabs + ' tab · ' + r.count.screens + ' màn · ' + r.count.roles + ' mã</div></div></div>' +
        '<p class="xcard__tag">' + r.tagline + '</p>' +
        '<div class="xcard__task"><b>Việc chính</b>' + r.mainTask + '</div>' +
        '<div class="xcard__tabs">' + tabs + '</div>' +
        '<div class="xcard__act">' +
          '<a class="btn btn-primary" href="#role:' + id + '">Mở wireframe</a>' +
          '<a class="btn btn-ghost" href="#board:' + id + '" data-board="1">Xem board</a>' +
        '</div></article>';
  }).join('');

  function currentRole() { return document.body.getAttribute('data-role') || 'bac-si'; }
  function isBoard() { return /^#board:/.test(location.hash) || /[?&]board=1/.test(location.search); }
  function inApp() { return /^#(role:|board:|S-)/.test(location.hash); }

  function sync() {
    var app = inApp();
    pick.hidden = app;
    bar.hidden = !app;
    document.documentElement.style.scrollBehavior = 'auto';
    if (!app) { window.scrollTo(0, 0); return; }
    var r = ROLES[currentRole()];
    if (!r) return;
    var authMode = /^#S-0[0-5]$/.test(location.hash);
    document.getElementById('xbarRole').textContent = authMode ? 'Trước phiên · auth' : r.label;
    document.getElementById('xbarMeta').textContent = authMode
      ? '6 màn dùng chung cho cả 6 vai trò'
      : r.count.tabs + ' tab · ' + r.count.screens + ' màn';
    document.getElementById('xbarBoard').hidden = authMode;
    document.getElementById('xbarBoard').textContent = isBoard() ? 'Xem 1 màn' : 'Xem board';
  }

  document.getElementById('xbarPick').addEventListener('click', function () { location.hash = '#picker'; });
  document.getElementById('xbarBoard').addEventListener('click', function () {
    var id = currentRole();
    location.hash = isBoard() ? '#role:' + id : '#board:' + id;
  });
  grid.addEventListener('click', function (ev) {
    var card = ev.target.closest('[data-role]');
    if (!card) return;
    ev.preventDefault();
    var board = ev.target.closest('[data-board]');
    location.hash = (board ? '#board:' : '#role:') + card.getAttribute('data-role');
  });

  /* Hai link còn trỏ tới file ngoài (Đổi vai trò ở S-64, Đăng xuất ở S-60) → đổi sang hash */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href="index.html"], a[href^="app.html"]');
    if (!a) return;
    ev.preventDefault();
    var href = a.getAttribute('href');
    if (href.indexOf('app.html') === 0) {
      var m = /role=([a-z-]+)/.exec(href);
      if (m) location.hash = (/board=1/.test(href) ? '#board:' : '#role:') + m[1];
    } else {
      location.hash = '#picker';
    }
  }, true);

  /* app.js tự paint khi hashchange; sync chạy sau để chắc chắn đọc đúng data-role */
  window.addEventListener('hashchange', function () { setTimeout(sync, 0); });
  sync();
})();
</script>
</body>
</html>
"""


def main():
    html = TEMPLATE
    for token, name in [
        ("__DAISYUI__", "vendor/daisyui.css"),
        ("__APPCSS__", "app.css"),
        ("__ROLES__", "roles.js"),
        ("__DATA__", "demo-data.js"),
        ("__APP__", "app.js"),
    ]:
        src = read(name)
        if token == "__APP__" or token == "__ROLES__" or token == "__DATA__":
            src = js_safe(src)
        html = html.replace(token, src)

    # Kiểm không còn token / không còn tham chiếu file ngoài
    left = re.findall(r"__[A-Z]+__", html)
    assert not left, f"còn token chưa thay: {left}"
    for path in ["app.css", "picker.css", "roles.js", "demo-data.js", "app.js", "vendor/daisyui.css"]:
        assert f'"{path}"' not in html or path == "app.css", f"còn tham chiếu file ngoài: {path}"

    OUT_DIR.mkdir(exist_ok=True)
    OUT.write_text(html, encoding="utf-8")
    kb = OUT.stat().st_size / 1024
    print(f"Đã tạo {OUT.relative_to(HERE.parent.parent.parent.parent)} · {kb:,.0f} KB · 1 file, không cần mạng")


if __name__ == "__main__":
    main()
