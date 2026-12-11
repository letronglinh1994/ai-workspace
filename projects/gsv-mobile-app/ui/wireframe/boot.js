/* ============================================================================
   boot.js — CHỈ nạp cho bản NHIỀU TRANG (dist/pages, dựng bằng build-pages.py).
   `app.html` KHÔNG nạp file này → hành vi cũ giữ nguyên 100%.

   Nhiệm vụ (mỗi trang = 1 màn = 1 URL thật, để Maze bắt được click):
     1. URL đổi theo từng màn:  bac-si/S-31.html#S-31  (replaceState, không tạo
        history entry, không fire hashchange).
     2. Link trong màn thành href THẬT: `#S-30` → `S-30.html`,
        `#S-01` → `../auth/S-01.html`, link chéo → `../<role>/<mã>.html`,
        `#S-21b` → `S-21.html?tab=S-21b`.
     3. Mang state lựa chọn qua query: data-exam/customer/appt/due/care/
        complaint/date → ?exam=…&customer=…  (app.js đọc lại ở restoreState()).
     4. app.js tự set location.hash (sau "Kê đơn", "Cho về"…) → nhảy sang
        trang của màn đó thay vì ẩn/hiện trong cùng 1 URL.

   Không đổi look, không đổi nội dung màn, không đổi luồng.
   ========================================================================== */
