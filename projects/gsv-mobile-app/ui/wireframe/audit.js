/* ============================================================================
   Audit tại chỗ — chạy trong trình duyệt, chỉ khi URL có ?audit=1.
   Kết quả đổ vào <pre id="audit-report"> dưới dạng JSON để audit-wireframe.py đọc.
   Không phụ thuộc thư viện ngoài; mọi số liệu là computed style thật.
   ========================================================================== */
(function () {
  if (!/[?&]audit=1/.test(location.search)) return;

  var ROLE_ID = (/[?&]role=([a-z-]+)/.exec(location.search) || [])[1] || 'bac-si';
  var ROLE = (window.ROLES || {})[ROLE_ID] || { tabs: [], label: ROLE_ID };
  var EXPECTED_DOCK = ROLE.tabs.length || 4;

  var SCREEN_IDS = window.roleScreens ? window.roleScreens(ROLE_ID) : ['S-10'];
  var CROSS_IDS = window.roleCross ? window.roleCross(ROLE_ID) : [];
  /* 6 màn auth (S-00…S-05) không thuộc role nào — chỉ dùng để kiểm link tồn tại,
     không tính vào số màn / màn mồ côi của role. */
  var AUTH_IDS = window.AUTH_SCREENS || [];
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
      dock: s.getAttribute('data-dock') || '',
      dockItems: dock.length,
      dockActive: s.querySelectorAll('.dock .dock-active').length,
      subnavTabs: s.querySelectorAll('.subnav .tab').length,
      subnavActive: s.querySelectorAll('.subnav .tab-active').length,
      textNodes: texts.length,
      height: Math.round(s.getBoundingClientRect().height),
      back: !!s.querySelector('.appbar a[href^="#"]')
    };
  });

  var missing = SCREEN_IDS.filter(function (id) {
    return !screens.some(function (s) { return s.id === id; });
  });
  var crossMissing = CROSS_IDS.filter(function (id) {
    return !screens.some(function (s) { return s.id === id; });
  });
  var dockBad = screenInfo.filter(function (s) { return s.dockItems !== EXPECTED_DOCK; }).map(function (s) { return s.code + ':' + s.dockItems; });
  /* Màn ngoài tab (data-dock="none", link chéo) không tô tab nào — mọi màn còn lại đúng 1. */
  var activeBad = screenInfo.filter(function (s) {
    return s.dock === 'none' ? s.dockActive !== 0 : s.dockActive !== 1;
  }).map(function (s) { return s.code; });
  var subActiveBad = screenInfo.filter(function (s) {
    return s.subnavTabs > 0 && s.subnavActive !== 1;
  }).map(function (s) { return s.code + ':' + s.subnavActive; });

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
  function SCREENS_EXISTS(id) { return SCREEN_IDS.indexOf(id) >= 0 || CROSS_IDS.indexOf(id) >= 0 || AUTH_IDS.indexOf(id) >= 0; }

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

  /* ---------- 9. auth shell S-00…S-05 (đo riêng — không tính vào role) ---------- */
  /* Auth không thuộc ORDER của role nào nên không được render cùng board. Render
     từng màn vào vùng offscreen rồi đo cỡ chữ / contrast / target bằng computed
     style thật, sau đó xoá — không đổi số màn, không đổi ảnh báo cáo. */
  var auth = { expected: AUTH_IDS.slice(), missing: [], sizes: {}, targets: { checked: 0, small: [] }, contrast: { checked: 0, violations: [] }, screens: [] };
  if (AUTH_IDS.length && typeof window.__authRender === 'function') {
    var probe = document.createElement('div');
    probe.setAttribute('data-audit-probe', 'auth');
    probe.style.cssText = 'position:absolute;left:-3000px;top:0;width:375px;';
    document.body.appendChild(probe);

    AUTH_IDS.forEach(function (id) {
      var html = window.__authRender(id);
      if (!html) { auth.missing.push(id); return; }
      var wrap = document.createElement('div');
      wrap.innerHTML = html;
      probe.appendChild(wrap);
      var s = wrap.querySelector('.screen');
      if (!s) { auth.missing.push(id); return; }
      /* Render phải cho đúng 1 phần tử gốc: nếu thẻ đóng lệch, foot/nút bị đẩy ra
         ngoài `.screen` (DOM vẫn hiện nhưng mất khung + không được đo). */
      if (wrap.children.length !== 1) {
        auth.structureBad = auth.structureBad || [];
        auth.structureBad.push(id + ':' + wrap.children.length + ' gốc');
      }
      var info = { code: id, text: 0, targets: 0, small: 0, dockItems: s.querySelectorAll('.dock > a, .dock > button').length };

      Array.prototype.forEach.call(s.querySelectorAll('*'), function (n) {
        if (n.children.length !== 0) return;
        var t = (n.textContent || '').trim();
        if (!t) return;
        info.text++;
        var cs = getComputedStyle(n);
        if (cs.visibility === 'hidden' || cs.display === 'none') return;
        var px = Math.round(parseFloat(cs.fontSize) * 10) / 10;
        auth.sizes[px] = (auth.sizes[px] || 0) + 1;
        var fg = rgb(cs.color);
        if (!fg) return;
        var bg = effectiveBg(n);
        var weight = parseInt(cs.fontWeight, 10) || 400;
        var large = px >= 24 || (px >= 18.66 && weight >= 600);
        var need = large ? 3 : 4.5;
        var r = ratio(fg, bg);
        auth.contrast.checked++;
        if (r + 1e-6 < need) {
          auth.contrast.violations.push({
            screen: id, text: t.slice(0, 40), size: px, weight: weight,
            ratio: Math.round(r * 100) / 100, need: need,
            fg: cs.color, bg: 'rgb(' + bg.r + ',' + bg.g + ',' + bg.b + ')'
          });
        }
      });

      Array.prototype.forEach.call(s.querySelectorAll(SEL), function (n) {
        var box = /(^|\s)toggle(\s|$)/.test(n.className) ? (n.closest('label') || n) : n;
        var r = box.getBoundingClientRect();
        if (!r.width || !r.height) return;
        auth.targets.checked++;
        info.targets++;
        if (r.width < 39.5 || r.height < 39.5) {
          info.small++;
          auth.targets.small.push({
            screen: id,
            cls: (n.className || '').toString().split(' ').slice(0, 2).join('.'),
            w: Math.round(r.width), h: Math.round(r.height),
            label: (n.getAttribute('aria-label') || n.textContent || '').trim().slice(0, 24)
          });
        }
      });

      /* Icon trong nút phải nằm gọn trong nút: svg chỉ có viewBox mà không có
         width/height sẽ phình 196px và tràn ra ngoài (đã từng xảy ra ở S-01). */
      Array.prototype.forEach.call(s.querySelectorAll('.btn svg'), function (svg) {
        var box = svg.closest('.btn');
        if (!box) return;
        var rb = box.getBoundingClientRect(), rs = svg.getBoundingClientRect();
        if (rs.width > rb.width + 1 || rs.height > rb.height + 1) {
          auth.svgOverflow = auth.svgOverflow || [];
          auth.svgOverflow.push({
            screen: id, w: Math.round(rs.width), h: Math.round(rs.height),
            label: (box.textContent || '').trim().slice(0, 24)
          });
        }
      });

      auth.screens.push(info);
    });

    probe.parentNode.removeChild(probe);
  }

  var report = {
    generatedAt: new Date().toISOString(),
    role: ROLE_ID,
    roleLabel: ROLE.label,
    expectedDock: EXPECTED_DOCK,
    declaredScreens: ROLE.count ? ROLE.count.screens : null,
    declaredTabs: ROLE.count ? ROLE.count.tabs : null,
    mode: /[?&]board=1/.test(location.search) ? 'board' : 'single',
    screens: {
      expected: SCREEN_IDS.length,
      found: screens.filter(function (s) { return SCREEN_IDS.indexOf(s.id) >= 0; }).length,
      missing: missing,
      crossExpected: CROSS_IDS,
      crossMissing: crossMissing,
      extra: screens.map(function (s) { return s.id; }).filter(function (id) { return !SCREENS_EXISTS(id); }),
      dockMismatch: dockBad,
      dockActiveNotOne: activeBad,
      subnavActiveNotOne: subActiveBad,
      detail: screenInfo
    },
    inlineStyles: { count: inlineStyled.length, hexCount: inlineHex.length },
    placeholders: placeholders,
    contrast: contrast,
    targets: targets,
    links: links,
    typography: sizes,
    defaultLayerNames: defaultNames,
    auth: auth
  };

  var pre = document.createElement('pre');
  pre.id = 'audit-report';
  pre.style.display = 'none';
  pre.textContent = JSON.stringify(report);
  document.body.appendChild(pre);
})();
