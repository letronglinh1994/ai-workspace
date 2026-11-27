/* ============================================================================
   Audit tại chỗ — chạy trong trình duyệt, chỉ khi URL có ?audit=1.
   Kết quả đổ vào <pre id="audit-report"> dưới dạng JSON để audit-wireframe.py đọc.
   Không phụ thuộc thư viện ngoài; mọi số liệu là computed style thật.
   ========================================================================== */
(function () {
  if (!/[?&]audit=1/.test(location.search)) return;

  var SCREEN_IDS = ['S-10', 'S-20', 'S-21', 'S-23', 'S-30', 'S-31', 'S-32',
    'S-33', 'S-34', 'S-60', 'S-61', 'S-62', 'S-63'];
  var PLACEHOLDER = /^(Label|Text|Lorem|Placeholder|Title|Heading|Nội dung|Tiêu đề|Body|Button)$/i;

  function rgb(str) {
    var m = /rgba?\(([^)]+)\)/.exec(str || '');
    if (!m) return null;
    var p = m[1].split(',').map(function (x) { return parseFloat(x); });
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }

  function lum(c) {
    function ch(v) {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
  }

  function ratio(a, b) {
    var l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function effectiveBg(el) {
    var node = el;
    while (node && node !== document.documentElement) {
      var bg = rgb(getComputedStyle(node).backgroundColor);
      if (bg && bg.a > 0) return bg;
      node = node.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  }

  var screens = Array.prototype.slice.call(document.querySelectorAll('.screen'));

  /* ---------- 1. màn + dock ---------- */
  var screenInfo = screens.map(function (s) {
    var dock = s.querySelectorAll('.dock > a, .dock > button');
    var texts = Array.prototype.filter.call(s.querySelectorAll('*'), function (n) {
      return n.children.length === 0 && n.textContent.trim().length > 0;
    });
    return {
      code: s.id,
      dockItems: dock.length,
      dockActive: s.querySelectorAll('.dock .dock-active').length,
      subnavTabs: s.querySelectorAll('.subnav .tab').length,
      textNodes: texts.length,
      height: Math.round(s.getBoundingClientRect().height),
      back: !!s.querySelector('.appbar a[href^="#"]')
    };
  });

  var missing = SCREEN_IDS.filter(function (id) {
    return !screens.some(function (s) { return s.id === id; });
  });
  var dockBad = screenInfo.filter(function (s) { return s.dockItems !== 4; }).map(function (s) { return s.code + ':' + s.dockItems; });
  var activeBad = screenInfo.filter(function (s) { return s.dockActive !== 1; }).map(function (s) { return s.code; });

  /* ---------- 2. inline style / màu thô ---------- */
  var inlineStyled = Array.prototype.filter.call(document.querySelectorAll('[style]'), function (n) {
    return n.style.length > 0;
  });
  var inlineHex = Array.prototype.filter.call(document.querySelectorAll('[style]'), function (n) {
    return /#[0-9a-f]{3,8}/i.test(n.getAttribute('style') || '');
  });

  /* ---------- 3. placeholder ---------- */
  var placeholders = [];
  Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (s) {
    Array.prototype.forEach.call(s.querySelectorAll('*'), function (n) {
      if (n.children.length !== 0) return;
      var t = (n.textContent || '').trim();
      if (t && PLACEHOLDER.test(t)) placeholders.push(s.id + ': ' + t);
    });
  });

  /* ---------- 4. contrast ---------- */
  var contrast = { checked: 0, violations: [] };
  Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (s) {
    Array.prototype.forEach.call(s.querySelectorAll('*'), function (n) {
      if (n.children.length !== 0) return;
      var t = (n.textContent || '').trim();
      if (!t) return;
      var cs = getComputedStyle(n);
      if (cs.visibility === 'hidden' || cs.display === 'none') return;
      var fg = rgb(cs.color);
      if (!fg) return;
      var bg = effectiveBg(n);
      var size = parseFloat(cs.fontSize);
      var weight = parseInt(cs.fontWeight, 10) || 400;
      var large = size >= 24 || (size >= 18.66 && weight >= 600);
      var need = large ? 3 : 4.5;
      var r = ratio(fg, bg);
      contrast.checked++;
      if (r + 1e-6 < need) {
        contrast.violations.push({
          screen: s.id, text: t.slice(0, 40), size: size, weight: weight,
          ratio: Math.round(r * 100) / 100, need: need,
          fg: cs.color, bg: 'rgb(' + bg.r + ',' + bg.g + ',' + bg.b + ')'
        });
      }
    });
  });

  /* ---------- 5. tap target ---------- */
  var targets = { checked: 0, small: [] };
  var SEL = '.btn, .tab, .dock > a, .dock > button, input, select, .toggle, button[data-action]';
  Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (s) {
    Array.prototype.forEach.call(s.querySelectorAll(SEL), function (n) {
      var box = /(^|\s)toggle(\s|$)/.test(n.className) ? (n.closest('label') || n) : n;
      var r = box.getBoundingClientRect();
      if (!r.width || !r.height) return;
      targets.checked++;
      if (r.width < 39.5 || r.height < 39.5) {
        targets.small.push({
          screen: s.id,
          cls: (n.className || '').toString().split(' ').slice(0, 2).join('.'),
          w: Math.round(r.width), h: Math.round(r.height),
          label: (n.getAttribute('aria-label') || n.textContent || '').trim().slice(0, 24)
        });
      }
    });
  });

  /* ---------- 6. link + BFS từ S-10 ---------- */
  var links = { total: 0, dead: [], graph: {}, unreachable: [] };
  function norm(id) {
    if (/^S-21[a-h]$/.test(id)) return 'S-21';
    return id;
  }
  Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (s) {
    links.graph[s.id] = links.graph[s.id] || [];
    Array.prototype.forEach.call(s.querySelectorAll('a[href^="#"]'), function (a) {
      var id = a.getAttribute('href').slice(1);
      if (!id) return;
      links.total++;
      var target = norm(id);
      if (!SCREENS_EXISTS(target)) { links.dead.push(s.id + ' → #' + id); return; }
      if (links.graph[s.id].indexOf(target) < 0) links.graph[s.id].push(target);
    });
  });
  function SCREENS_EXISTS(id) { return SCREEN_IDS.indexOf(id) >= 0; }

  /* Cạnh chuyển trạng thái: nút data-next (vd. Nhận khám → kê đơn) không phải href
     nhưng vẫn là đường đi thật của luồng → tính vào đồ thị để kiểm màn mồ côi. */
  Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (s) {
    links.graph[s.id] = links.graph[s.id] || [];
    Array.prototype.forEach.call(s.querySelectorAll('[data-next]'), function (n) {
      var id = n.getAttribute('data-next').slice(1);
      var target = norm(id);
      if (SCREENS_EXISTS(target) && links.graph[s.id].indexOf(target) < 0) links.graph[s.id].push(target);
    });
  });

  var seen = { 'S-10': 1 }, queue = ['S-10'];
  while (queue.length) {
    var cur = queue.shift();
    (links.graph[cur] || []).forEach(function (n) {
      if (!seen[n]) { seen[n] = 1; queue.push(n); }
    });
  }
  links.unreachable = SCREEN_IDS.filter(function (id) { return !seen[id]; });

  /* ---------- 7. typography ---------- */
  var sizes = {};
  Array.prototype.forEach.call(document.querySelectorAll('.screen *'), function (n) {
    if (n.children.length !== 0 || !(n.textContent || '').trim()) return;
    var px = Math.round(parseFloat(getComputedStyle(n).fontSize) * 10) / 10;
    sizes[px] = (sizes[px] || 0) + 1;
  });

  /* ---------- 8. layer naming (không có tên mặc định kiểu Figma) ---------- */
  var defaultNames = document.querySelectorAll('[class*="Frame "], [class*="Group "], [class*="Rectangle "]').length;

  var report = {
    generatedAt: new Date().toISOString(),
    mode: /[?&]board=1/.test(location.search) ? 'board' : 'single',
    screens: {
      expected: SCREEN_IDS.length,
      found: screens.length,
      missing: missing,
      extra: screens.map(function (s) { return s.id; }).filter(function (id) { return SCREEN_IDS.indexOf(id) < 0; }),
      dockNotFour: dockBad,
      dockActiveNotOne: activeBad,
      detail: screenInfo
    },
    inlineStyles: { count: inlineStyled.length, hexCount: inlineHex.length },
    placeholders: placeholders,
    contrast: contrast,
    targets: targets,
    links: links,
    typography: sizes,
    defaultLayerNames: defaultNames
  };

  var pre = document.createElement('pre');
  pre.id = 'audit-report';
  pre.style.display = 'none';
  pre.textContent = JSON.stringify(report);
  document.body.appendChild(pre);
})();