(function () {
  var P = window.__WF_PAGE;
  if (!P) return;                       /* mở bằng app.html → không làm gì */

  /* Đánh dấu trang thuộc bản nhiều trang. Dùng ATTRIBUTE (không dùng class) vì
     app.js đặt lại body.className mỗi lần paint. CSS dựa vào đây để chạy
     full-bleed trên điện thoại — xem app.css mục "Bản nhiều trang". */
  document.body.setAttribute('data-pages', '1');

  var ROLES = window.ROLES || {};
  var ORDER_IDS = window.ROLE_ORDER || [];
  var AUTH_IDS = window.AUTH_SCREENS || [];

  /* Lỗi runtime (console.error của trình duyệt) — audit-pages.py đọc qua report */
  window.__WF_ERRORS = window.__WF_ERRORS || [];
  window.addEventListener('error', function (ev) {
    window.__WF_ERRORS.push(String((ev && ev.message) || 'error'));
  });

  /* ---------------- tiện ích query ---------------- */
  /* Thứ tự cố định để URL ổn định (dễ đọc, dễ so sánh khi test) */
  var QKEYS = ['exam', 'customer', 'appt', 'due', 'care', 'complaint', 'date', 'tab', 'nav', 'role'];

  function readQ(search) {
    var out = {};
    String(search || '').replace(/^\?/, '').split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('=');
      var k = i < 0 ? kv : kv.slice(0, i);
      var v = i < 0 ? '' : kv.slice(i + 1);
      out[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' '));
    });
    return out;
  }

  function writeQ(o) {
    var parts = [];
    QKEYS.forEach(function (k) {
      if (o[k]) parts.push(k + '=' + encodeURIComponent(o[k]));
    });
    return parts.join('&');
  }

  var Q0 = readQ(location.search);
  if (Q0.role && ROLES[Q0.role]) P.role = Q0.role;   /* auth page: role đi theo query */

  /* ---------------- 1. URL theo màn ---------------- */
  (function setUrl() {
    var target = '#' + P.screen;
    if (location.hash === target) return;
    if (location.protocol === 'file:') {
      /* replaceState trên file:// bị chặn ở một số bản Chromium → dùng hash.
         hashchange do chính nó bắn ra bị bỏ qua (mã === P.screen). */
      location.hash = target;
      return;
    }
    try {
      history.replaceState(null, '', (location.search || '') + target);
    } catch (e) {
      location.hash = target;
    }
  })();

  /* ---------------- 2. đích của một mã màn ---------------- */
  var IN_AUTH = P.auth === true;

  function allOf(role) {
    return window.roleAllScreens ? window.roleAllScreens(role) : [];
  }

  function roleOf(code) {
    for (var i = 0; i < ORDER_IDS.length; i++) {
      if (allOf(ORDER_IDS[i]).indexOf(code) >= 0) return ORDER_IDS[i];
    }
    return null;
  }

  /* Mã màn → { role, code, tab, auth } */
  function target(code) {
    var tab = null;
    var m = /^(S-21)([a-h])$/.exec(code);
    if (m) { tab = code; code = 'S-21'; }

    if (AUTH_IDS.indexOf(code) >= 0) {
      return { role: null, code: code, tab: null, auth: true };
    }
    var role = (allOf(P.role).indexOf(code) >= 0) ? P.role : roleOf(code);
    if (!role) return null;
    return { role: role, code: code, tab: tab, auth: false };
  }

  /* Đường dẫn tương đối, tính từ thư mục của trang đang mở (<role>/ hoặc auth/) */
  function hrefFor(t) {
    if (t.auth) return IN_AUTH ? t.code + '.html' : '../auth/' + t.code + '.html';
    if (!IN_AUTH && t.role === P.role) return t.code + '.html';
    return '../' + t.role + '/' + t.code + '.html';
  }

  /* ---------------- 3. state lựa chọn đi theo link ---------------- */
  var CUR = (P.screen === 'S-21' && /^S-21[a-h]$/.test(Q0.tab || '')) ? Q0.tab : P.screen;

  function chainNow() {
    var raw = Q0.nav || '';
    var c = raw ? raw.split(',').filter(Boolean) : [];
    if (!c.length) c = [CUR];
    if (c[c.length - 1] !== CUR) c.push(CUR);
    return c;
  }

  var STATE_ATTR = [
    ['exam', 'data-exam'], ['customer', 'data-customer'], ['appt', 'data-appt'],
    ['due', 'data-due'], ['care', 'data-care'], ['complaint', 'data-complaint'],
    ['date', 'data-date']
  ];

  function stateFor(a, t) {
    var o = {};
    QKEYS.forEach(function (k) { if (Q0[k]) o[k] = Q0[k]; });   /* giữ state đang mở */
    STATE_ATTR.forEach(function (p) {                          /* link khai báo thì đè */
      var v = a.getAttribute(p[1]);
      if (v) o[p[0]] = v;
    });
    if (t.tab) o.tab = t.tab;
    if (t.code !== 'S-21') delete o.tab;                       /* tab chỉ có nghĩa ở S-21 */
    if (t.auth) o.role = P.role; else delete o.role;           /* auth cần biết vai trò */

    /* Lịch sử màn đi theo URL: mỗi trang mới vẫn biết đường đã đi → nút back đúng.
       - link thường → chuỗi hiện tại + màn đích
       - nút back   → bỏ màn hiện tại khỏi chuỗi (lùi thật, không sinh vòng lặp)
       - dock       → chuỗi mới chỉ có màn đích (đổi tab = bắt đầu lại, màn gốc
                      không có back — khớp logic navStack của app.js) */
    var to = t.tab || t.code;
    var isBack = a.getAttribute('aria-label') === 'Quay lại';
    var isDock = !!(a.closest && a.closest('.dock'));
    var isSubnav = !!(a.closest && a.closest('.subnav'));
    var chain;
    if (isDock) {
      chain = [to];
    } else {
      chain = chainNow();
      if (isBack) chain = chain.slice(0, -1);
      if (isSubnav) {
        /* Đổi tab con = di chuyển ngang: cắt các màn S-21x đã đi trong tab cũ để
           back từ tab mới về thẳng màn gốc (1 bước), khớp logic subnavSwitch của app.js. */
        while (chain.length > 1 && /^S-21[a-h]$/.test(chain[chain.length - 1])) chain.pop();
      }
      if (chain[chain.length - 1] !== to) chain.push(to);
    }
    if (chain.length > 30) chain = chain.slice(-30);
    if (chain.length > 1) o.nav = chain.join(','); else delete o.nav;
    return writeQ(o);
  }

  /* ---------------- 4. viết lại href ---------------- */
  function rewrite(root) {
    var scope = root || document;
    var links = scope.querySelectorAll('a[href^="#S-"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var rawHref = a.getAttribute('href');
      /* Tab nội dung S-21a…h: giữ hash để app.js đổi tab tại chỗ */
      if (/^#S-21[a-h]$/.test(rawHref)) continue;
      var t = target(rawHref.slice(1));
      if (!t) continue;                       /* mã lạ → app.js tự về màn gốc */
      var s = stateFor(a, t);
      /* giữ nguyên class / target / data-action — chỉ đổi href */
      a.setAttribute('href', hrefFor(t) + (s ? '?' + s : ''));
    }
    /* 2 link nội dung còn trỏ bản nhiều file của repo (S-64, modal Đăng xuất ở S-60) */
    var homes = scope.querySelectorAll('a[href="index.html"]');
    for (var j = 0; j < homes.length; j++) homes[j].setAttribute('href', '../index.html');
  }

  function tick() {
    rewrite(document.getElementById('app') || document.body);
    var bar = document.getElementById('pagebar');
    if (bar) rewrite(bar);
  }

  /* app.js thay innerHTML của #app sau mỗi lần paint → quan sát childList
     (không quan sát attributes để tránh vòng lặp với chính rewrite) */
  if (window.MutationObserver && document.body) {
    new MutationObserver(tick).observe(document.body, { childList: true, subtree: true });
  }
  tick();

  /* ---------------- 5. hashchange → nhảy trang ---------------- */
  var jumping = false;
  window.addEventListener('hashchange', function () {
    if (jumping) return;
    var code = (location.hash || '').replace('#', '');
    if (!code || code === P.screen) return;      /* bỏ qua hash do chính boot đặt */
    /* Tab nội dung hồ sơ khách (S-21a…h) là tab trong màn, không phải màn mới:
       để app.js đổi tab tại chỗ, không nhảy trang (giữ vị trí cuộn + state). */
    if (/^S-21[a-h]$/.test(code)) return;
    var t = target(code);
    if (!t) return;
    var q = readQ(location.search);
    var o = {};
    QKEYS.forEach(function (k) { if (q[k]) o[k] = q[k]; });
    if (t.tab) o.tab = t.tab;
    if (t.code !== 'S-21') delete o.tab;
    if (t.auth) o.role = P.role; else delete o.role;
    /* app.js tự đổi hash (kê đơn, "cho về"…) = đi tiếp → nối màn đích vào chuỗi */
    var to = t.tab || t.code;
    var chain = chainNow();
    if (chain[chain.length - 1] !== to) chain.push(to);
    if (chain.length > 30) chain = chain.slice(-30);
    if (chain.length > 1) o.nav = chain.join(','); else delete o.nav;
    var s = writeQ(o);
    jumping = true;
    location.href = hrefFor(t) + (s ? '?' + s : '');
    /* nếu điều hướng thất bại (404 / chặn), mở khoá để các hash sau vẫn chạy */
    setTimeout(function () { jumping = false; }, 1500);
  });

  /* ---------------- 6. nút back = lùi thật ----------------
     href đã được rewrite thành file .html + nav đã cắt màn hiện tại. Dùng
     location.replace để KHÔNG chồng thêm 1 entry vào history (bấm back rồi bấm
     back của trình duyệt sẽ không nhảy tiến–lùi qua lại giữa 2 màn).
     Nếu href chưa kịp rewrite (vẫn là #S-xx) → rewrite ngay rồi mới đi. */
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[aria-label="Quay lại"]') : null;
    if (!a) return;
    ev.preventDefault();
    tick();
    var href = a.getAttribute('href') || '';
    if (/\.html(\?|$)/.test(href)) location.replace(href);
    else if (href) location.hash = href;
  }, true);

  /* 7. Khôi phục vị trí cuộn tab sau khi trang tải xong */
  window.addEventListener('load', function () {
    var scr = document.querySelector('.screen:not([hidden])');
    if (!scr) return;
    var nav = scr.querySelector('.subnav');
    var v = 0;
    try { v = parseInt(sessionStorage.getItem('gsv-tabscroll-' + scr.id) || '0', 10) || 0; } catch (e) { }
    if (nav && v) nav.scrollLeft = v;
  });})();
