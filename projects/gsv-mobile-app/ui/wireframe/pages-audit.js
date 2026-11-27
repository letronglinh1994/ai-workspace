/* ============================================================================
   pages-audit.js — đo 1 TRANG của bản nhiều trang (dist/pages).
   Chỉ chạy khi URL có ?audit=1 (giống audit.js của app.html) → không ảnh hưởng
   người test. Kết quả đổ vào <pre id="audit-report"> dạng JSON để
   audit-pages.py đọc bằng Edge headless --dump-dom.

   Mỗi trang chỉ render 1 màn, nên khác audit.js (chấm cả board):
     · đúng 1 .screen không [hidden] và id == data-screen của <body>
     · dock đúng số tab của vai trò + đúng 1 dock-active (0 nếu màn ngoài tab)
     · 0 inline style / 0 mã màu trong inline style
     · 0 chữ placeholder
     · 0 link còn dạng a[href^="#S-"] (boot.js đã đổi thành href thật)
     · danh sách href thật để audit-pages.py resolve trên đĩa
   ========================================================================== */
(function () {
  if (!/[?&]audit=1/.test(location.search)) return;

  /* chờ 1 nhịp để MutationObserver của boot.js viết lại href xong */
  setTimeout(function () {
    var body = document.body;
    var role = body.getAttribute('data-role') || '';
    var code = body.getAttribute('data-screen') || '';
    var R = (window.ROLES || {})[role] || null;
    var isAuth = !!(window.__WF_PAGE && window.__WF_PAGE.auth);
    var all = (!isAuth && R && window.roleAllScreens) ? window.roleAllScreens(role) : [];
    var screens = Array.prototype.slice.call(document.querySelectorAll('.screen'));
    var live = document.querySelectorAll('.screen:not([hidden])');
    var sc = live.length === 1 ? live[0] : null;

    var dock = sc ? sc.querySelectorAll('.dock > a, .dock > button').length : 0;
    var dockActive = sc ? sc.querySelectorAll('.dock .dock-active').length : 0;
    var dockAttr = sc ? sc.getAttribute('data-dock') : null;
    var subnavTabs = sc ? sc.querySelectorAll('.subnav .tab').length : 0;
    var subnavActive = sc ? sc.querySelectorAll('.subnav .tab-active').length : 0;
    var activeTabEl = sc ? sc.querySelector('.subnav .tab-active') : null;

    /* ---------- inline style / màu thô (đo TRƯỚC khi tạo <pre>) ---------- */
    var inlineStyled = Array.prototype.filter.call(document.querySelectorAll('[style]'), function (n) {
      return n.style.length > 0;
    });
    var inlineHex = Array.prototype.filter.call(document.querySelectorAll('[style]'), function (n) {
      return /#[0-9a-f]{3,8}/i.test(n.getAttribute('style') || '');
    });

    /* ---------- chữ placeholder ---------- */
    var PLACEHOLDER = /^(Label|Text|Lorem|Placeholder|Title|Heading|Nội dung|Tiêu đề|Body|Button)$/i;
    var placeholders = [];
    screens.forEach(function (s) {
      Array.prototype.forEach.call(s.querySelectorAll('*'), function (n) {
        if (n.children.length !== 0) return;
        var t = (n.textContent || '').trim();
        if (t && PLACEHOLDER.test(t)) placeholders.push(s.id + ': ' + t);
      });
    });

    /* ---------- link còn lại ---------- */
    var hashLinks = document.querySelectorAll('a[href^="#S-"]').length;
    var hrefs = [];
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      hrefs.push(a.getAttribute('href'));
    });

    /* ---------- CSS/JS đã nạp (token DaisyUI phải đọc được) ---------- */
    var cssOk = !!getComputedStyle(document.documentElement).getPropertyValue('--color-base-100').trim();
    var text = sc ? (sc.textContent || '').replace(/\s+/g, ' ').trim() : '';

    var report = {
      page: { role: role, code: code, auth: isAuth },
      url: location.pathname.split('/').slice(-2).join('/') + location.search,
      hash: location.hash,
      screens: {
        rendered: screens.length,
        expected: isAuth ? 1 : all.length,
        live: live.length,
        liveId: sc ? sc.id : null
      },
      dock: {
        items: dock,
        expected: (R && !isAuth) ? R.tabs.length : 0,
        active: dockActive,
        attr: dockAttr,
        subnavTabs: subnavTabs,
        subnavActive: subnavActive,
        activeTab: activeTabEl ? (activeTabEl.textContent || '').trim() : null
      },
      inline: { count: inlineStyled.length, hexCount: inlineHex.length },
      placeholders: placeholders,
      hashLinks: hashLinks,
      hrefs: hrefs,
      cssOk: cssOk,
      errors: (window.__WF_ERRORS || []).slice(),
      /* đủ dài để audit-pages.py đọc được cả nội dung tab cuối của S-21 (8 tab) */
      text: text.slice(0, 12000)
    };

    var pre = document.createElement('pre');
    pre.id = 'audit-report';
    pre.style.display = 'none';
    pre.textContent = JSON.stringify(report);
    document.body.appendChild(pre);
  }, 60);
})();
