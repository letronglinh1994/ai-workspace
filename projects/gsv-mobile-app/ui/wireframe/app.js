/* GSV Wireframe — router + render màn cho 6 vai trò (DaisyUI 5 làm primitive)
   Cách dùng:
     index.html                 → màn chọn vai trò (ngoài app shell)
     app.html?role=<id>         → 1 màn tương tác của vai trò, điều hướng bằng hash
     app.html?role=<id>&board=1 → cả bộ màn của vai trò trên 1 trang để review
   Vai trò đổi được bằng hash `#role:<id>` (dùng cho selftest + đổi nhanh).
*/
(function () {
  var D = window.GSV;
  var ROLES = window.ROLES;
  var ROLE_ORDER = window.ROLE_ORDER;

  /* ================= vai trò ================= */
  var ROLE_ID = 'bac-si';
  var ROLE = ROLES[ROLE_ID];

  function roleFromQuery() {
    var m = /[?&]role=([a-z-]+)/.exec(location.search);
    if (m && ROLES[m[1]]) return m[1];
    /* Bản nhiều trang (build-pages.py): vai trò do trang khai báo, không nằm trên query.
       app.html không có window.__WF_PAGE nên nhánh này không chạy. */
    if (window.__WF_PAGE && ROLES[window.__WF_PAGE.role]) return window.__WF_PAGE.role;
    return null;
  }

  function applyRole(id) {
    if (!ROLES[id]) return;
    ROLE_ID = id;
    ROLE = ROLES[id];
    D.staff = D.staffByRole[id];
    document.body.setAttribute('data-role', id);
    currentExam = 0;
    currentCustomer = 0;
    currentAppt = 0;
    currentDue = 0;
    currentCare = 0;
    currentComplaint = 0;
    activeCustomerTab = (ROLE.cross && ROLE.cross['S-21'] && ROLE.cross['S-21'].tab) || 'S-21a';
    /* đổi vai trò → bỏ lịch sử màn của vai trò cũ (màn có thể không thuộc quyền mới) */
    navStack = [];
    navBack = false;
  }

  /* ---------------- helpers ---------------- */
  var money = function (n) { return Number(n || 0).toLocaleString('vi-VN') + 'đ'; };
  var shortMoney = function (n) {
    n = Number(n || 0);
    if (n >= 1000000) return (n / 1000000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tr';
    if (n >= 1000) return Math.round(n / 1000).toLocaleString('vi-VN') + 'k';
    return n.toLocaleString('vi-VN');
  };
  var cust = function (id) { return D.customers.filter(function (c) { return c.id === id; })[0] || {}; };
  var fullDate = function (d) { return /^\d{2}\/\d{2}$/.test(d || '') ? d + '/2026' : (d || ''); };
  var dmyKey = function (s) {
    var p = String(s || '').split('/');
    return p.length === 3 ? (+p[2]) * 10000 + (+p[1]) * 100 + (+p[0]) : 0;
  };
  var TODAY_KEY = 20261127;
  var TODAY_DMY = '27/11/2026';

  /* Bỏ tiền tố `[demo]` khi hiển thị — dữ liệu gốc vẫn giữ nhãn để truy vết ở DATA-SOURCES.md */
  function txt(s) { return String(s || '').replace(/^\[demo\]\s*/, ''); }

  var P = {
    home: 'M4 10.5 12 4l8 6.5V20h-6v-6H10v6H4z',
    exam: 'M6.5 4.5h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2M8 9.5h3l1.5 2.5L14 9.5h2M8 15.5h8',
    users: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 20c0-3 2.7-5 6-5s6 2 6 5M16 6.5a3 3 0 0 1 0 6M17.5 20c0-2.2-1-3.8-2.5-4.6',
    user: 'M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M4.5 20c0-3.5 3.4-5.5 7.5-5.5s7.5 2 7.5 5.5',
    cal: 'M3.5 8.5h17M8 3.5v4M16 3.5v4M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 21.5H5A1.5 1.5 0 0 1 3.5 20V7A1.5 1.5 0 0 1 5 5.5',
    search: 'M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12M15.5 15.5l4 4',
    plus: 'M12 5v14M5 12h14',
    bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2.5H4.5zM10 19a2 2 0 0 0 4 0',
    chev: 'm9 6 6 6-6 6',
    back: 'm15 6-6 6 6 6',
    pill: 'M8.2 15.8 15.8 8.2a4 4 0 0 1 5.6 5.6l-7.6 7.6a4 4 0 0 1-5.6-5.6M8.2 15.8l5.6 5.6',
    phone: 'M6 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2C11 20 4 13 4 5.5a2 2 0 0 1 2-2',
    doc: 'M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V4a.5.5 0 0 1 0-.5M14 3.5V8h4',
    filter: 'M4 6h16M7 12h10M10 18h4',
    check: 'm5 13 4 4 10-10',
    close: 'M6 6l12 12M18 6 6 18',
    chat: 'M4 5.5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-5 3.5V6.5a1 1 0 0 1 1-1Z',
    wallet: 'M3.5 8.5h17a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1ZM3.5 8.5V6a1.5 1.5 0 0 1 1.5-1.5h11M17 13.5h1.5',
    box: 'm12 3.5 8 4.5v9l-8 4.5-8-4.5v-9zM4 8l8 4.5L20 8M12 12.5v9',
    grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
    alert: 'M12 8.5v5M12 16.5v.6M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
    cake: 'M4 20.5h16M5.5 20.5v-6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v6M12 12.5V9.5M12 7V4.5M8 9.5V7.5M16 9.5V7.5',
    lock: 'M7 10.5h10a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 17 20.5H7A1.5 1.5 0 0 1 5.5 19v-7A1.5 1.5 0 0 1 7 10.5ZM8.5 10.5V8a3.5 3.5 0 1 1 7 0v2.5',
    send: 'M4 12 20 4l-6 16-2.5-6.5L4 12Z',
    shield: 'M12 3.5 19 6v5.5c0 4-3 6.7-7 9-4-2.3-7-5-7-9V6z',
    refresh: 'M20 12a8 8 0 1 1-2.5-5.8M20 4.5V10h-5.5',
    dots: 'M5 12h.01M12 12h.01M19 12h.01'
  };

  function ic(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[name] + '"/></svg>';
  }

  function badge(text, kind) {
    var k = { ok: 'badge-success', wait: 'badge-warning', bad: 'badge-error', info: 'badge-info', none: 'badge-neutral' }[kind] || 'badge-neutral';
    return '<span class="badge badge-sm badge-soft ' + k + '">' + text + '</span>';
  }

  /* Bottom sheet trong khung màn hiện tại (không tràn viewport desktop) */
  function openSheet(screenId, title, sub, rowsHtml) {
    var host = document.getElementById(screenId);
    if (!host) return null;
    var back = document.createElement('div');
    back.className = 'sheet-backdrop';
    back.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' +
      '<div class="sheet__title">' + title + '</div>' +
      (sub ? '<p class="muted mt-8">' + sub + '</p>' : '') +
      '<div class="card-box">' + rowsHtml + '</div>' +
      '</div>';
    host.appendChild(back);
    back.addEventListener('click', function (e2) {
      if (e2.target === back || e2.target.closest('[data-close]')) { back.remove(); return; }
      if (e2.target.closest('[data-action], a')) {
        /* Không xoá ngay: xoá trước khi default chạy sẽ huỷ điều hướng của thẻ <a> */
        setTimeout(function () { back.remove(); }, 0);
      }
    });
    return back;
  }

  function statusKind(s) {
    if (s === 'Đã thực hiện' || s === 'Hoàn thành' || s === 'Đang hiệu lực' || s === 'Đã xử lý') return 'ok';
    if (s === 'Chưa thực hiện' || s === 'Tạo mới' || s === 'Chưa xử lý' || s === 'Nộp thiếu' || s === 'Đang xử lý') return 'wait';
    if (s === 'Hủy bỏ' || s === 'Hết hàng') return 'bad';
    return 'none';
  }

  function statusBadge(s) { return badge(s, statusKind(s)); }

  function row(o) {
    var tag = o.href ? 'a' : 'div';
    var attrs = (o.href ? ' href="' + o.href + '"' : '') + (o.attrs || '');
    var side = o.side || (o.href ? ic('chev', 'row__chev') : '');
    return '<' + tag + ' class="row' + (o.href ? '' : ' row--static') + (o.on ? ' row--on' : '') + '"' + attrs + '>' +
      (o.avatar ? '<div class="avatar avatar-placeholder"><div class="bg-base-300 text-base-content w-10 rounded-full"><span class="text-sm font-semibold">' + o.avatar + '</span></div></div>' : '') +
      '<div class="row__main"><span class="row__title">' + o.title + '</span>' +
      (o.sub ? '<span class="row__sub">' + o.sub + '</span>' : '') +
      (o.meta ? '<span class="row__meta">' + o.meta + '</span>' : '') +
      '</div>' +
      (o.sideTime ? '<div class="row__side"><span class="row__time">' + o.sideTime + '</span>' + (o.side || '') + '</div>' : (side ? '<div class="row__side">' + side + '</div>' : '')) +
      '</' + tag + '>';
  }

  function initials(name) {
    var parts = txt(name).replace(/^(BS\.|BS CK1|ThS\.|DS\.)\s*/, '').split(' ');
    return ((parts[0] || '')[0] || '') + ((parts[parts.length - 1] || '')[0] || '');
  }

  function rows(list) { return '<div class="rows">' + list.join('') + '</div>'; }

  function secHead(title, href, label) {
    return '<div class="sec-head"><h2>' + title + '</h2>' + (href ? '<a href="' + href + '">' + (label || 'Xem tất cả') + '</a>' : '') + '</div>';
  }

  function empty(o) {
    var cta = '';
    if (o.cta && o.cta.href) cta = '<a class="btn btn-ghost btn-sm" href="' + o.cta.href + '">' + o.cta.label + '</a>';
    else if (o.cta) cta = '<button class="btn btn-ghost btn-sm" data-action="' + o.cta.action + '">' + o.cta.label + '</button>';
    return '<div class="empty' + (o.center ? ' empty--center' : '') + '">' +
      '<div class="empty__title">' + o.title + '</div>' +
      '<div class="empty__desc">' + o.desc + '</div>' +
      cta +
      '</div>';
  }

  function kpi(label, value, unit, href) {
    var tag = href ? 'a' : 'div';
    var attrs = href ? ' href="' + href + '"' : '';
    return '<' + tag + ' class="kpi"' + attrs + '><span class="kpi__label">' + label + '</span><span class="kpi__value">' + value + ' <span class="kpi__unit">' + unit + '</span></span></' + tag + '>';
  }

  /* ---------------- shell ---------------- */
  function locate(code) { return window.roleLocate(ROLE_ID, code); }

  function tabOf(activeTabId) {
    return ROLE.tabs.filter(function (t) { return t.id === activeTabId; })[0];
  }

  function dock(active) {
    return '<nav class="dock" aria-label="Điều hướng chính">' + ROLE.tabs.map(function (d) {
      return '<a href="#' + d.root + '" class="' + (d.id === active ? 'dock-active' : '') + '">' + ic(d.icon) + '<span>' + d.label + '</span></a>';
    }).join('') + '</nav>';
  }

  function subnavHtml(loc) {
    if (!loc.tab || !loc.tab.subs || loc.tab.subs.length < 2) return '';
    var many = loc.tab.subs.length > 3;
    var active = loc.sub ? loc.sub.id : loc.tab.subs[0].id;
    return '<div class="subnav"><div role="tablist" aria-label="' + loc.tab.label + '" class="tabs tabs--line' + (many ? ' tabs--scroll' : '') + '">' +
      loc.tab.subs.map(function (s) {
        var on = s.id === active;
        return '<a role="tab" aria-selected="' + (on ? 'true' : 'false') + '" href="' + s.href + '" class="tab' + (on ? ' tab-active' : '') + '">' + s.label + '</a>';
      }).join('') + '</div></div>';
  }

  function appbar(o) {
    return '<header class="appbar' + (o.back ? '' : ' appbar--plain') + '">' +
      (o.back ? '<a class="btn btn-ghost btn-circle" href="' + o.back + '" aria-label="Quay lại">' + ic('back') + '</a>' : '') +
      '<div class="appbar__text"><h1 class="appbar__title">' + o.title + '</h1>' + (o.sub ? '<span class="appbar__sub">' + o.sub + '</span>' : '') + '</div>' +
      (o.actions || '') +
      '</header>';
  }

  function shell(o) {
    var loc = locate(o.code);
    var dockTab = o.dock !== undefined ? o.dock
      : (loc.cross ? loc.cross.dock : (loc.outside ? loc.outside.dock : (loc.tab ? loc.tab.id : null)));
    var isRoot = !!(loc.tab && loc.tab.root === o.code);
    var isSubRoot = !!(loc.sub && loc.sub.root === o.code);
    var isDetail = !(isRoot || isSubRoot);
    var subnav = o.subnav !== undefined ? o.subnav : (isDetail ? '' : subnavHtml(loc));
    var dockAttr = dockTab || 'none';
    var hideDock = o.hideDock !== undefined ? o.hideDock : isDetail;
    var back = o.back !== undefined ? o.back : (loc.outside ? loc.outside.back : null);
    /* Nút back: có lịch sử phiên thì lùi đúng màn vừa xem (backTarget).
       Không có lịch sử (mở thẳng bằng URL, refresh, hoặc bản nhiều trang vừa tải
       lại) → DÙNG `back` khai báo của màn (màn cha nghiệp vụ) thay vì bỏ luôn nút:
       trước đây deep link vào S-31/S-61… không có đường về, phải bấm dock.
       Màn gốc của tab (S-10/S-20/S-23…) không khai báo back → vẫn không có nút.
       Board mode: giữ back khai báo của màn. */
    if (o.code === paintCode) back = isMenuRoot(o.code) ? null : (navStack.length > 1 ? backTarget : back);
    var appbarHtml = o.appbar !== undefined ? o.appbar : appbar({ title: o.title, sub: o.sub, actions: o.actions, back: back });
    return '<div class="screen" id="' + o.code + '" data-code="' + o.code + '" data-dock="' + dockAttr + '"' + (o.hidden ? ' hidden' : '') + '>' +
      '<div class="statusbar"><span>9:41</span><span class="statusbar__right"><span class="statusbar__net">5G</span><span class="statusbar__batt"></span></span></div>' +
      appbarHtml +
      subnav +
      '<main class="viewport ' + (o.pad === false ? 'viewport--flush' : 'viewport--pad') + '">' + o.body + '</main>' +
      (o.foot || '') +
      (hideDock ? '' : dock(dockTab)) +
      '</div>';
  }

  /* ================= trạng thái trong phiên ================= */
  var currentExam = 0;
  /* Trạng thái ca khám phải sống qua điều hướng nhiều trang (mỗi màn 1 URL) */
  var WFS = (function () {
    try { return JSON.parse(sessionStorage.getItem('gsv-wf-exam') || '{}'); } catch (e) { return {}; }
  })();
  var examStarted = WFS.started || {};
  /* Việc đã chỉ định trong ca khám — lưu lại để hiện ở ca đã kết thúc */
  var examActs = WFS.acts || {};
  var examDone = WFS.done || {};
  /* Đơn thuốc đã kê gắn với ca khám: { ma_kham: {items:[], total:0} } */
  var examRx = WFS.rx || {};
  function saveWFS() {
    try {
      sessionStorage.setItem('gsv-wf-exam', JSON.stringify({
        started: examStarted, acts: examActs, done: examDone, rx: examRx,
        lines: (typeof lines !== 'undefined' ? lines : undefined)
      }));
    } catch (e) { }
  }
  Object.keys(examDone).forEach(function (ma) {
    var ex = (D.exams || []).filter(function (x) { return x.ma_kham === ma; })[0];
    if (ex) ex.status = 'Đã thực hiện';
  });
  /* 4 việc sau khám của S-31 — trạng thái mở/đóng của khối "Sau khi khám" */
  var examFinishOpen = false;
  var examServiceOpen = false;
  var currentDate = '27/11';
  var lines = (WFS.lines && WFS.lines.length ? WFS.lines : D.drugLines).slice();
  var searchTerm = '';
  /* S-33 Bệnh án — tra cứu theo từ khoá + chẩn đoán (brief §6.2 FR-30) */
  var baSearch = '';
  var baDiagnosis = 'Tất cả';
  var activeCustomerTab = 'S-21a';
  var currentCustomer = 0;
  var editCustomerId = null;
  var currentAppt = 0;
  var currentDue = 0;
  var currentCare = 0;
  var currentComplaint = 0;
  var currentFilter = 'Chưa thực hiện';
  var invFilter = 'Hết hàng';
  var complaintFilter = 'Tất cả';
  var careFilter = 'Tất cả';
  var afterCareType = 'Tất cả';
  var afterCareRange = '7 ngày';
  var lastReceipt = null;

  /* Lịch sử màn trong phiên: phần tử CUỐI của `navStack` = màn đang mở.
     Nút back = phần tử ngay trước đó (đúng đường người dùng đã đi), không phải
     màn cha khai báo cứng. Bấm back thì POP (không push lại) — trước đây push
     lại nên back xong màn danh sách lại mọc nút back trỏ ngược về màn vừa rời. */
  var navStack = [];
  var navBack = false;      /* lần đổi hash này là do bấm nút back / "về danh sách" */
  var backTarget = null;
  /* Đổi TAB CON (Danh sách ↔ Lịch hẹn…) là di chuyển ngang, không phải đi sâu:
     trước đây mỗi lần đổi bị push vào lịch sử nên màn gốc mọc nút back và bấm
     back quay lại đúng tab vừa rời → back S-20 ↔ S-23 lặp vô hạn. Cờ này cho
     paint() biết lần đổi hash này là do tab con. */
  var subnavSwitch = false;
  /* Hook đọc trạng thái điều hướng cho `_navtest.html` (không ảnh hưởng UI) */
  window.__nav = function () {
    return { stack: navStack.map(function (e) { return e.tab || e.code; }), back: backTarget, code: paintCode };
  };
  /* Hook render 1 màn auth cho `audit.js` (audit.js chạy trong IIFE riêng, không
     thấy `SCREENS`). Chỉ dùng khi ?audit=1 nên không ảnh hưởng bản gửi khách. */
  window.__authRender = function (id) {
    if (!SCREENS[id] || (window.AUTH_SCREENS || []).indexOf(id) < 0) return null;
    return SCREENS[id].render();
  };

  var book = {
    step: 1, customer: null, type: 'Tư vấn', doctor: 'Trần Văn Anh', ktv: 'Vũ Văn Hải',
    tele: 'Đỗ Thị Huệ', services: [], serviceMode: 'default', service: '',
    date: '2026-11-28', time: '09:00',
    duration: '30 phút', note: '', branch: 'GSV', editing: null
  };
  var bookSearch = '';
  /* Admin chi nhánh chỉ được đổi giờ/thời lượng lịch hẹn (Q-104) — sửa ngay trên
     S-25 bằng khối nhỏ, không mở wizard S-24 (wizard là quyền đặt lịch của Lễ tân). */
  var adminShift = null;

  /* ================= nguồn số đếm cho Trang chủ ================= */
  function todayAppts() {
    return D.appointments.filter(function (a) {
      if (a.date !== D.today.short) return false;
      if (ROLE_ID === 'bac-si') return a.doctor === D.staff.match_name;
      return true;
    });
  }
  function openComplaints() {
    return D.complaints.filter(function (k) { return k.status === 'Chưa xử lý'; });
  }
  function careItems() { return D.careWorklist; }
  function careGroup(w) {
    var k = dmyKey(w.due);
    return k < TODAY_KEY ? 'overdue' : (k === TODAY_KEY ? 'today' : 'later');
  }
  function dueSum(key) {
    return D.dues.reduce(function (s, d) { return s + Number(d[key] || 0); }, 0);
  }
  function birthdays() {
    return D.customers.filter(function (c) {
      var p = String(c.dob || '').split('/');
      return p.length === 3 && +p[1] === 11 && +p[0] >= 26 && +p[0] <= 30;
    }).map(function (c) {
      return { customer: c, day: +String(c.dob).split('/')[0] };
    }).sort(function (a, b) { return a.day - b.day; });
  }

  var SOURCES = {
    'exams.cho': function () { return D.exams.filter(function (e) { return e.status === 'Chưa thực hiện'; }).length; },
    'exams.da': function () { return D.exams.filter(function (e) { return e.status === 'Đã thực hiện'; }).length; },
    'appointments.today': function () { return todayAppts().length; },
    'prescriptions.today': function () { return D.prescriptions.filter(function (p) { return p.date === '27/11/2026'; }).length; },
    'care.overdue': function () { return careItems().filter(function (w) { return careGroup(w) === 'overdue'; }).length; },
    'care.today': function () { return careItems().filter(function (w) { return careGroup(w) === 'today'; }).length; },
    'dues.open': function () { return D.dues.filter(function (d) { return d.con_lai > 0; }).length; },
    'dues.phaiThu': function () { return dueSum('phai_thu'); },
    'dues.daThu': function () { return dueSum('da_thu'); },
    'dues.conLai': function () { return dueSum('con_lai'); },
    'dues.thieu': function () { return D.invoices.filter(function (v) { return v.status === 'Nộp thiếu'; }).length; },
    'inventory.het': function () { return D.inventory.filter(function (i) { return i.status === 'Hết hàng'; }).length; },
    'inventory.sapHet': function () { return D.inventory.filter(function (i) { return i.status === 'Sắp hết hàng'; }).length; },
    'inventory.warn': function () { return D.inventory.length; },
    'complaints.open': function () { return openComplaints().length; },
    'birthdays.today': function () { return birthdays().filter(function (b) { return b.day === 27; }).length; },
    'revenue.tinh': function () { return null; } /* Q-21 — chưa có nguồn /report/fin */
  };

  /* ================= khối ③ của Trang chủ ================= */
  var SECTIONS = {
    examsCho: function () {
      var list = D.exams.filter(function (e) { return e.status === 'Chưa thực hiện'; });
      return secHead('Ca chưa thực hiện', '#S-30') +
        (list.length ? '<div class="card-box">' + rows(list.slice(0, 3).map(function (e) {
          var c = cust(e.customer);
          return row({ avatar: initials(c.full_name), title: c.full_name, sub: e.muc_kham, sideTime: e.time, side: statusBadge(e.status), href: '#S-31', attrs: ' data-exam="' + e.ma_kham + '"' });
        })) + '</div>' : '<div class="card-box card-box--pad"><span class="text-sm">Hôm nay không còn ca chờ khám.</span></div>');
    },
    appointmentsToday: function () {
      var list = todayAppts();
      var href = ROLE_ID === 'bac-si' ? '#S-31' : '#S-25';
      return secHead('Lịch hẹn hôm nay', '#S-23') +
        (list.length ? '<div class="card-box">' + rows(list.slice(0, 3).map(function (a) {
          var c = cust(a.customer);
          return row({ title: c.full_name, sub: a.time + ' · ' + a.type + ' · ' + a.service, href: href, attrs: ' data-appt="' + a.id + '"' });
        })) + '</div>' : '<div class="card-box card-box--pad"><span class="text-sm">' + D.today.label + ' chưa có lịch hẹn nào.</span></div>');
    },
    careToday: function () {
      var list = careItems().filter(function (w) { return careGroup(w) !== 'later'; });
      return secHead('Việc CSKH hôm nay', '#S-40') +
        (list.length ? '<div class="card-box">' + rows(list.slice(0, 3).map(function (w) {
          var c = cust(w.customer);
          return row({ title: c.full_name, sub: w.loai, meta: w.note, sideTime: careGroup(w) === 'overdue' ? 'Quá hạn' : 'Hôm nay', href: '#S-41', attrs: ' data-care="' + w.id + '"' });
        })) + '</div>' : '<div class="card-box card-box--pad"><span class="text-sm">Không có việc chăm sóc nào đến hạn hôm nay.</span></div>');
    },
    complaintsOpen: function () {
      var list = openComplaints();
      return secHead('Khiếu nại chưa xử lý', '#S-42') +
        (list.length ? '<div class="card-box">' + rows(list.slice(0, 2).map(function (k) {
          var c = cust(k.customer);
          return row({ title: c.full_name, sub: k.loai + ' · ' + k.content, side: statusBadge(k.status), href: '#S-43', attrs: ' data-complaint="' + k.id + '"' });
        })) + '</div>' : '<div class="card-box card-box--pad"><span class="text-sm">Không còn khiếu nại nào chưa xử lý.</span></div>');
    },
    duesOpen: function () {
      var list = D.dues.filter(function (d) { return d.con_lai > 0; });
      return secHead('Khoản chờ thu', '#S-50') +
        (list.length ? '<div class="card-box">' + rows(list.slice(0, 2).map(function (d) {
          var c = cust(d.customer);
          return row({
            title: c.full_name, sub: txt(d.ten_hang), meta: 'Phải thu ' + money(d.phai_thu) + ' · còn lại ' + money(d.con_lai),
            side: ROLE.can.collect ? ic('chev', 'row__chev') : '', href: ROLE.can.collect ? '#S-51' : null,
            attrs: ' data-due="' + d.id + '"'
          });
        })) + '</div>' : '<div class="card-box card-box--pad"><span class="text-sm">Không còn khoản nào chờ thu.</span></div>');
    },
    inventory: function () {
      var het = SOURCES['inventory.het']();
      var sap = SOURCES['inventory.sapHet']();
      return secHead('Cảnh báo tồn kho', '#S-13') +
        '<div class="card-box">' + rows([
          row({ title: 'Hết hàng', sub: 'Mặt hàng đã hết, cần nhập thêm', side: badge(het + ' mặt hàng', 'bad'), href: '#S-13' }),
          row({ title: 'Sắp hết hàng', sub: 'Mặt hàng dưới ngưỡng tồn', side: badge(sap + ' mặt hàng', 'wait'), href: '#S-13' })
        ]) + '</div>';
    },
    birthdays: function () {
      var list = birthdays();
      return secHead('Sinh nhật khách hàng', '#S-45') +
        (list.length ? '<div class="card-box">' + rows(list.slice(0, 3).map(function (b) {
          return row({ title: b.customer.full_name, sub: 'Sinh nhật ' + b.customer.dob + ' · ' + b.customer.age + ' tuổi', href: '#S-21a', attrs: ' data-customer="' + b.customer.id + '"' });
        })) + '</div>' : '<div class="card-box card-box--pad"><span class="text-sm">Không có sinh nhật khách hàng trong khoảng 26–30/11.</span></div>');
    },
    noShow: function () {
      var list = D.noShows;
      return secHead('Khách hẹn không đến', '#S-46') +
        (list.length ? '<div class="card-box">' + rows(list.slice(0, 2).map(function (n) {
          var c = cust(n.customer);
          return row({ title: c.full_name, sub: fullDate(n.date) + ' · ' + n.type + ' · ' + n.service, meta: n.note, href: '#S-21a', attrs: ' data-customer="' + n.customer + '"' });
        })) + '</div>' : '<div class="card-box card-box--pad"><span class="text-sm">Không có khách hẹn không đến trong kỳ.</span></div>');
    },
    revenue: function () {
      return secHead('Doanh thu tạm tính', ROLE.can.collect ? '#S-15' : null) +
        '<div class="card-box card-box--pad">' +
        '<div class="flex items-center justify-between gap-2"><span class="text-base font-semibold">Chờ dữ liệu</span>' + badge('Q-21', 'wait') + '</div>' +
        '<span class="text-sm">Nguồn <code>/report/fin</code> chưa khảo sát và nhãn thời điểm chưa chốt → không hiện số khi chưa có nguồn.</span>' +
        '</div>';
    }
  };

  /* ================= SCREENS ================= */
  var SCREENS = {};

  /* ================= AUTH — 6 màn trước phiên (S-00…S-05) =================
     Nguồn: sitemap §0 (dòng 68–73) · modules.md §2 (modal chặn "Chọn chi nhánh")
     · forms.md §8 (confirm `Khởi tạo – Chọn chi nhánh`) · brief §6.1 (Đăng nhập
     = Có) + §6.2 (Face ID/vân tay, tự khoá phiên).
     KHÔNG tính vào 89 màn nghiệp vụ: `roles.js` khai báo riêng `AUTH_SCREENS`,
     `roleAllScreens()` không trả về các mã này. Màn auth KHÔNG có dock (ngoài
     app shell) nên dùng `authShell()` riêng, không dùng `shell()`. */
  var AUTH_IDS = window.AUTH_SCREENS || [];
  var AUTH_BRANCHES = ['Phòng khám da liễu ABC', 'Nhà Thuốc ABC'];
  var authBranch = '';
  var authBranchErr = false;
  var authBiometric = true;

  function authShell(o) {
    return '<div class="screen screen--auth" id="' + o.code + '" data-code="' + o.code + '" data-dock="none">' +
      '<div class="statusbar"><span>9:41</span><span class="statusbar__right"><span class="statusbar__net">5G</span><span class="statusbar__batt"></span></span></div>' +
      '<main class="viewport viewport--pad auth">' +
      '<div class="auth__top">' +
      (o.back
        ? '<a class="btn btn-ghost btn-circle" href="' + o.back + '" aria-label="Quay lại">' + ic('back') + '</a>'
        : '<span class="auth__top-ph"></span>') +
      '<span class="auth__code">' + o.code + '</span>' +
      '</div>' +
      '<div class="auth__brand"><span class="auth__mark">GSV</span><span class="auth__app">Staff App</span></div>' +
      '<h1 class="auth__title">' + o.title + '</h1>' +
      (o.sub ? '<p class="auth__sub">' + o.sub + '</p>' : '') +
      o.body +
      '</main>' +
      (o.foot || '') +
      '</div>';
  }

  /* ---- S-00 Splash / kiểm tra phiên ---- */
  SCREENS['S-00'] = {
    title: 'Kiểm tra phiên',
    note: 'Màn đầu tiên khi mở app: kiểm tra phiên còn hạn → `S-01` (chưa có phiên) hoặc `S-04` (phiên còn nhưng đã khoá). Bản wireframe không tự chuyển màn — hai nút dưới đây đóng vai hai nhánh.',
    render: function () {
      return authShell({
        code: 'S-00',
        title: 'Chào mừng trở lại',
        sub: 'Đang kiểm tra phiên đăng nhập trên thiết bị này…',
        body: '<div class="auth__hero">' + ic('lock') + '</div>' +
          '<div class="card-box card-box--pad">' +
          '<div class="flex items-center justify-between gap-2"><span class="text-sm font-semibold">Phiên lưu trên thiết bị</span>' + badge('Còn hạn', 'ok') + '</div>' +
          '<p class="muted">Lần đăng nhập gần nhất: 26/11/2026 · 18:02 · thiết bị này. Nhật ký đăng nhập theo thiết bị (brief §6.2) — chưa có màn web tương ứng.</p>' +
          '</div>' +
          '<p class="hint">Thời gian tự khoá phiên chưa có giá trị trong tài liệu BA → <b>[?] Q-107</b>. Wireframe hiển thị 2 nhánh thay vì tự đếm giờ.</p>',
        foot: '<div class="foot">' +
          '<a class="btn btn-ghost" href="#S-04">Khoá phiên</a>' +
          '<a class="btn btn-primary" href="#S-01">Đăng nhập</a></div>'
      });
    }
  };

  /* ---- S-01 Đăng nhập ---- */
  SCREENS['S-01'] = {
    title: 'Đăng nhập',
    note: 'Nguồn web: `POST /account/login` (username + mật khẩu + reCAPTCHA — mobile bỏ reCAPTCHA). Mobile thêm Face ID/vân tay sau lần đầu (brief §6.2). Tài khoản >1 chi nhánh → `S-02`.',
    render: function () {
      return authShell({
        code: 'S-01',
        title: 'Đăng nhập',
        sub: 'Dùng tài khoản nhân viên của hệ thống trung tâm (không tạo tài khoản riêng cho app).',
        back: '#S-00',
        body: '<div class="card-box card-box--pad">' +
          '<label class="field"><span class="field__label">Tên đăng nhập</span>' +
          '<input class="input" name="auth_user" value="' + txt(D.staff.username) + '" autocomplete="username"></label>' +
          '<label class="field"><span class="field__label">Mật khẩu</span>' +
          '<input class="input" type="password" name="auth_pass" value="demo1234" autocomplete="current-password"></label>' +
          '<div class="flex justify-end"><a class="btn btn-ghost btn-sm" href="#S-03">Quên mật khẩu?</a></div>' +
          '</div>' +
          '<button class="btn btn-primary" data-action="auth-login">Đăng nhập</button>' +
          '<button class="btn btn-ghost" data-action="auth-biometric">' + ic('user') + ' Đăng nhập bằng Face ID</button>' +
          '<p class="hint">Face ID/vân tay chỉ bật sau lần đăng nhập đầu — bật/tắt ở <a href="#S-05">Cài đặt bảo mật</a>. Sai mật khẩu quá số lần: chưa có quy định trong tài liệu BA → <b>[?]</b>.</p>' +
          '<div class="alert alert-soft"><span class="text-sm">Tài khoản demo của vai trò đang mở: <b>' + txt(D.staff.full_name) + '</b> (' + ROLE.label + '). Đổi vai trò ở màn chọn vai trò.</span></div>'
      });
    }
  };

  /* ---- S-02 Chọn chi nhánh (bắt buộc trước khi dùng) ---- */
  SCREENS['S-02'] = {
    title: 'Chọn chi nhánh',
    note: 'Mô phỏng modal chặn `Khởi tạo – Chọn chi nhánh` của web (modules.md §2): bắt buộc chọn trước khi dùng, có `Đăng xuất`, lỗi `Vui lòng chọn chi nhánh`. Chỉ hiện khi tài khoản >1 chi nhánh; nhớ lựa chọn cho lần sau.',
    render: function () {
      var options = AUTH_BRANCHES.map(function (b) {
        var on = authBranch === b;
        return '<button type="button" class="row' + (on ? ' row--on' : '') + '" data-action="auth-branch-pick" data-value="' + b + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="auth__radio' + (on ? ' auth__radio--on' : '') + '" aria-hidden="true"></span>' +
          '<div class="row__main"><span class="row__title">' + b + '</span>' +
          '<span class="row__sub">' + (b === D.staff.branch ? 'Chi nhánh của tài khoản' : 'Chi nhánh liên kết') + '</span></div></button>';
      }).join('');

      return authShell({
        code: 'S-02',
        title: 'Chọn chi nhánh',
        sub: txt(D.staff.full_name) + ' · ' + ROLE.label + ' · tài khoản có 2 chi nhánh',
        back: '#S-01',
        body: (authBranchErr
          ? '<div class="alert alert-error alert-soft"><span class="text-sm">Vui lòng chọn chi nhánh</span></div>'
          : '') +
          '<p class="text-sm">Toàn bộ dữ liệu (lịch hẹn, khách, công nợ, tồn kho) tính theo chi nhánh đang chọn. Đổi chi nhánh được ở <a href="#S-60">Tài khoản</a> khi đang dùng app.</p>' +
          rows([options]) +
          '<p class="hint">Lựa chọn được ghi nhớ cho lần mở sau (web “nhớ lựa chọn”). Nếu tài khoản chỉ có 1 chi nhánh, màn này bị bỏ qua.</p>',
        foot: '<div class="foot">' +
          '<button class="btn btn-ghost" data-action="auth-logout">Đăng xuất</button>' +
          '<button class="btn btn-primary" data-action="auth-branch-ok">Xác nhận</button></div>'
      });
    }
  };

  /* ---- S-03 Quên mật khẩu ---- */
  SCREENS['S-03'] = {
    title: 'Quên mật khẩu',
    note: 'Web chỉ có `Đổi mật khẩu` trong menu tài khoản; **luồng quên mật khẩu chưa khảo sát** (Q-01) → dựng khung, không đặt enum/kênh gửi.',
    render: function () {
      return authShell({
        code: 'S-03',
        title: 'Quên mật khẩu',
        sub: 'Nhập tên đăng nhập hoặc số điện thoại để nhận hướng dẫn đặt lại mật khẩu.',
        back: '#S-01',
        body: '<div class="card-box card-box--pad">' +
          '<label class="field"><span class="field__label">Tên đăng nhập hoặc số điện thoại</span>' +
          '<input class="input" name="auth_forgot" placeholder="travan.anh hoặc 0901 234 567"></label>' +
          '<p class="hint">Kênh gửi (SMS / email / do quản trị đặt lại) <b>chưa có trong tài liệu BA</b> → <b>[?] Q-01</b>. Không tự đặt OTP khi chưa chốt.</p>' +
          '</div>' +
          '<button class="btn btn-primary" data-action="auth-forgot">Gửi yêu cầu</button>' +
          '<a class="btn btn-ghost" href="#S-01">Về Đăng nhập</a>'
      });
    }
  };

  /* ---- S-04 Khoá phiên ---- */
  SCREENS['S-04'] = {
    title: 'Khoá phiên',
    note: 'Brief §6.2: tự khoá sau X phút không hoạt động, mở bằng sinh trắc học, fallback mật khẩu. Web không có màn tương ứng — đặc thù mobile.',
    render: function () {
      return authShell({
        code: 'S-04',
        title: 'Phiên đã khoá',
        sub: 'Vì bảo mật dữ liệu bệnh nhân, app tự khoá khi không hoạt động.',
        back: '#S-00',
        body: '<div class="card-box card-box--pad">' +
          '<div class="flex items-center gap-3">' +
          '<div class="avatar avatar-placeholder"><div class="bg-base-300 w-12 rounded-full"><span class="text-base font-semibold">' + initials(D.staff.full_name) + '</span></div></div>' +
          '<div class="row__main"><span class="row__title">' + txt(D.staff.full_name) + '</span>' +
          '<span class="row__sub">' + txt(D.staff.username) + ' · ' + ROLE.label + '</span></div></div>' +
          '<div class="divide-line"></div>' +
          '<div class="kv"><dt>Chi nhánh</dt><dd>' + (authBranch || txt(D.staff.branch)) + '</dd></div>' +
          '<div class="kv"><dt>Khoá lúc</dt><dd>09:41</dd></div>' +
          '</div>' +
          (authBiometric
            ? '<button class="btn btn-primary" data-action="auth-unlock">' + ic('user') + ' Mở bằng Face ID</button>'
            : '') +
          '<a class="btn btn-ghost" href="#S-01">Dùng mật khẩu</a>' +
          '<p class="hint">Thời gian tự khoá (X phút) chưa chốt trong BA → <b>[?] Q-107</b>; cấu hình ở <a href="#S-05">Cài đặt bảo mật</a>.</p>'
      });
    }
  };

  /* ---- S-05 Cài đặt bảo mật ---- */
  SCREENS['S-05'] = {
    title: 'Cài đặt bảo mật',
    note: 'Vào từ `S-04` và `S-62`. Nguồn: brief §6.2 (sinh trắc học, tự khoá phiên, nhật ký thiết bị, thu hồi phiên). Web không có màn tương ứng; ngưỡng thời gian chưa có → `[?]`.',
    render: function () {
      return authShell({
        code: 'S-05',
        title: 'Cài đặt bảo mật',
        sub: 'Bảo vệ dữ liệu bệnh nhân trên thiết bị di động.',
        back: '#S-62',
        body: secHead('Mở khoá') +
          '<div class="card-box">' +
          '<label class="row row--static"><div class="row__main"><span class="row__title">Face ID / vân tay</span>' +
          '<span class="row__sub">Mở khoá nhanh sau lần đăng nhập đầu</span></div>' +
          '<input type="checkbox" class="toggle toggle-sm" data-action="auth-toggle-bio" ' + (authBiometric ? 'checked' : '') + ' aria-label="Bật Face ID"></label>' +
          '</div>' +
          secHead('Tự khoá phiên') +
          '<div class="card-box">' +
          row({ title: 'Thời gian tự khoá', sub: 'Chưa có giá trị trong tài liệu BA', side: badge('[?] Q-107', 'wait') }) +
          '</div>' +
          '<p class="hint">Không đặt mốc 1/5/15 phút khi chưa chốt — ngưỡng này ảnh hưởng trải nghiệm và chính sách bảo mật.</p>' +
          secHead('Thiết bị & phiên') +
          '<div class="card-box">' +
          row({ title: 'Thiết bị tin cậy', sub: 'Xem lần đăng nhập gần đây', side: badge('Chờ dữ liệu', 'none') }) +
          '<div class="divide-line"></div>' +
          '<div class="row row--static"><div class="row__main"><span class="row__title">Thu hồi các phiên khác</span>' +
          '<span class="row__sub">Đăng xuất khỏi mọi thiết bị khác</span></div>' +
          '<button class="btn btn-ghost btn-sm" data-action="auth-revoke">Thu hồi</button></div>' +
          '</div>' +
          '<p class="hint">Danh sách thiết bị và thời điểm đăng nhập chưa có nguồn dữ liệu → không dựng bảng. <b>[?]</b></p>',
        foot: '<div class="foot"><a class="btn btn-primary" href="#S-62">Xong</a></div>'
      });
    }
  };

  /* ---- S-10 Trang chủ (1 frame · 3 khối theo vai trò) ---- */
  SCREENS['S-10'] = {
    title: 'Trang chủ',
    note: '3 khối cố định ① thống kê ② shortcut ③ section, nội dung theo vai trò (§0b). Ô chưa có nguồn thì <b>ẩn thẻ</b>, không hiện 0 giả.',
    render: function () {
      var blocks = [];
      var kpis = ROLE.home.kpi.map(function (k) {
        var v = SOURCES[k.source] ? SOURCES[k.source]() : null;
        if (v === null || v === undefined) return '';
        return kpi(k.label, k.unit === 'đ' ? shortMoney(v) : v, k.unit, k.href);
      }).filter(Boolean);
      if (kpis.length) blocks.push(secHead('Hôm nay') + '<div class="kpi-grid">' + kpis.join('') + '</div>');
      if (ROLE.home.quick.length) {
        blocks.push('<div class="quick">' + ROLE.home.quick.map(function (q) {
          return '<a href="' + q.href + '">' + ic(q.icon) + '<span>' + q.label + '</span></a>';
        }).join('') + '</div>');
      }
      ROLE.home.sections.forEach(function (k) {
        if (SECTIONS[k]) blocks.push(SECTIONS[k]());
      });

      var ROLE_PREFIX = { 'bac-si': 'BS.', 'hotline': 'CSKH.', 'ke-toan': 'KT.', 'duoc-sy': 'DS.', 'marketing': 'MKT.', 'admin': 'ADMIN.' };
      var cleanName = txt(D.staff.display_name || D.staff.full_name).replace(/^(BS CK1|BS|CSKH|KTV|KT|DS|MKT|ADMIN)\.?\s+/i, '');
      var homeAppbar = '<header class="appbar appbar--home">' +
        '<div class="avatar avatar-placeholder appbar__avatar"><div class="bg-base-300 w-10 rounded-full"><span class="text-sm font-semibold">' + initials(cleanName) + '</span></div></div>' +
        '<div class="appbar__text"><h1 class="appbar__title">' + (ROLE_PREFIX[ROLE_ID] || '') + ' ' + cleanName + '</h1>' +
        '<span class="appbar__sub">' + D.staff.branch + '</span></div>' +
        '<button class="btn btn-ghost btn-circle" data-action="toast" data-msg="2 thông báo mới: 1 việc chăm sóc, 1 khiếu nại" aria-label="Thông báo">' + ic('bell') + '</button>' +
        '</header>';

      return shell({
        code: 'S-10',
        appbar: homeAppbar,
        body: blocks.join('')
      });
    }
  };

  /* ---- S-20 Danh sách khách hàng ---- */
  SCREENS['S-20'] = {
    title: 'Khách hàng',
    note: 'Dòng danh sách 2 dòng chữ: <code>full_name</code> + <code>phone</code>. Nút tạo khách chỉ hiện với vai trò có quyền (Hotline · Kế toán [?] XĐ-03).',
    render: function () {
      var q = searchTerm.trim().toLowerCase();
      var list = D.customers.filter(function (c) {
        if (!q) return true;
        return (c.full_name + ' ' + c.phone + ' ' + c.ma_kh).toLowerCase().indexOf(q) >= 0;
      });

      var body = '<div class="list-wrap">' +
        '<label class="input flex items-center gap-2"><span class="opacity-60">' + ic('search') + '</span>' +
        '<input class="grow" placeholder="Tìm tên hoặc số điện thoại" value="' + searchTerm + '" data-action="search"></label>' +
        '<div class="sec-head"><span class="muted">Sắp xếp: Ngày tạo</span>' + badge(D.staff.branch, 'none') + '</div>' +
        (list.length ? rows(list.map(function (c) {
          return row({ avatar: initials(c.full_name), title: c.full_name, sub: c.phone, href: '#S-21a', attrs: ' data-customer="' + c.id + '"' });
        })) : empty({
          center: true,
          title: 'Không tìm thấy khách hàng',
          desc: 'Không có khách nào khớp “' + searchTerm + '”. Thử số điện thoại khác, hoặc tìm theo tên và mã khách.',
          cta: { action: 'clear-search', label: 'Xoá từ khoá' }
        })) +
        '</div>';

      var foot = ROLE.can.createCustomer
        ? '<div class="foot"><a class="btn btn-primary" href="#S-22">Tạo khách hàng</a></div>'
        : '';

      return shell({ code: 'S-20', title: 'Khách hàng', body: body, foot: foot, pad: false });
    }
  };

  /* ---- S-21 Hồ sơ khách hàng (8 tab trong màn) ---- */
  var CUSTOMER_TABS = [
    { id: 'S-21a', label: 'Thông tin' },
    { id: 'S-21b', label: 'Lịch hẹn' },
    { id: 'S-21c', label: 'Dịch vụ' },
    { id: 'S-21d', label: 'Khám bệnh' },
    { id: 'S-21e', label: 'Đơn thuốc' },
    { id: 'S-21f', label: 'Thanh toán' },
    { id: 'S-21g', label: 'Tiền sử' },
    { id: 'S-21h', label: 'CSKH' }
  ];
  function ofCustomer(list, id) {
    return list.filter(function (x) { return x.customer === id; });
  }

  SCREENS['S-21'] = {
    title: 'Hồ sơ khách hàng',
    note: '8 tab trong màn (<code>S-21a…h</code>) — không phải màn thật. Quyền ghi theo vai trò: sửa thông tin, đặt lịch, kê đơn, thu tiền đều ẩn nếu vai trò không có.',
    render: function () {
      var c = D.customers[currentCustomer] || D.customers[0];
      var cross = ROLE.cross && ROLE.cross['S-21'];
      var tabBar = '<div class="subnav"><div role="tablist" class="tabs tabs--line tabs--scroll" aria-label="Nội dung hồ sơ">' +
        CUSTOMER_TABS.map(function (t) {
          var on = t.id === activeCustomerTab;
          return '<a role="tab" aria-selected="' + (on ? 'true' : 'false') + '" href="#' + t.id + '" class="tab' + (on ? ' tab-active' : '') + '">' + t.label + '</a>';
        }).join('') + '</div></div>';

      var header = '<div class="card-box card-box--pad">' +
        '<div class="flex items-center gap-3">' +
        '<div class="avatar avatar-placeholder"><div class="bg-base-300 w-14 rounded-full"><span class="text-lg font-semibold">' + initials(c.full_name) + '</span></div></div>' +
        '<div class="row__main"><span class="row__title">' + c.full_name + '</span>' +
        '<span class="row__sub">' + c.ma_kh + ' · ' + c.phone + '</span></div>' +
        '<button class="btn btn-ghost btn-circle" data-action="toast" data-msg="Gọi ' + c.phone + '" aria-label="Gọi khách">' + ic('phone') + '</button>' +
        '<button class="btn btn-ghost btn-circle" data-action="toast" data-msg="Mở tin nhắn cho ' + c.full_name + '" aria-label="Nhắn khách">' + ic('chat') + '</button>' +
        '</div>' +
        '<div class="pill-row">' + badge(c.branch, 'none') + (c.allergy ? badge('Dị ứng ' + c.allergy, 'bad') : '') + '</div>' +
        '</div>';

      var content = '';
      if (activeCustomerTab === 'S-21a') {
        content = '<div class="card-box card-box--pad"><dl class="dl">' +
          '<div class="kv"><dt>Họ tên</dt><dd>' + c.full_name + '</dd></div>' +
          '<div class="kv"><dt>Mã khách</dt><dd>' + c.ma_kh + '</dd></div>' +
          '<div class="kv"><dt>Ngày sinh</dt><dd>' + c.dob + ' (' + c.age + ' tuổi)</dd></div>' +
          '<div class="kv"><dt>Giới tính</dt><dd>' + c.gender + '</dd></div>' +
          '<div class="kv"><dt>Điện thoại</dt><dd>' + c.phone + '</dd></div>' +
          '<div class="kv"><dt>Địa chỉ</dt><dd>' + c.address + '</dd></div>' +
          '<div class="kv"><dt>Chi nhánh</dt><dd>' + c.branch + '</dd></div>' +
          '<div class="kv"><dt>Hạng</dt><dd>' + txt(c.hang) + '</dd></div>' +
          '<div class="kv"><dt>Nguồn KH</dt><dd>' + txt(c.nguon_kh) + '</dd></div>' +
          '<div class="kv"><dt>Người chăm sóc</dt><dd>' + c.care_staff + '</dd></div>' +
          '<div class="kv"><dt>Ngày tạo</dt><dd>' + c.created_at + '</dd></div>' +
          '</dl></div>' +
          (ROLE.can.editCustomer
            ? '<button class="btn btn-ghost" data-action="edit-customer" data-id="' + c.id + '">Sửa thông tin khách</button>'
            : '<p class="muted">' + (ROLE_ID === 'ke-toan'
              ? 'Kế toán xem hồ sơ chỉ đọc — quyền sửa chưa xác định (XĐ-06).'
              : 'Vai trò này xem hồ sơ chỉ đọc. Sửa thông tin khách thuộc Hotline / CSKH.') + '</p>');
      } else if (activeCustomerTab === 'S-21b') {
        var appts = ofCustomer(D.appointmentHistory, c.id);
        content = (appts.length ? '<div class="card-box">' + rows(appts.map(function (a) {
          return row({ title: a.date + ' · ' + a.time, sub: a.type + ' · ' + a.service, meta: a.duration + ' · ' + a.note });
        })) + '</div>' : empty({
          title: 'Chưa có lịch hẹn',
          desc: 'Khách này chưa có lịch hẹn nào trong hệ thống. Lịch hẹn do lễ tân hoặc Hotline tạo trên Desktop.'
        })) +
          (ROLE.can.book
            ? '<a class="btn btn-ghost" href="#S-24">Đặt lịch cho khách này</a>'
            : '<p class="muted">Chỉ đọc. Lịch hẹn chưa có bộ trạng thái có dữ liệu trên web (Q-04).</p>');
      } else if (activeCustomerTab === 'S-21c') {
        var packs = ofCustomer(D.packages, c.id);
        content = (packs.length ? packs.map(function (p) {
          return '<div class="card-box card-box--pad">' +
            '<div class="text-base font-semibold">' + txt(p.service) + '</div>' +
            '<div class="muted">Hiệu lực đến ' + p.valid_to + '</div>' +
            '<progress class="progress progress-neutral" value="' + p.used + '" max="' + p.total + '"></progress>' +
            '<div class="kv"><dt>Đã dùng ' + p.used + '/' + p.total + ' buổi</dt><dd>Còn ' + p.remaining + ' buổi</dd></div>' +
            '</div>';
        }).join('') : empty({
          title: 'Chưa có gói dịch vụ',
          desc: 'Khách chưa có gói hoặc liệu trình nào còn hiệu lực trong hệ thống.'
        })) +
          '<div class="alert alert-soft"><span class="text-sm">Chưa xem được <b>từng buổi</b> (ngày, người thực hiện, trạng thái buổi): web không có cấu trúc buổi điều trị (Q-78). Tên gói và số buổi lấy từ nghiệp vụ brief, chưa có danh mục gói trên web (Q-75).</span></div>';
      } else if (activeCustomerTab === 'S-21d') {
        var examsC = ofCustomer(D.examHistory, c.id);
        content = examsC.length ? '<div class="card-box">' + rows(examsC.map(function (h) {
          return row({ title: h.date + ' · ' + h.muc_kham, sub: h.chan_doan, meta: 'Bác sĩ: ' + h.doctor, side: statusBadge(h.status) });
        })) + '</div>' : empty({
          title: 'Chưa có ca khám',
          desc: 'Khách chưa khám lần nào. Ca khám được tạo khi khách đến quầy hoặc từ lịch hẹn.'
        });
      } else if (activeCustomerTab === 'S-21e') {
        var rxs = ofCustomer(D.customerPrescriptions, c.id);
        content = (rxs.length ? '<div class="card-box">' + rows(rxs.map(function (p) {
          return row({ title: p.ma_don, sub: p.date + ' · ' + p.item_count + ' thuốc', meta: p.chan_doan });
        })) + '</div>' : empty({
          title: 'Chưa có đơn thuốc',
          desc: 'Khách chưa được kê đơn lần nào. Đơn được tạo trong ca khám ở tab Khám bệnh.'
        })) +
          (ROLE.can.prescribe ? '<a class="btn btn-primary" href="#S-32">Kê đơn cho khách này</a>' : '');
      } else if (activeCustomerTab === 'S-21f') {
        var bills = ofCustomer(D.invoices, c.id);
        content = (bills.length ? '<div class="card-box">' + rows(bills.map(function (v) {
          return row({ title: v.ma_phieu + ' · ' + money(v.total), sub: v.created_at + ' · đã thu ' + money(v.paid), meta: v.remaining ? 'Còn lại ' + money(v.remaining) : 'Đã thu đủ', side: statusBadge(v.status) });
        })) + '</div>' : empty({
          title: 'Chưa có phiếu thu',
          desc: 'Khách chưa phát sinh phiếu thu nào. Phiếu thu do thu ngân tạo ở quầy.'
        })) +
          (ROLE.can.collect
            ? '<a class="btn btn-ghost" href="#S-50">Sang Cần thu để thu tiền</a>'
            : '<p class="muted">' + (ROLE_ID === 'ke-toan'
              ? 'Kế toán xem công nợ tại đây; thu tiền thực hiện ở Thu phí › Cần thu.'
              : 'Chỉ đọc — vai trò này không thu tiền trên mobile.') + '</p>');
      } else if (activeCustomerTab === 'S-21g') {
        content = '<div class="alert alert-warning alert-soft"><span class="text-sm"><b>Dị ứng:</b> ' + (c.allergy || 'Không ghi nhận') + '</span></div>' +
          '<div class="card-box card-box--pad"><dl class="dl">' +
          '<div class="kv"><dt>Bệnh nền</dt><dd>' + (c.background || 'Chưa ghi nhận') + '</dd></div>' +
          '<div class="kv"><dt>Cập nhật gần nhất</dt><dd>31/08/2026</dd></div>' +
          '</dl></div>' +
          '<div class="alert alert-soft"><span class="text-sm">Dữ liệu tiền sử chi tiết chưa có trong web (IA §9 #5) — phần này mới có dị ứng + bệnh nền.</span></div>';
      } else {
        var cares = ofCustomer(D.careTasks, c.id);
        var comps = ofCustomer(D.complaints, c.id);
        content = secHead('Việc chăm sóc') +
          (cares.length ? '<div class="card-box">' + rows(cares.map(function (t) {
            return row({ title: t.loai, sub: t.care_date + ' · ' + t.handler, meta: t.note });
          })) + '</div>' : empty({
            title: 'Không có việc chăm sóc',
            desc: 'Khách chưa có việc chăm sóc nào được giao. CSKH tạo việc sau mỗi buổi điều trị.'
          })) +
          secHead('Khiếu nại') +
          (comps.length ? '<div class="card-box">' + rows(comps.map(function (k) {
            return row({ title: k.loai, sub: k.content, meta: k.process_date + ' · ' + k.handler + ' · ' + k.status });
          })) + '</div>' : empty({
            title: 'Không có khiếu nại',
            desc: 'Khách chưa gửi khiếu nại nào. Khiếu nại từ Patient App hoặc Hotline sẽ hiện ở đây.'
          }));
      }

      return shell({
        code: 'S-21', subnav: tabBar,
        title: c.full_name, sub: c.ma_kh + ' · ' + c.phone,
        back: cross ? cross.back : '#S-20',
        body: header + content
      });
    }
  };

  /* ---- S-22 Tạo / sửa khách hàng (9 field, 2 bắt buộc) ---- */
  SCREENS['S-22'] = {
    title: 'Tạo khách hàng',
    note: 'Form khách hàng của web (forms.md §1, 9 field). Mobile bỏ bớt field Desktop; <code>Mã KH</code> hệ thống sinh. Quyền tạo khách của Kế toán còn <b>XĐ-03</b> → chặn lưu.',
    render: function () {
      var editing = editCustomerId ? cust(editCustomerId) : null;
      var c = editing || {};
      var unconfirmed = ROLE.can.createCustomer === 'unconfirmed';
      var provinces = D.provinces.map(function (p) {
        return '<option' + (c.tinh === p ? ' selected' : '') + '>' + p + '</option>';
      }).join('');

      var body =
        (unconfirmed ? '<div class="alert alert-warning alert-soft"><span class="text-sm"><b>Chờ chốt quyền:</b> IA §6 không nói Kế toán được tạo khách, web lại cấp quyền — <b>XĐ-03</b>. Form hiển thị để review, chưa lưu được.</span></div>' : '') +
        (editing ? '<div class="alert alert-soft"><span class="text-sm">Đang sửa hồ sơ <b>' + c.ma_kh + '</b>. Mã khách giữ nguyên.</span></div>' : '') +
        '<div class="card-box card-box--pad">' +
        '<label class="field"><span class="field__label">Họ tên *</span><input class="input" name="full_name" value="' + (c.full_name || '') + '" placeholder="Nguyễn Văn A"></label>' +
        '<label class="field"><span class="field__label">Điện thoại</span><input class="input" name="phone" inputmode="tel" value="' + (c.phone || '') + '" placeholder="09xx xxx xxx"></label>' +
        '<div class="form-grid">' +
        '<label class="field"><span class="field__label">Ngày sinh</span><input class="input" name="dob" placeholder="dd/mm/yyyy" value="' + (c.dob || '') + '"></label>' +
        '<label class="field"><span class="field__label">Giới tính</span><select class="select" name="gender">' +
        '<option value="">Chọn</option><option' + (c.gender === 'Nữ' ? ' selected' : '') + '>Nữ</option><option' + (c.gender === 'Nam' ? ' selected' : '') + '>Nam</option></select></label>' +
        '</div>' +
        '<label class="field"><span class="field__label">Mã khách hàng</span><input class="input" value="' + (editing ? c.ma_kh : 'Hệ thống tự sinh') + '" readonly></label>' +
        '<label class="field"><span class="field__label">Chi nhánh</span><select class="select" name="branch">' +
        '<option>Phòng khám da liễu ABC</option><option>Nhà Thuốc ABC</option></select></label>' +
        '<label class="field"><span class="field__label">Tỉnh/Thành phố</span><select class="select" name="tinh">' + provinces + '</select></label>' +
        '<label class="field"><span class="field__label">Xã/Phường</span><select class="select" name="xa"><option>Chọn Tỉnh/Thành phố trước</option></select><span class="field__hint">Danh mục Xã/Phường phụ thuộc Tỉnh — chưa khảo sát đủ danh sách.</span></label>' +
        '<label class="field"><span class="field__label">Địa chỉ</span><input class="input" name="address" value="' + (c.address || '') + '" placeholder="Số nhà, đường, phường/quận"></label>' +
        '</div>' +
        '<p class="muted">Chỉ <b>Họ tên</b> là bắt buộc. <code>Mã KH</code>, <code>Hạng</code>, <code>Nguồn KH</code> do hệ thống/CSKH cập nhật sau.</p>';

      return shell({
        code: 'S-22', title: editing ? 'Sửa khách hàng' : 'Tạo khách hàng',
        sub: editing ? c.ma_kh : 'Quầy tiếp đón · ' + D.today.short + '/2026',
        back: editing ? '#S-21a' : '#S-20',
        body: body,
        foot: '<div class="foot"><a class="btn btn-ghost" href="' + (editing ? '#S-21a' : '#S-20') + '">Huỷ</a>' +
          '<button class="btn btn-primary" data-action="save-customer">' + (editing ? 'Lưu thay đổi' : 'Tạo khách') + '</button></div>'
      });
    }
  };

  /* ---- S-23 Lịch hẹn (theo ngày) ---- */
  var DATE_TABS = [
    { d: '24', wd: 'T2' }, { d: '25', wd: 'T3' }, { d: '26', wd: 'T4' }, { d: '27', wd: 'T5' },
    { d: '28', wd: 'T6' }, { d: '29', wd: 'T7' }, { d: '30', wd: 'CN' }
  ];

  SCREENS['S-23'] = {
    title: 'Lịch hẹn',
    note: 'Màn dùng chung 4 vai trò, khác nhau ở quyền: Bác sĩ chỉ đọc + chạm 1 lịch → <b>S-31 thẳng</b> (QĐ-5); Hotline có nút Đặt lịch + chạm → S-25; Kế toán / Admin chỉ đọc → S-25.',
    render: function () {
      var list = D.appointments.filter(function (a) {
        if (a.date !== currentDate) return false;
        if (ROLE_ID === 'bac-si') return a.doctor === D.staff.match_name;
        return true;
      });
      var label = currentDate === '27/11' ? 'Thứ Năm, 27/11/2026' : 'Tháng 11, ' + currentDate + '/2026';
      var rowHref = ROLE_ID === 'bac-si' ? '#S-31' : '#S-25';

      var strip = '<div class="datestrip">' + DATE_TABS.map(function (t) {
        var on = t.d === currentDate.split('/')[0];
        return '<button class="datestrip__item' + (on ? ' datestrip__item--on' : '') + '" data-action="date" data-date="' + t.d + '/11" aria-pressed="' + (on ? 'true' : 'false') + '"><span>' + t.wd + '</span><span class="datestrip__day">' + t.d + '</span></button>';
      }).join('') + '</div>';

      var listHtml;
      if (list.length) {
        listHtml = rows(list.map(function (a) {
          var c = cust(a.customer);
          return row({
            title: c.full_name,
            sub: a.time + ' · ' + a.type + ' · ' + a.service,
            meta: ROLE_ID === 'bac-si' ? a.duration + ' · ' + a.note : a.duration + ' · ' + a.doctor + ' · ' + a.note,
            sideTime: a.time,
            href: rowHref,
            attrs: ' data-appt="' + a.id + '"'
          });
        })) + '<p class="hint">' + (ROLE_ID === 'bac-si' ? 'Chạm một lịch hẹn để mở ca khám.' : 'Chạm một lịch hẹn để xem chi tiết.') + '</p>';
      } else {
        listHtml = empty({
          center: true,
          title: 'Ngày này chưa có lịch hẹn',
          desc: (ROLE_ID === 'bac-si'
            ? 'Không có khách nào đặt lịch với bạn trong ngày ' + currentDate + '/2026. Chọn ngày khác, hoặc xem hàng chờ ở tab DS chờ khám.'
            : 'Không có khách nào đặt lịch trong ngày ' + currentDate + '/2026. Chọn ngày khác hoặc tạo lịch hẹn mới.'),
          cta: { action: 'date-today', label: 'Về hôm nay' }
        });
      }
      var body = strip + '<div class="list-wrap">' + listHtml + '</div>';

      return shell({
        code: 'S-23',
        title: 'Lịch hẹn', sub: label,
        actions: '<button class="btn btn-ghost btn-circle" data-action="toast" data-msg="Chọn ngày khác: dùng dải ngày phía trên" aria-label="Chọn ngày">' + ic('cal') + '</button>',
        body: body, pad: false,
        foot: ROLE.can.book ? '<div class="foot"><a class="btn btn-primary" href="#S-24">Đặt lịch hẹn</a></div>' : ''
      });
    }
  };

  /* ---- S-24 Đặt lịch hẹn (wizard 3 bước theo M-S4) ---- */
  var TIME_SLOTS = ['06:00', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];
  var DURATIONS = ['15 phút', '30 phút', '60 phút', '90 phút', '120 phút'];
  var GSV_SERVICES = ['Chăm sóc da', 'Điều trị nám', 'Laser sẹo rỗ', 'Triệt lông', 'Phun xăm', 'Tư vấn da liễu'];

  SCREENS['S-24'] = {
    title: 'Đặt lịch hẹn',
    note: 'Wizard 3 bước (M-S4): khách → chi nhánh/bác sĩ/dịch vụ → ngày + khung giờ. Giờ hẹn và thời lượng là enum thật của form web (forms.md §2).',
    render: function () {
      var step = book.step;
      var steps = '<ul class="steps steps-horizontal">' +
        '<li class="step' + (step >= 1 ? ' step-primary' : '') + '">Chọn khách</li>' +
        '<li class="step' + (step >= 2 ? ' step-primary' : '') + '">Bác sĩ · dịch vụ</li>' +
        '<li class="step' + (step >= 3 ? ' step-primary' : '') + '">Ngày · giờ</li>' +
        '</ul>';

      var body = '<div class="card-box card-box--pad">' + steps + '</div>';

      if (step === 1) {
        var bq = bookSearch.trim().toLowerCase();
        var bookList = D.customers.filter(function (c) {
          if (!bq) return true;
          return (c.full_name + ' ' + c.phone + ' ' + c.ma_kh).toLowerCase().indexOf(bq) >= 0;
        });
        body += '<div class="card-box card-box--pad">' +
          '<label class="input flex items-center gap-2"><span class="opacity-60">' + ic('search') + '</span>' +
          '<input class="grow" placeholder="Tìm khách theo tên, SĐT hoặc mã" value="' + bookSearch + '" data-action="book-search"></label>' +
          '</div>' +
          (bookList.length ? '<div class="card-box">' + bookList.map(function (c) {
            var on = book.customer === c.id;
            return '<div class="row" data-action="book-customer" data-id="' + c.id + '">' +
              '<div class="row__main"><span class="row__title">' + c.full_name + '</span>' +
              '<span class="row__sub">' + c.ma_kh + ' · ' + c.phone + '</span></div>' +
              '<div class="row__side"><span class="radio-dot' + (on ? ' radio-dot--on' : '') + '"></span></div></div>';
          }).join('') + '</div>'
            : empty({ center: true, title: 'Không tìm thấy khách', desc: 'Không có khách nào khớp “' + bookSearch + '”. Thử số điện thoại hoặc mã khách.', cta: { action: 'book-search-clear', label: 'Xoá từ khoá' } })) +
          '<a class="btn btn-ghost" href="#S-22">Khách chưa có hồ sơ → tạo nhanh</a>';
      } else if (step === 2) {
        var pkgs = D.packages.filter(function (p) { return p.customer === book.customer; });
        body += '<div class="card-box card-box--pad">' +
          '<span class="field__label">Loại lịch hẹn</span>' +
          '<div class="chips" role="group" aria-label="Loại lịch hẹn">' +
          ['Tư vấn', 'Điều trị'].map(function (t) {
            return '<button class="chip' + (book.type === t ? ' chip--on' : '') + '" aria-pressed="' + (book.type === t ? 'true' : 'false') + '" data-action="book-type" data-value="' + t + '">' + t + '</button>';
          }).join('') + '</div>' +
          '<label class="field"><span class="field__label">Bác sĩ</span><select class="select" name="book_doctor">' +
          '<option' + (book.doctor === 'Trần Văn Anh' ? ' selected' : '') + '>Trần Văn Anh</option>' +
          '<option' + (book.doctor === 'Vũ Thanh Bình' ? ' selected' : '') + '>Vũ Thanh Bình</option></select></label>' +
          '<label class="field"><span class="field__label">KTV / Phụ tá</span><select class="select" name="book_ktv"><option>Vũ Văn Hải</option></select></label>' +
          '<label class="field"><span class="field__label">Tele phụ trách</span><select class="select" name="book_tele"><option>Đỗ Thị Huệ</option></select></label>' +
          '<label class="field"><span class="field__label">Chi nhánh</span><select class="select" name="book_branch"><option>GSV Hà Đông, Hà Nội</option></select></label>' +
          '<span class="field__label">Dịch vụ</span>' +
          (pkgs.length
            ? '<div class="card-box">' + pkgs.map(function (p) {
                var on = book.serviceMode === 'package' && book.service === p.service;
                return '<div class="row" data-action="book-service-pick" data-service="' + p.service + '">' +
                  '<div class="row__main"><span class="row__title">' + p.service + '</span>' +
                  '<span class="row__sub">Đã dùng ' + p.used + '/' + p.total + ' buổi · còn ' + p.remaining + ' · hạn ' + p.valid_to + '</span></div>' +
                  '<div class="row__side"><span class="radio-dot' + (on ? ' radio-dot--on' : '') + '"></span></div></div>';
              }).join('') + '</div>'
            : '<p class="muted text-sm">Khách chưa có gói dịch vụ nào đã đăng ký.</p>') +
          '<div class="row" data-action="book-service-mode" data-mode="default">' +
          '<div class="row__main"><span class="row__title">Dịch vụ khác</span>' +
          '<span class="row__sub">Chọn từ danh mục dịch vụ mặc định của GSV</span></div>' +
          '<div class="row__side"><span class="radio-dot' + (book.serviceMode === 'default' ? ' radio-dot--on' : '') + '"></span></div></div>' +
          (book.serviceMode === 'default'
            ? '<label class="field"><span class="field__label">Dịch vụ GSV</span><select class="select" name="book_service" data-action="book-service-select">' +
              GSV_SERVICES.map(function (s) { return '<option' + (book.service === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>'
            : '') +
          '</div>';
      } else {
        var dateLabel = book.date ? book.date.split('-').reverse().join('/') : '';
        body += '<div class="card-box card-box--pad">' +
          '<label class="field"><span class="field__label">Ngày hẹn</span><input class="input" type="date" name="book_date" value="' + book.date + '"></label>' +
          '<label class="field"><span class="field__label">Giờ hẹn</span>' +
          '<input class="input" type="time" name="book_time" value="' + (book.time || '09:00') + '" data-action="book-time-input"></label>' +
          '<label class="field"><span class="field__label">Thời lượng</span><select class="select" name="book_duration">' +
          DURATIONS.map(function (d) { return '<option' + (book.duration === d ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></label>' +
          '<label class="field"><span class="field__label">Ghi chú</span><textarea class="textarea" name="book_note" placeholder="Ghi chú cho buổi hẹn">' + book.note + '</textarea></label>' +
          '<p class="muted">Ngày chọn: ' + (dateLabel || '—') + ' · Nguồn lịch hẹn: danh mục trống trên web → không hiển thị.</p>' +
          '</div>';
      }

      var target = (step === 1 && book.customer) ? D.customers.filter(function (c) { return c.id === book.customer; })[0] : null;
      var foot = '<div class="foot">' +
        (step > 1 ? '<button class="btn btn-ghost" data-action="book-back">Quay lại</button>' : '<a class="btn btn-ghost" href="#S-23">Huỷ</a>') +
        (step < 3
          ? '<button class="btn btn-primary" data-action="book-next">Tiếp tục</button>'
          : '<button class="btn btn-primary" data-action="book-submit">' + (book.editing ? 'Lưu thay đổi' : 'Đặt lịch') + '</button>') +
        '</div>';

      return shell({
        code: 'S-24', title: book.editing ? 'Sửa lịch hẹn' : 'Đặt lịch hẹn',
        sub: (target ? txt(target.full_name) + ' · ' : '') + (book.editing ? 'đang sửa lịch · ' : '') + 'bước ' + step + '/3',
        back: book.editing ? '#S-25' : '#S-23', body: body, foot: foot
      });
    }
  };

  /* ---- S-25 Chi tiết lịch hẹn ---- */
  SCREENS['S-25'] = {
    title: 'Chi tiết lịch hẹn',
    note: 'Hotline: sửa / huỷ / gửi xác nhận (wizard `S-24`). Admin chi nhánh: **chỉ đổi giờ + thời lượng** ngay trên màn (Q-104) — không mở wizard, không huỷ, không xác nhận (QĐ #5). Kế toán: chỉ đọc. Trạng thái lịch hẹn chưa có bộ giá trị trên web (Q-04) → không hiện badge.',
    render: function () {
      var a = D.appointments[currentAppt] || D.appointments[0];
      var c = cust(a.customer);
      var writable = ROLE.can.book;

      var body = '<div class="card-box card-box--pad">' +
        '<div class="flex items-center gap-3">' +
        '<div class="avatar avatar-placeholder"><div class="bg-base-300 w-14 rounded-full"><span class="text-lg font-semibold">' + initials(c.full_name) + '</span></div></div>' +
        '<div class="row__main"><span class="row__title">' + c.full_name + '</span><span class="row__sub">' + c.ma_kh + ' · ' + c.phone + '</span></div>' +
        '</div>' +
        '<div class="divide-line"></div>' +
        '<dl class="dl">' +
        '<div class="kv"><dt>Ngày hẹn</dt><dd>' + fullDate(a.date) + '</dd></div>' +
        '<div class="kv"><dt>Giờ hẹn</dt><dd>' + a.time + '</dd></div>' +
        '<div class="kv"><dt>Thời lượng</dt><dd>' + a.duration + '</dd></div>' +
        '<div class="kv"><dt>Loại</dt><dd>' + a.type + '</dd></div>' +
        '<div class="kv"><dt>Dịch vụ</dt><dd>' + a.service + '</dd></div>' +
        '<div class="kv"><dt>Bác sĩ</dt><dd>' + a.doctor + '</dd></div>' +
        '<div class="kv"><dt>KTV / Phụ tá</dt><dd>' + a.ktv + '</dd></div>' +
        '<div class="kv"><dt>Tele phụ trách</dt><dd>' + a.tele + '</dd></div>' +
        '<div class="kv"><dt>Chi nhánh</dt><dd>' + c.branch + '</dd></div>' +
        '<div class="kv"><dt>Nguồn lịch hẹn</dt><dd>Chưa có danh mục</dd></div>' +
        '</dl>' +
        '<div class="divide-line"></div>' +
        '<span class="field__label">Ghi chú</span><span class="text-sm">' + a.note + '</span>' +
        '</div>' +
        '<div class="alert alert-soft"><span class="text-sm">Bộ trạng thái lịch hẹn chưa xác định trên web (Q-04) → màn này không hiện badge trạng thái và không đổi trạng thái.</span></div>';

      var actions = '';
      var foot = '';
      if (writable) {
        actions = '<button class="btn btn-ghost btn-circle" data-action="toast" data-msg="Gọi ' + c.phone + '" aria-label="Gọi khách">' + ic('phone') + '</button>' +
          '<button class="btn btn-ghost btn-circle" data-action="toast" data-msg="Mở tin nhắn nhắc hẹn" aria-label="Nhắn khách">' + ic('chat') + '</button>';
        foot = '<div class="foot"><button class="btn btn-ghost" data-action="appt-edit">Sửa lịch</button>' +
          '<button class="btn btn-ghost" data-action="toast" data-msg="Chờ chốt bộ trạng thái lịch hẹn (Q-04) trước khi huỷ">Huỷ lịch</button>' +
          '<button class="btn btn-primary" data-action="toast" data-msg="Đã gửi xác nhận lịch hẹn cho khách">Gửi xác nhận</button></div>';
      } else if (ROLE_ID === 'admin') {
        /* Q-104: Admin chỉ đổi giờ + thời lượng — không mở wizard S-24 (không có quyền đặt lịch). */
        body += '<div class="card-box card-box--pad">' +
          '<div class="flex items-center justify-between gap-2"><span class="text-base font-semibold">Admin chi nhánh: đổi giờ</span>' + badge('Giới hạn quyền', 'wait') + '</div>' +
          '<span class="text-sm">Chỉ được đổi <b>giờ hẹn</b> và <b>thời lượng</b> (Q-104). Tạo lịch, huỷ lịch, gửi xác nhận vẫn là việc của Lễ tân ở quầy hoặc trên Desktop.</span>' +
          (adminShift
            ? '<label class="field"><span class="field__label">Giờ hẹn</span><select class="select" name="admin_time">' +
              TIME_SLOTS.map(function (t) { return '<option' + (adminShift.time === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label>' +
              '<label class="field"><span class="field__label">Thời lượng</span><select class="select" name="admin_duration">' +
              DURATIONS.map(function (d) { return '<option' + (adminShift.duration === d ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></label>' +
              '<div class="flex gap-2"><button class="btn btn-ghost flex-1" data-action="admin-shift-cancel">Huỷ</button>' +
              '<button class="btn btn-primary flex-1" data-action="admin-shift-save">Lưu giờ</button></div>'
            : '') +
          '</div>';
        if (!adminShift) {
          foot = '<div class="foot"><button class="btn btn-primary" data-action="admin-shift">Sửa giờ hẹn</button></div>';
        }
      } else {
        body += '<p class="muted">Vai trò này chỉ đọc lịch hẹn — không sửa, không huỷ, không gửi xác nhận.</p>';
      }

      return shell({
        code: 'S-25', title: 'Chi tiết lịch hẹn',
        sub: fullDate(a.date) + ' · ' + a.time,
        back: '#S-23', actions: actions, body: body, foot: foot
      });
    }
  };

  /* ---- S-30 Danh sách khám (Bác sĩ) ---- */
  var EXAM_FILTERS = ['Chưa thực hiện', 'Đã thực hiện', 'Hủy bỏ'];

  SCREENS['S-30'] = {
    title: 'DS chờ khám',
    note: '1 màn + <b>3 filter</b> theo <code>Trạng thái khám</code> (state, không phải màn). Chỉ ca của bác sĩ đăng nhập. Chạm 1 ca → <b>S-31</b>.',
    render: function () {
      var list = D.exams.filter(function (e) { return e.status === currentFilter; });
      var tabs = EXAM_FILTERS.map(function (f) {
        var n = D.exams.filter(function (e) { return e.status === f; }).length;
        var on = f === currentFilter;
        return '<button class="chip' + (on ? ' chip--on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-action="filter" data-filter="' + f + '">' + f + '<span class="chip__count"> (' + n + ')</span></button>';
      }).join('');

      var body = '<div class="chipbar chipbar--inset" role="group" aria-label="Lọc theo trạng thái khám">' + tabs + '</div>';

      body += list.length ? rows(list.map(function (e) {
        var c = cust(e.customer);
        return row({
          avatar: initials(c.full_name),
          title: c.full_name,
          sub: e.muc_kham,
          meta: 'STT ' + e.stt + ' · Đã TT ' + money(e.paid),
          sideTime: e.time,
          side: statusBadge(e.status),
          href: '#S-31',
          attrs: ' data-exam="' + e.ma_kham + '"'
        });
      })) : empty({ center: true, title: 'Không có ca nào ở trạng thái này', desc: 'Chọn trạng thái khác, hoặc chờ khách tiếp theo đến.' });

      return shell({
        code: 'S-30',
        title: 'Danh sách khám', sub: D.today.label + ' · ' + list.length + ' ca',
        actions: '<a class="btn btn-ghost btn-circle" href="#S-33" aria-label="Bệnh án">' + ic('doc') + '</a>',
        body: body, pad: false
      });
    }
  };

  /* ---- S-31 Ca khám ---- */
  SCREENS['S-31'] = {
    title: 'Ca khám',
    note: 'Màn chi tiết ca khám: <b>không tab con, không bottom dock</b>. Chưa nhận ca → chỉ <b>Bắt đầu khám</b>; Kê đơn / Huỷ lịch / Đổi lịch nằm trong menu <b>Thêm</b> (⋯). Trong ca → 2 action sticky ở đáy: <b>Chỉ định</b> (mở dialog 4 việc sau khám) và <b>Kết thúc khám</b>.',
    render: function () {
      var e = D.exams[currentExam] || D.exams[0];
      var c = cust(e.customer);
      var started = !!examStarted[e.ma_kham];
      var done = e.status === 'Đã thực hiện';
      var rxInCa = examRx[e.ma_kham];

      function act(title, sub, opt) {
        opt = opt || {};
        return '<a class="row" href="' + (opt.href || '#S-31') + '"' + (opt.action ? ' data-action="' + opt.action + '"' : '') + '>' +
          '<div class="row__main"><span class="row__title">' + title + '</span><span class="row__sub">' + sub + '</span></div>' +
          '<div class="row__side">' + (opt.unknown ? badge('Chờ BA', 'wait') : ic('chev', 'row__chev')) + '</div></a>';
      }

      /* Ca đã kết thúc: không còn action — chỉ hiện kết luận & những gì bác sĩ đã chỉ định */
      var doneActs = examActs[e.ma_kham] || {};
      var rxDone = examRx[e.ma_kham];
      function ro(title, sub, state, kind) {
        return '<div class="row"><div class="row__main"><span class="row__title">' + title + '</span>' +
          '<span class="row__sub">' + sub + '</span></div>' +
          '<div class="row__side">' + badge(state, kind) + '</div></div>';
      }
      var afterExam = done ?
        secHead('Kết luận & chỉ định') +
        '<div class="card-box">' + rows([
          ro('Cho về — kết thúc ca', 'Trạng thái khám: Đã thực hiện · ' + e.time, 'Đã thực hiện', 'ok'),
          ro('Kê đơn', rxDone ? ('Đã kê ' + rxDone.items.length + ' thuốc · ' + money(rxDone.total)) : (doneActs.don ? 'Đã kê đơn gắn ca khám ' + e.ma_kham : 'Không chỉ định trong ca này'), doneActs.don ? 'Đã kê' : 'Không', doneActs.don ? 'ok' : 'none'),
          ro('Kê dịch vụ', doneActs.dichvu ? 'Đã ghi nhận — chờ BA chốt danh mục' : 'Không chỉ định', doneActs.dichvu ? 'Chờ BA' : 'Không', doneActs.dichvu ? 'wait' : 'none'),
          ro('Hẹn tái khám', doneActs.taikham ? 'Đã ghi nhận — chờ BA chốt quy trình' : 'Không hẹn', doneActs.taikham ? 'Chờ BA' : 'Không', doneActs.taikham ? 'wait' : 'none')
        ]) + '</div>' +
        '<div class="alert alert-soft"><span class="text-sm"><b>Kết luận:</b> ' + (e.chan_doan || '—') + ' · ' + (e.ket_luan || '—') + '</span></div>'
        : '';

      /* Trong ca: hiện đơn thuốc đã kê để bác sĩ thấy ngay, không đợi kết thúc */
      var rxInExam = (started && !done) ? (
        secHead('Đơn thuốc trong ca', rxInCa ? '#S-32' : null, 'Sửa đơn') +
        (rxInCa
          ? '<div class="card-box">' + rxInCa.items.map(function (l) {
              return '<div class="row"><div class="row__main"><span class="row__title">' + l.drug + '</span>' +
                '<span class="row__sub">' + l.qty + ' ' + l.unit + ' · ' + l.usage + '</span></div>' +
                '<div class="row__side"><span class="row__time">' + money((l.price || 0) * (l.qty || 0)) + '</span></div></div>';
            }).join('') +
            '<div class="row row--static"><div class="row__main"><span class="row__title">Tổng đơn</span></div>' +
            '<div class="row__side"><b>' + money(rxInCa.total) + '</b></div></div></div>'
          : '<div class="card-box card-box--pad"><span class="text-sm">Chưa kê đơn trong ca này.</span>' +
            '<a class="btn btn-ghost btn-sm" href="#S-32">Kê đơn</a></div>')
      ) : '';

      var body =
        '<div class="card-box card-box--pad">' +
        '<div class="flex items-center justify-between gap-2">' +
        '<div><div class="text-base font-semibold">' + c.full_name + '</div>' +
        '<div class="muted">' + c.gender + ' · ' + c.age + ' tuổi · ' + c.phone + '</div></div>' +
        statusBadge(e.status) + '</div>' +
        '<div class="divide-line"></div>' +
        '<dl class="dl">' +
        '<div class="kv"><dt>Mã khám bệnh</dt><dd>' + e.ma_kham + '</dd></div>' +
        '<div class="kv"><dt>Mục khám</dt><dd>' + e.muc_kham + '</dd></div>' +
        '<div class="kv"><dt>Trạng thái khám</dt><dd>' + e.status + '</dd></div>' +
        '<div class="kv"><dt>Ngày khám</dt><dd>27/11/2026 · ' + e.time + '</dd></div>' +
        '<div class="kv"><dt>Tổng tiền</dt><dd>' + money(e.total) + '</dd></div>' +
        '<div class="kv"><dt>Đã TT</dt><dd>' + money(e.paid) + '</dd></div>' +
        '<div class="kv"><dt>Mẫu khám</dt><dd>Chưa có danh mục</dd></div>' +
        '</dl>' +
        '<a class="btn btn-ghost btn-sm" href="#S-21a" data-customer="' + c.id + '">Mở hồ sơ khách hàng</a>' +
        '</div>' +

        (c.allergy || c.background ?
          '<div class="alert alert-warning alert-soft"><span class="text-sm">' +
          (c.allergy ? '<b>Dị ứng:</b> ' + c.allergy + '. ' : '') +
          (c.background ? '<b>Bệnh nền:</b> ' + c.background + '.' : '') +
          '</span></div>' : '') +

        '<div class="card-box card-box--pad">' +
        '<div class="muted">Ghi chú trước khám</div>' +
        '<div class="text-sm">' + (e.note || 'Không có ghi chú trước khám.') + '</div>' +
        '</div>' +

        ((started || done) ?
          secHead('Kết luận khám') +
          '<div class="card-box card-box--pad">' +
          '<label class="field"><span class="field__label">Chẩn đoán</span>' +
          '<textarea class="textarea" placeholder="Gõ phím @ để mở cửa sổ mẫu câu">' + (e.chan_doan || '') + '</textarea></label>' +
          '<label class="field"><span class="field__label">Kết luận</span>' +
          '<textarea class="textarea" placeholder="Hướng xử trí, hẹn tái khám">' + (e.ket_luan || '') + '</textarea></label>' +
          '<div class="flex gap-2"><button class="btn btn-ghost btn-sm" data-action="toast" data-msg="Đã chèn mẫu câu: Tái khám sau 2 tuần">Mẫu câu</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="toast" data-msg="Đã lưu nháp lúc 10:12">Lưu nháp</button></div>' +
          '</div>' : '') +

        rxInExam +

        afterExam +

        '<div class="alert alert-soft"><span class="text-sm">Chờ dữ liệu: 5 nhóm nội dung khám, ICD-10, chỉ định cận lâm sàng và ảnh chưa có trường trong từ điển (Q-51) — không dựng field khi chưa chốt.</span></div>';

      var moreBtn = '<button class="btn btn-ghost btn-circle" data-action="exam-more" aria-label="Thêm thao tác">' + ic('dots') + '</button>';
      var foot;
      if (done) {
        /* Đã kết thúc: không còn thao tác nghiệp vụ, chỉ về danh sách */
        foot = '<div class="foot"><a class="btn btn-primary" href="#S-30">Về danh sách chờ</a></div>';
      } else if (!started) {
        /* Chưa nhận ca: chỉ có 1 action chính; kê đơn / huỷ / đổi lịch nằm trong menu Thêm */
        foot = '<div class="foot"><button class="btn btn-primary" data-action="start-exam">Bắt đầu khám</button></div>';
      } else {
        /* Trong ca khám: đúng 2 action sticky ở đáy */
        foot = '<div class="foot"><button class="btn btn-ghost" data-action="exam-indicate">Chỉ định</button>' +
          '<button class="btn btn-primary" data-action="finish-exam">Kết thúc khám</button></div>';
      }

      return shell({
        code: 'S-31', title: 'Ca khám', sub: e.status + ' · STT ' + e.stt,
        back: '#S-30', body: body, foot: foot,
        actions: done ? '' : moreBtn,
        subnav: '',
        hideDock: true
      });
    }
  };

  /* ---- S-32 Kê đơn ---- */
  SCREENS['S-32'] = {
    title: 'Kê đơn',
    note: 'Entry từ S-31 (trong ca) hoặc tab Đơn thuốc S-21e. Chọn thuốc bằng sheet có search; số lượng bằng stepper; tổng tiền hiện ở footer. Lưu đơn trong ca → gắn vào ca khám và quay lại S-31.',
    render: function () {
      var e = D.exams[currentExam] || D.exams[0], c = cust(e.customer);
      var total = lines.reduce(function (s, l) { return s + (l.price || 0) * (l.qty || 0); }, 0);

      var body =
        '<div class="card-box card-box--pad">' +
        '<div class="text-base font-semibold">' + c.full_name + '</div>' +
        '<div class="muted">' + e.ma_kham + ' · ' + e.muc_kham + '</div>' +
        '</div>' +
        '<label class="field"><span class="field__label">Chẩn đoán</span><textarea class="textarea" placeholder="Gõ phím @ để mở cửa sổ mẫu câu">' + (e.chan_doan || '') + '</textarea></label>' +
        secHead('Thuốc trong đơn', null) +
        '<div class="stack">' + lines.map(function (l, i) {
          var lineTotal = (l.price || 0) * (l.qty || 0);
          return '<div class="card-box card-box--pad">' +
            '<div class="flex items-start justify-between gap-2">' +
            '<div class="row__main"><span class="row__title">' + l.drug + '</span><span class="row__sub">' + l.dosage + ' · ' + l.usage + '</span></div>' +
            '<button class="btn btn-ghost btn-sm" data-action="del-line" data-idx="' + i + '">Xoá</button></div>' +
            '<div class="flex items-end gap-2">' +
            '<div><span class="field__label">Số lượng (' + l.unit + ')</span>' +
            '<div class="qty"><button type="button" data-action="qty-dec" data-idx="' + i + '" aria-label="Giảm số lượng">−</button>' +
            '<input readonly value="' + l.qty + '" aria-label="Số lượng">' +
            '<button type="button" data-action="qty-inc" data-idx="' + i + '" aria-label="Tăng số lượng">+</button></div></div>' +
            '<label class="field grow"><span class="field__label">Cách dùng</span><input class="input" value="' + l.usage + '"></label>' +
            '</div>' +
            '<div class="line-total">Đơn giá ' + money(l.price) + ' · Thành tiền <b>' + money(lineTotal) + '</b></div>' +
            '</div>';
        }).join('') + '</div>' +
        '<button class="btn btn-ghost" data-action="add-line">+ Thêm thuốc</button>' +
        '<label class="field"><span class="field__label">Lời dặn của bác sĩ</span><textarea class="textarea" placeholder="Lời dặn chung cho cả đơn"></textarea></label>';

      return shell({
        code: 'S-32', title: 'Kê đơn', sub: c.full_name + ' · ' + lines.length + ' thuốc',
        back: '#S-31', body: body,
        foot: '<div class="foot foot--stack">' +
          '<div class="foot__total"><span>Tổng tiền (' + lines.length + ' thuốc)</span><b>' + money(total) + '</b></div>' +
          '<div class="foot__actions">' +
          '<button class="btn btn-ghost" data-action="toast" data-msg="Đã lưu nháp đơn">Lưu nháp</button>' +
          '<button class="btn btn-primary" data-action="save-rx">Lưu đơn</button>' +
          '</div></div>'
      });
    }
  };

  /* ---- S-33 Bệnh án ---- */
  SCREENS['S-33'] = {
    title: 'Bệnh án',
    note: 'Tra cứu theo <b>mã khám · họ tên · SĐT · chẩn đoán</b> (brief §6.2 FR-30) + tải PDF đã ký. Web chưa khảo sát đủ (M-S8 ~10%) → chỉ dựng phần có trường: mã khám, ngày, loại, chẩn đoán; PDF + 5 nhóm nội dung khám chờ dữ liệu (Q-51).',
    render: function () {
      var q = baSearch.trim().toLowerCase();
      var diags = ['Tất cả'];
      D.examHistory.forEach(function (h) {
        if (diags.indexOf(h.chan_doan) < 0) diags.push(h.chan_doan);
      });
      var list = D.examHistory.filter(function (h) {
        if (baDiagnosis !== 'Tất cả' && h.chan_doan !== baDiagnosis) return false;
        var c = cust(h.customer);
        if (!q) return true;
        return (h.ma_kham + ' ' + h.chan_doan + ' ' + (c ? c.full_name + ' ' + c.phone : '')).toLowerCase().indexOf(q) >= 0;
      });

      var body =
        '<label class="input flex items-center gap-2"><span class="opacity-60">' + ic('search') + '</span>' +
        '<input class="grow" placeholder="Mã khám, họ tên, SĐT hoặc chẩn đoán" value="' + baSearch + '" data-action="ba-search"></label>' +
        '<label class="field"><span class="field__label">Lọc theo chẩn đoán</span>' +
        '<select class="select" data-action="ba-diagnosis">' + diags.map(function (d) {
          return '<option' + (d === baDiagnosis ? ' selected' : '') + '>' + d + '</option>';
        }).join('') + '</select></label>' +
        '<div class="flex gap-2"><button class="btn btn-ghost btn-sm" data-action="toast" data-msg="Lọc 7 ngày gần nhất">7 ngày</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="toast" data-msg="Lọc 30 ngày gần nhất">30 ngày</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="toast" data-msg="Chọn khoảng ngày">Khoảng ngày</button></div>' +
        (list.length ? rows(list.map(function (h) {
          return '<div class="row row--static"><div class="row__main">' +
            '<span class="row__title">' + h.ma_kham + '</span>' +
            '<span class="row__sub">' + h.date + ' · ' + h.muc_kham + '</span>' +
            '<span class="row__meta">' + h.chan_doan + '</span></div>' +
            '<div class="row__side">' + statusBadge(h.status) +
            '<button class="btn btn-ghost btn-sm" data-action="pdf" aria-label="Tải PDF bệnh án ' + h.ma_kham + '">PDF</button></div></div>';
        })) : empty({
          center: true,
          title: 'Không tìm thấy bệnh án',
          desc: 'Không có bệnh án khớp từ khoá hoặc chẩn đoán đang lọc.',
          cta: { action: 'clear-ba', label: 'Xoá bộ lọc' }
        })) +
        '<div class="alert alert-soft"><span class="text-sm">Chưa có trường cho 5 nhóm nội dung khám, ICD-10, chỉ định và ảnh đính kèm (Q-51) — bệnh án trên mobile hiện chỉ xem tóm tắt. <b>Tải PDF</b> cần nguồn file + log lượt tải (Q-106).</span></div>';

      return shell({ code: 'S-33', title: 'Bệnh án', sub: 'Tra cứu & xem · ' + list.length + ' hồ sơ', back: '#S-30', body: body, pad: false });
    }
  };

  /* ---- S-34 Đơn đã kê ---- */
  SCREENS['S-34'] = {
    title: 'Đơn đã kê',
    note: 'Chi tiết 1 đơn → tab Đơn thuốc của <b>S-21e</b> (link chéo) — không có màn chi tiết đơn riêng. Dược sỹ dùng cùng frame ở chế độ chỉ đọc.',
    render: function () {
      var body = rows(D.prescriptions.map(function (p) {
        var c = cust(p.customer);
        return row({
          avatar: initials(c.full_name), title: c.full_name,
          sub: p.ma_don + ' · ' + p.item_count + ' thuốc',
          meta: p.chan_doan,
          href: '#S-21e',
          attrs: ' data-customer="' + p.customer + '"'
        });
      })) +
        (ROLE_ID === 'duoc-sy' ? '<p class="hint">Chỉ đọc: dùng để chuẩn bị thuốc, không sửa đơn.</p>' : '');
      return shell({ code: 'S-34', title: 'Đơn đã kê', sub: D.today.label, body: body, pad: false });
    }
  };

  /* ---- S-13 Cảnh báo tồn kho ---- */
  SCREENS['S-13'] = {
    title: 'Cảnh báo tồn kho',
    note: 'Chỉ đọc. Web chỉ có badge <code>Hết hàng</code>/<code>Sắp hết hàng</code> + tên hàng, mã, đơn vị, nhóm — <b>không có số tồn</b> (XĐ-25) nên không hiển thị.',
    render: function () {
      var het = D.inventory.filter(function (i) { return i.status === 'Hết hàng'; }).length;
      var sap = D.inventory.filter(function (i) { return i.status === 'Sắp hết hàng'; }).length;
      var list = D.inventory.filter(function (i) { return i.status === invFilter; });

      var chips = ['Hết hàng', 'Sắp hết hàng'].map(function (s) {
        var n = s === 'Hết hàng' ? het : sap;
        var on = s === invFilter;
        return '<button class="chip' + (on ? ' chip--on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-action="inv-filter" data-value="' + s + '">' + s + '<span class="chip__count"> (' + n + ')</span></button>';
      }).join('');

      var body = '<div class="kpi-grid">' +
        kpi('Hết hàng', het, 'mặt hàng') + kpi('Sắp hết hàng', sap, 'mặt hàng') +
        '</div>' +
        '<div class="chipbar chipbar--inset" role="group" aria-label="Lọc theo trạng thái tồn kho">' + chips + '</div>' +
        (list.length ? rows(list.map(function (i) {
          return row({
            title: txt(i.ten),
            sub: i.ma + ' · ' + txt(i.dvt) + ' · ' + i.nhom,
            side: statusBadge(i.status)
          });
        })) : empty({ center: true, title: 'Không có mặt hàng ở trạng thái này', desc: 'Chọn trạng thái khác để xem danh sách còn lại.' })) +
        '<p class="hint">Số lượng tồn, hạn dùng và nhà cung cấp chưa khảo sát được (XĐ-25) — màn này chỉ cảnh báo trạng thái.</p>';

      return shell({
        code: 'S-13', title: 'Cảnh báo tồn kho',
        sub: D.staff.branch + ' · ' + D.inventory.length + ' mặt hàng',
        body: body, pad: false
      });
    }
  };

  /* ---- S-15 Doanh thu tạm tính (chờ nguồn) ---- */
  SCREENS['S-15'] = {
    title: 'Doanh thu tạm tính',
    note: '<b>Không có số liệu</b>: nguồn <code>/report/fin</code> chưa khảo sát, nhãn thời điểm chưa chốt (Q-21). Màn chỉ ghi rõ chờ dữ liệu.',
    render: function () {
      return shell({
        code: 'S-15', title: 'Doanh thu tạm tính', sub: 'Chờ nguồn dữ liệu · Q-21',
        body: '<div class="alert alert-warning alert-soft"><span class="text-sm"><b>Chờ dữ liệu (Q-21):</b> màn Doanh thu tạm tính cần nguồn <code>/report/fin</code> — chưa khảo sát, chưa chốt nhãn thời điểm (hôm nay / 7 ngày / tháng). Không hiện số khi chưa có nguồn.</span></div>' +
          '<div class="card-box card-box--pad">' +
          '<div class="flex items-center justify-between gap-2"><span class="text-base font-semibold">Doanh thu tạm tính</span>' + badge('Chờ xác nhận', 'wait') + '</div>' +
          '<span class="text-sm">Cần chốt 3 điểm trước khi dựng: đơn vị thời gian, nguồn số, và quyền xem của từng vai trò.</span>' +
          '</div>' +
          '<a class="btn btn-ghost" href="#S-50">Xem Cần thu (đã có dữ liệu)</a>'
      });
    }
  };

  /* ---- S-40 Worklist CSKH (5 loại việc) ---- */
  SCREENS['S-40'] = {
    title: 'Worklist CSKH',
    note: 'Gộp 5 danh sách rời của web thành 1 worklist (M-S5). Nhóm Quá hạn / Hôm nay suy ra từ ngày xử lý. Trạng thái việc chưa có enum trên web → không badge.',
    render: function () {
      var all = careItems();
      var list = all.filter(function (w) { return careFilter === 'Tất cả' || w.loai === careFilter; });
      var overdue = list.filter(function (w) { return careGroup(w) === 'overdue'; });
      var today = list.filter(function (w) { return careGroup(w) === 'today'; });

      var chips = ['Tất cả'].concat(D.careTypes).map(function (t) {
        var n = t === 'Tất cả' ? all.length : all.filter(function (w) { return w.loai === t; }).length;
        var on = t === careFilter;
        return '<button class="chip' + (on ? ' chip--on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-action="care-filter" data-value="' + t + '">' + t + '<span class="chip__count"> (' + n + ')</span></button>';
      }).join('');

      function item(w) {
        var c = cust(w.customer);
        return '<div class="row row--static">' +
          '<a class="row__main" href="#S-41" data-care="' + w.id + '">' +
          '<span class="row__title">' + c.full_name + '</span>' +
          '<span class="row__sub">' + w.loai + (w.time ? ' · ' + w.time : '') + '</span>' +
          '<span class="row__meta">' + w.note + '</span></a>' +
          '<div class="row__side"><span class="row__time">' + w.due.slice(0, 5) + '</span>' +
          (ROLE.can.care ? '<button class="btn btn-ghost btn-sm" data-action="care-done" data-id="' + w.id + '">Xong</button>' : '') +
          '</div></div>';
      }

      var body = '<div class="list-wrap">' +
        '<div class="chips" role="group" aria-label="Lọc theo loại việc">' + chips + '</div>' +
        secHead('Quá hạn (' + overdue.length + ')') +
        (overdue.length ? '<div class="card-box">' + overdue.map(item).join('') + '</div>'
          : '<div class="card-box card-box--pad"><span class="text-sm">Không có việc quá hạn.</span></div>') +
        secHead('Hôm nay (' + today.length + ')') +
        (today.length ? '<div class="card-box">' + today.map(item).join('') + '</div>'
          : '<div class="card-box card-box--pad"><span class="text-sm">Không có việc đến hạn hôm nay.</span></div>') +
        '</div>';

      return shell({
        code: 'S-40', title: 'Worklist CSKH',
        sub: all.length + ' việc · ' + overdue.length + ' quá hạn',
        body: body, pad: false
      });
    }
  };

  /* ---- S-41 Chi tiết việc chăm sóc ---- */
  SCREENS['S-41'] = {
    title: 'Chi tiết việc chăm sóc',
    note: 'Hotline · Marketing ghi kết quả; Admin chỉ đọc. Danh mục "kết quả chăm sóc" chưa có trên web → ghi tự do, không đặt enum.',
    render: function () {
      var w = D.careWorklist.filter(function (x) { return x.id === currentCare; })[0] || D.careWorklist[0];
      var c = cust(w.customer);
      var writable = ROLE.can.care;

      var body = '<div class="card-box card-box--pad">' +
        '<div class="flex items-center gap-3">' +
        '<div class="avatar avatar-placeholder"><div class="bg-base-300 w-14 rounded-full"><span class="text-lg font-semibold">' + initials(c.full_name) + '</span></div></div>' +
        '<div class="row__main"><span class="row__title">' + c.full_name + '</span><span class="row__sub">' + c.ma_kh + ' · ' + c.phone + '</span></div>' +
        '</div>' +
        '<div class="divide-line"></div>' +
        '<dl class="dl">' +
        '<div class="kv"><dt>Loại việc</dt><dd>' + w.loai + '</dd></div>' +
        '<div class="kv"><dt>Hạn xử lý</dt><dd>' + w.due + (w.time ? ' · ' + w.time : '') + '</dd></div>' +
        '<div class="kv"><dt>Người xử lý</dt><dd>' + w.handler + '</dd></div>' +
        '<div class="kv"><dt>Nội dung công việc</dt><dd>' + w.note + '</dd></div>' +
        '</dl></div>' +
        '<a class="btn btn-ghost" href="#S-21h" data-customer="' + c.id + '">Mở hồ sơ khách (tab CSKH)</a>';

      if (writable) {
        body += '<div class="card-box card-box--pad">' +
          '<span class="field__label">Ghi kết quả chăm sóc</span>' +
          '<textarea class="textarea" name="care_result" placeholder="Ví dụ: đã gọi, khách xác nhận đến đúng giờ"></textarea>' +
          '<p class="muted">Danh mục kết quả chăm sóc chưa có trên web (0 dòng) → nhập tự do.</p>' +
          '</div>';
      } else {
        body += '<p class="muted">Vai trò này chỉ xem việc và kết quả đã ghi — không gọi, nhắn hay ghi kết quả.</p>';
      }

      var foot = writable
        ? '<div class="foot"><button class="btn btn-ghost" data-action="toast" data-msg="Gọi ' + c.phone + '">Gọi</button>' +
          '<button class="btn btn-ghost" data-action="toast" data-msg="Mở tin nhắn cho ' + c.full_name + '">Nhắn</button>' +
          '<button class="btn btn-primary" data-action="save-care" data-id="' + w.id + '">Hoàn thành việc</button></div>'
        : '';

      return shell({
        code: 'S-41', title: 'Việc chăm sóc', sub: w.loai + ' · hạn ' + w.due,
        back: '#S-40', body: body, foot: foot
      });
    }
  };

  /* ---- S-42 Khiếu nại (danh sách) ---- */
  SCREENS['S-42'] = {
    title: 'Khiếu nại',
    note: 'Filter theo <code>Trạng thái</code> (enum thật: Chưa xử lý · Đang xử lý · Đã xử lý). Loại khiếu nại hiển thị trên dòng. Chạm → S-43.',
    render: function () {
      var counts = { 'Tất cả': D.complaints.length };
      D.complaintStatuses.forEach(function (s) {
        counts[s] = D.complaints.filter(function (k) { return k.status === s; }).length;
      });
      var chips = ['Tất cả'].concat(D.complaintStatuses).map(function (s) {
        var on = s === complaintFilter;
        return '<button class="chip' + (on ? ' chip--on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-action="complaint-filter" data-value="' + s + '">' + s + '<span class="chip__count"> (' + counts[s] + ')</span></button>';
      }).join('');

      var list = D.complaints.filter(function (k) {
        return complaintFilter === 'Tất cả' || k.status === complaintFilter;
      }).sort(function (a, b) {
        return D.complaintStatuses.indexOf(a.status) - D.complaintStatuses.indexOf(b.status);
      });

      var body = '<div class="list-wrap"><div class="chips" role="group" aria-label="Lọc theo trạng thái khiếu nại">' + chips + '</div>' +
        (list.length ? rows(list.map(function (k) {
          var c = cust(k.customer);
          return row({
            title: c.full_name,
            sub: k.loai + ' · ' + k.content,
            meta: k.process_date ? 'Xử lý ' + k.process_date + ' · ' + k.handler : 'Chưa có người xử lý',
            side: statusBadge(k.status),
            href: '#S-43',
            attrs: ' data-complaint="' + k.id + '"'
          });
        })) : empty({ center: true, title: 'Không có khiếu nại ở trạng thái này', desc: 'Chọn trạng thái khác để xem các khiếu nại còn lại.' })) +
        '</div>';

      return shell({
        code: 'S-42', title: 'Khiếu nại',
        sub: D.complaints.length + ' khiếu nại · ' + openComplaints().length + ' chưa xử lý',
        body: body, pad: false
      });
    }
  };

  /* ---- S-43 Chi tiết khiếu nại ---- */
  SCREENS['S-43'] = {
    title: 'Chi tiết khiếu nại',
    note: 'Hotline · Marketing: đổi trạng thái + ghi nội dung xử lý (enum thật). Admin: chỉ đọc. Cột <code>Nội dung xử lý</code>, <code>Ngày xử lý</code>, <code>Người xử lý</code> lấy từ /complain.',
    render: function () {
      var k = D.complaints.filter(function (x) { return x.id === currentComplaint; })[0] || D.complaints[0];
      var c = cust(k.customer);
      var writable = ROLE.can.complaint;

      var body = '<div class="card-box card-box--pad">' +
        '<div class="flex items-center justify-between gap-2"><span class="text-base font-semibold">' + c.full_name + '</span>' + statusBadge(k.status) + '</div>' +
        '<span class="muted">' + c.ma_kh + ' · ' + c.phone + ' · ' + c.gender + '</span>' +
        '<div class="divide-line"></div>' +
        '<dl class="dl">' +
        '<div class="kv"><dt>Loại</dt><dd>' + k.loai + '</dd></div>' +
        '<div class="kv"><dt>Nội dung khiếu nại</dt><dd>' + k.content + '</dd></div>' +
        '<div class="kv"><dt>Ngày xử lý</dt><dd>' + (k.process_date || 'Chưa xử lý') + '</dd></div>' +
        '<div class="kv"><dt>Người xử lý</dt><dd>' + (k.handler || 'Chưa phân công') + '</dd></div>' +
        '</dl>' +
        '<div class="divide-line"></div>' +
        '<span class="field__label">Nội dung xử lý</span>' +
        '<span class="text-sm">' + (k.process_content || 'Chưa có nội dung xử lý.') + '</span>' +
        '</div>';

      if (writable) {
        body += '<div class="card-box card-box--pad">' +
          '<label class="field"><span class="field__label">Trạng thái khiếu nại</span><select class="select" name="k_status">' +
          D.complaintStatuses.map(function (s) { return '<option' + (s === k.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
          '</select></label>' +
          '<label class="field"><span class="field__label">Nội dung xử lý</span><textarea class="textarea" name="k_process" placeholder="Đã làm gì, khách phản hồi ra sao">' + k.process_content + '</textarea></label>' +
          '</div>';
      } else {
        body += '<p class="muted">Vai trò này chỉ xem nội dung xử lý — không đổi trạng thái.</p>';
      }

      var foot = writable
        ? '<div class="foot"><a class="btn btn-ghost" href="#S-42">Quay lại</a><button class="btn btn-primary" data-action="save-complaint" data-id="' + k.id + '">Lưu xử lý</button></div>'
        : '';

      return shell({
        code: 'S-43', title: 'Chi tiết khiếu nại', sub: k.loai + ' · ' + k.status,
        back: '#S-42', body: body, foot: foot
      });
    }
  };

  /* ---- S-44 Chăm sóc sau điều trị ---- */
  SCREENS['S-44'] = {
    title: 'Chăm sóc sau điều trị',
    note: 'Nguồn /care: lọc <code>Chăm sóc</code>/<code>Điều trị</code> và khoảng <code>1 ngày · 7 ngày · 1 tháng</code> (enum thật). Chạm khách → hồ sơ S-21.',
    render: function () {
      var days = { '1 ngày': 1, '7 ngày': 7, '1 tháng': 30 }[afterCareRange] || 7;
      var list = D.afterCare.filter(function (a) {
        if (afterCareType !== 'Tất cả' && a.loai !== afterCareType) return false;
        var diff = TODAY_KEY - dmyKey(a.treatment_date);
        return diff >= 0 && diff <= days;
      });

      var typeChips = ['Tất cả', 'Chăm sóc', 'Điều trị'].map(function (t) {
        var on = t === afterCareType;
        return '<button class="chip' + (on ? ' chip--on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-action="after-type" data-value="' + t + '">' + t + '</button>';
      }).join('');
      var rangeChips = ['1 ngày', '7 ngày', '1 tháng'].map(function (r) {
        var on = r === afterCareRange;
        return '<button class="chip' + (on ? ' chip--on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-action="after-range" data-value="' + r + '">' + r + '</button>';
      }).join('');

      var body = '<div class="list-wrap"><div class="chips" role="group" aria-label="Loại chăm sóc">' + typeChips + '</div>' +
        '<div class="chips" role="group" aria-label="Khoảng thời gian">' + rangeChips + '</div>' +
        (list.length ? rows(list.map(function (a) {
          var c = cust(a.customer);
          return row({
            avatar: initials(c.full_name),
            title: c.full_name,
            sub: a.loai + ' · ' + a.service + ' · ' + a.treatment_date,
            meta: a.note,
            href: '#S-21a',
            attrs: ' data-customer="' + a.customer + '"'
          });
        })) : empty({ center: true, title: 'Không có khách cần chăm sóc', desc: 'Trong ' + afterCareRange + ' gần đây không có khách thuộc loại này. Đổi khoảng thời gian để xem thêm.' })) +
        '</div>';

      return shell({
        code: 'S-44', title: 'Chăm sóc sau điều trị',
        sub: list.length + ' khách · ' + afterCareRange + ' gần nhất',
        body: body, pad: false
      });
    }
  };

  /* ---- S-45 Sinh nhật khách hàng ---- */
  SCREENS['S-45'] = {
    title: 'Sinh nhật khách hàng',
    note: 'Lọc theo ngày/tháng sinh trong khoảng 26–30/11. Web có 11 cột nhưng 0 dòng; <code>Nguồn chăm sóc</code> · <code>Người xử lý</code> · <code>Xử lý</code> chưa có giá trị → không hiển thị.',
    render: function () {
      var list = birthdays();
      var body = '<div class="list-wrap"><div class="kpi-grid">' +
        kpi('Sinh nhật hôm nay', list.filter(function (b) { return b.day === 27; }).length, 'khách') +
        kpi('Trong khoảng 26–30/11', list.length, 'khách') +
        '</div>' +
        (list.length ? rows(list.map(function (b) {
          var c = b.customer;
          return row({
            avatar: initials(c.full_name),
            title: c.full_name,
            sub: c.dob + ' · ' + c.age + ' tuổi · ' + c.gender,
            meta: c.ma_kh + ' · ' + c.phone + ' · ' + (txt(c.nguon_kh) || 'Nguồn: —'),
            side: b.day === 27 ? badge('Hôm nay', 'info') : '',
            href: '#S-21a',
            attrs: ' data-customer="' + c.id + '"'
          });
        })) : empty({ center: true, title: 'Không có sinh nhật trong khoảng này', desc: 'Không khách nào có ngày sinh từ 26/11 đến 30/11.' })) +
        '<p class="hint">Cột <b>Nguồn chăm sóc</b>, <b>Người xử lý</b>, <b>Xử lý</b> của web chưa có dữ liệu → chưa dựng.</p></div>';

      return shell({ code: 'S-45', title: 'Sinh nhật khách hàng', sub: '26/11 – 30/11/2026 · ' + list.length + ' khách', body: body, pad: false });
    }
  };

  /* ---- S-46 Khách hẹn không đến ---- */
  SCREENS['S-46'] = {
    title: 'Khách hẹn không đến',
    note: 'Nguồn /customer-care/missed-appointment (18 cột giống Nhắc hẹn). Nguồn dữ liệu "không đến" còn <b>[?] Q-49</b> → chỉ dựng cột đọc được từ danh sách mẫu.',
    render: function () {
      var list = D.noShows;
      var body = '<div class="list-wrap">' + (list.length ? rows(list.map(function (n) {
        var c = cust(n.customer);
        return row({
          avatar: initials(c.full_name),
          title: c.full_name,
          sub: fullDate(n.date) + ' · ' + n.time + ' · ' + n.type,
          meta: n.service + ' · ' + n.note,
          sideTime: n.handler,
          href: '#S-21a',
          attrs: ' data-customer="' + n.customer + '"'
        });
      })) : empty({
        center: true,
        title: 'Chưa có khách hẹn không đến',
        desc: 'Không có khách nào bỏ hẹn trong kỳ. Nguồn dữ liệu "không đến" chưa được xác nhận (Q-49).'
      })) +
        '<p class="hint">Người nhắc · Nguồn nhắc lịch · Ghi chú nhắc hẹn chưa khảo sát được (Q-49) → chỉ hiện người xử lý.</p></div>';

      return shell({ code: 'S-46', title: 'Khách hẹn không đến', sub: list.length + ' khách', body: body, pad: false });
    }
  };

  /* ---- S-50 Cần thu ---- */
  SCREENS['S-50'] = {
    title: 'Cần thu',
    note: 'Nguồn /fin-pending: mỗi dòng là 1 dòng hàng. Mobile giữ <code>Tên hàng</code> · <code>Phải thu</code> · <code>Đã thu</code> · <code>Còn lại</code>. Admin chỉ xem, không mở S-51.',
    render: function () {
      var phaiThu = dueSum('phai_thu'), daThu = dueSum('da_thu'), conLai = dueSum('con_lai');
      var list = D.dues.filter(function (d) { return d.con_lai > 0; });
      var collect = ROLE.can.collect;

      var body = '<div class="list-wrap"><div class="kpi-grid">' +
        kpi('Phải thu', shortMoney(phaiThu), 'đ') +
        kpi('Đã thu', shortMoney(daThu), 'đ') +
        kpi('Còn lại', shortMoney(conLai), 'đ') +
        kpi('Khoản chờ thu', list.length, 'khoản') +
        '</div>' +
        (list.length ? rows(list.map(function (d) {
          var c = cust(d.customer);
          return row({
            title: txt(d.ten_hang),
            sub: c.full_name + ' · ' + d.ma,
            meta: 'NV tư vấn: ' + d.nv_tu_van + ' · Phải thu ' + money(d.phai_thu) + ' · đã thu ' + money(d.da_thu),
            side: '<span class="row__time">' + money(d.con_lai) + '</span>',
            href: collect ? '#S-51' : null,
            attrs: ' data-due="' + d.id + '"'
          });
        })) : empty({ center: true, title: 'Không còn khoản nào chờ thu', desc: 'Tất cả khoản của chi nhánh đã thu đủ.' })) +
        '<p class="hint">' + (collect
          ? 'Chạm một khoản để thu tiền. Hình thức thu và field phiếu thu chưa khảo sát (Q-14) → chỉ thu phần đã biết.'
          : 'Vai trò này chỉ xem công nợ của chi nhánh — không thu tiền.') + '</p></div>';

      return shell({
        code: 'S-50', title: 'Cần thu',
        sub: D.staff.branch + ' · ' + list.length + ' khoản',
        body: body, pad: false
      });
    }
  };

  /* ---- S-51 Thu nhanh ---- */
  SCREENS['S-51'] = {
    title: 'Thu nhanh',
    note: '<b>Chỉ dựng phần đã biết</b>: phải thu / đã thu / còn lại. Form phiếu thu và danh mục <code>Hình thức thu</code> chưa khảo sát (Q-14) → không dựng field khi chưa chốt.',
    render: function () {
      var d = D.dues.filter(function (x) { return x.id === currentDue; })[0] || D.dues[0];
      var c = cust(d.customer);

      var body = '<div class="card-box card-box--pad">' +
        '<div class="flex items-center justify-between gap-2"><span class="text-base font-semibold">' + c.full_name + '</span>' +
        badge(d.ma, 'none') + '</div>' +
        '<span class="muted">' + txt(d.ten_hang) + ' · ' + txt(d.dvt) + ' · SL ' + d.sl + ' · ' + money(d.don_gia) + '</span>' +
        '<div class="divide-line"></div>' +
        '<dl class="dl">' +
        '<div class="kv"><dt>Phải thu</dt><dd>' + money(d.phai_thu) + '</dd></div>' +
        '<div class="kv"><dt>Đã thu</dt><dd>' + money(d.da_thu) + '</dd></div>' +
        '<div class="kv"><dt>Còn lại</dt><dd><b>' + money(d.con_lai) + '</b></dd></div>' +
        '<div class="kv"><dt>NV tư vấn</dt><dd>' + txt(d.nv_tu_van) + '</dd></div>' +
        '<div class="kv"><dt>NV hỗ trợ</dt><dd>' + txt(d.nv_ho_tro) + '</dd></div>' +
        '</dl></div>' +

        '<div class="card-box card-box--pad">' +
        '<label class="field"><span class="field__label">Số tiền thu lần này</span>' +
        '<input class="input" name="amount" inputmode="numeric" value="' + d.con_lai + '"></label>' +
        '<div class="field"><span class="field__label">Hình thức thu</span>' +
        '<div class="text-sm">Chưa khảo sát (Q-14)</div>' +
        '<span class="field__hint">Web có cột Hình thức thu nhưng chưa mở được form → không đặt giá trị mặc định.</span></div>' +
        '</div>' +

        '<div class="alert alert-soft"><span class="text-sm">Phiếu thu điện tử cần danh mục hình thức thu và mẫu biên nhận — chưa khảo sát (Q-14). Biên nhận ở bước sau là bản xem trước.</span></div>';

      return shell({
        code: 'S-51', title: 'Thu nhanh', sub: c.full_name + ' · ' + money(d.con_lai),
        back: '#S-50', body: body,
        foot: '<div class="foot"><a class="btn btn-ghost" href="#S-50">Huỷ</a><button class="btn btn-primary" data-action="pay-now" data-next="#S-52" data-id="' + d.id + '">Thu tiền</button></div>'
      });
    }
  };

  /* ---- S-52 Biên nhận điện tử ---- */
  SCREENS['S-52'] = {
    title: 'Biên nhận điện tử',
    note: 'Xem/chia sẻ biên nhận sau khi thu. Mẫu biên nhận và hình thức thu chưa khảo sát (Q-14) → bản xem trước, không phải chứng từ.',
    render: function () {
      if (!lastReceipt) {
        return shell({
          code: 'S-52', title: 'Biên nhận điện tử', back: '#S-50',
          body: empty({
            center: true,
            title: 'Chưa có biên nhận trong phiên này',
            desc: 'Biên nhận chỉ hiện sau khi thu tiền ở màn Thu nhanh. Chọn một khoản ở Cần thu để bắt đầu.',
            cta: { href: '#S-50', label: 'Về Cần thu' }
          })
        });
      }

      var r = lastReceipt;
      var c = cust(r.customer);
      var body = '<div class="card-box card-box--pad">' +
        '<div class="flex items-center justify-between gap-2"><span class="text-base font-semibold">Biên nhận thu tiền</span>' + badge('Xem trước', 'info') + '</div>' +
        '<span class="muted">' + r.ma + ' · ' + r.time + '</span>' +
        '<div class="divide-line"></div>' +
        '<dl class="dl">' +
        '<div class="kv"><dt>Khách hàng</dt><dd>' + c.full_name + '</dd></div>' +
        '<div class="kv"><dt>Mã khách</dt><dd>' + c.ma_kh + '</dd></div>' +
        '<div class="kv"><dt>Nội dung</dt><dd>' + txt(r.ten_hang) + '</dd></div>' +
        '<div class="kv"><dt>Số tiền thu</dt><dd><b>' + money(r.amount) + '</b></dd></div>' +
        '<div class="kv"><dt>Còn lại sau thu</dt><dd>' + money(r.remaining) + '</dd></div>' +
        '<div class="kv"><dt>Chi nhánh</dt><dd>' + r.branch + '</dd></div>' +
        '<div class="kv"><dt>Hình thức thu</dt><dd>Chưa khảo sát</dd></div>' +
        '</dl></div>' +
        '<div class="alert alert-soft"><span class="text-sm">Mẫu biên nhận + hình thức thu chưa có trên web (Q-14) → đây là bản xem trước để duyệt bố cục, không phải chứng từ điện tử.</span></div>';

      return shell({
        code: 'S-52', title: 'Biên nhận điện tử', sub: r.ma,
        back: '#S-50', body: body,
        foot: '<div class="foot"><button class="btn btn-ghost" data-action="toast" data-msg="Đã mở chia sẻ biên nhận">Chia sẻ</button>' +
          '<a class="btn btn-primary" href="#S-50">Xong</a></div>'
      });
    }
  };

  /* ---- S-60 Tài khoản ---- */
  SCREENS['S-60'] = {
    title: 'Tài khoản',
    note: 'Trường: <code>full_name</code> · <code>role_id</code> · <code>branch_id</code> · <code>username</code>. Có thêm "Đổi vai trò" để quay lại màn chọn role.',
    render: function () {
      var s = D.staff;
      return shell({
        code: 'S-60', title: 'Tài khoản',
        body:
          '<div class="card-box card-box--pad">' +
          '<div class="flex items-center gap-3">' +
          '<div class="avatar avatar-placeholder"><div class="bg-base-300 w-16 rounded-full"><span class="text-lg font-semibold">' + initials(s.full_name) + '</span></div></div>' +
          '<div class="row__main"><span class="row__title">' + txt(s.full_name) + '</span><span class="row__sub">Mã NV: ' + txt(s.code) + '</span></div>' +
          '</div><div class="pill-row">' + badge(s.role, 'info') + badge(s.branch, 'none') + '</div></div>' +
          '<div class="card-box">' +
          row({ title: 'Đổi mật khẩu', sub: 'Cập nhật mật khẩu đăng nhập', href: '#S-61' }) +
          row({ title: 'Cài đặt', sub: 'Thông báo · Bảo mật · Ngôn ngữ', href: '#S-62' }) +
          row({ title: 'Trợ giúp & phiên bản', sub: 'Hotline 1900 6789 · v1.0.0 (build 42)', href: '#S-63' }) +
          (ROLE_ID === 'admin' ? row({ title: 'Hoa hồng cá nhân', sub: 'Giai đoạn 2 · chờ dữ liệu (XĐ-32)', side: badge('Chờ dữ liệu', 'wait'), href: '#S-64' }) : '') +
          '</div>' +
          '<a class="btn btn-ghost" href="index.html">Đổi vai trò xem wireframe</a>' +
          '<button class="btn btn-ghost" data-action="logout">Đăng xuất</button>' +
          '<p class="muted text-center">Tài khoản: ' + s.username + ' · ' + s.phone + '</p>'
      });
    }
  };

  /* ---- S-61 Đổi mật khẩu ---- */
  SCREENS['S-61'] = {
    title: 'Đổi mật khẩu',
    note: 'Màn hệ thống — không gắn thực thể dữ liệu. Có validate tối thiểu để thao tác được.',
    render: function () {
      return shell({
        code: 'S-61', title: 'Đổi mật khẩu', back: '#S-60',
        body: '<label class="field"><span class="field__label">Mật khẩu hiện tại</span><input class="input" type="password" placeholder="Nhập mật khẩu hiện tại"></label>' +
          '<label class="field"><span class="field__label">Mật khẩu mới</span><input class="input" type="password" placeholder="Ít nhất 8 ký tự"><span class="field__hint">Không trùng mật khẩu cũ, nên có chữ và số.</span></label>' +
          '<label class="field"><span class="field__label">Nhập lại mật khẩu mới</span><input class="input" type="password" placeholder="Nhập lại mật khẩu mới"></label>' +
          '<div class="alert alert-soft"><span class="text-sm">Đổi mật khẩu sẽ không đăng xuất các thiết bị khác. Dùng Cài đặt → Bảo mật để thu hồi phiên.</span></div>' +
          '<button class="btn btn-primary" data-action="save-password">Lưu mật khẩu mới</button>'
      });
    }
  };

  /* ---- S-62 Cài đặt ---- */
  SCREENS['S-62'] = {
    title: 'Cài đặt',
    note: 'Toggle thông báo theo <code>role_id</code> — nhân viên chỉ thấy loại thông báo thuộc quyền (brief §9).',
    render: function () {
      return shell({
        code: 'S-62', title: 'Cài đặt', back: '#S-60',
        body: secHead('Thông báo đẩy') +
          '<div class="card-box">' + D.notificationSettings.map(function (n) {
            return '<label class="row row--static"><div class="row__main"><span class="row__title">' + n.label + '</span></div>' +
              '<input type="checkbox" class="toggle toggle-sm" ' + (n.on ? 'checked' : '') + ' aria-label="' + n.label + '"></label>';
          }).join('') + '</div>' +
          secHead('Ngôn ngữ') +
          '<div class="card-box card-box--pad"><select class="select"><option>Tiếng Việt</option><option>English</option></select></div>' +
          secHead('Bảo mật') +
          '<div class="card-box">' + row({ title: 'Cài đặt bảo mật', sub: 'Khoá phiên, Face ID, thiết bị tin cậy, thu hồi phiên', href: '#S-05' }) + '</div>'
      });
    }
  };

  /* ---- S-63 Trợ giúp / phiên bản ---- */
  SCREENS['S-63'] = {
    title: 'Trợ giúp / phiên bản',
    note: 'Màn hệ thống. Chỉ hiển thị hotline + phiên bản; không có dữ liệu nghiệp vụ.',
    render: function () {
      return shell({
        code: 'S-63', title: 'Trợ giúp & phiên bản', back: '#S-60',
        body: '<div class="card-box card-box--pad"><dl class="dl">' +
          '<div class="kv"><dt>Hotline hỗ trợ</dt><dd>1900 6789</dd></div>' +
          '<div class="kv"><dt>Email</dt><dd>hotro@gsv.vn</dd></div>' +
          '<div class="kv"><dt>Phiên bản</dt><dd>1.0.0 (build 42)</dd></div>' +
          '<div class="kv"><dt>Cập nhật</dt><dd>20/11/2026</dd></div>' +
          '</dl></div>' +
          '<button class="btn btn-ghost" data-action="toast" data-msg="Đã mở biểu mẫu gửi phản hồi">Gửi phản hồi</button>' +
          '<button class="btn btn-ghost" data-action="toast" data-msg="Đang kiểm tra bản cập nhật…">Kiểm tra cập nhật</button>'
      });
    }
  };

  /* ---- S-64 Hoa hồng cá nhân (Giai đoạn 2 · chờ dữ liệu) ---- */
  SCREENS['S-64'] = {
    title: 'Hoa hồng cá nhân',
    note: '<b>Không có thực thể dữ liệu</b>: công thức, %, kỳ chi trả chưa có (XĐ-32 · Q-97). Chỉ dựng màn "chờ chốt", không bịa trường.',
    render: function () {
      return shell({
        code: 'S-64', title: 'Hoa hồng cá nhân', sub: 'Giai đoạn 2 · chờ dữ liệu',
        back: '#S-60',
        body: '<div class="alert alert-warning alert-soft"><span class="text-sm"><b>Chờ chốt dữ liệu (XĐ-32 · Q-97):</b> chưa có công thức hoa hồng, % hưởng, kỳ chi trả và trạng thái chi trả trong tài liệu BA hay trên web. Không dựng bảng số khi chưa có nguồn.</span></div>' +
          '<div class="card-box card-box--pad">' +
          '<div class="flex items-center justify-between gap-2"><span class="text-base font-semibold">Hoa hồng của tôi</span>' + badge('Chờ dữ liệu', 'wait') + '</div>' +
          '<span class="text-sm">Cần BA chốt: đơn vị tính (theo ca / theo doanh thu), mốc %, kỳ chi trả và ai được xem. Sau đó mới dựng màn.</span>' +
          '</div>' +
          '<a class="btn btn-ghost" href="#S-60">Về Tài khoản</a>'
      });
    }
  };

  /* ================= ROUTER ================= */
  /* Board mode đọc được từ query (?board=1 — bản nhiều file) hoặc hash (#board:<role>
     — bản 1 file export, vì file:// không đổi được query mà không tải lại trang). */
  function isBoard() {
    return /[?&]board=1/.test(location.search) || /^#board:/.test(location.hash);
  }
  var boardMode = isBoard();
  var ORDER = window.roleAllScreens(ROLE_ID);

  function resolve(hash) {
    var id = (hash || '').replace('#', '');
    var roleHash = /^role:([a-z-]+)$/.exec(id);
    if (roleHash) { applyRole(roleHash[1]); return { screen: 'S-10' }; }
    var boardHash = /^board:([a-z-]+)$/.exec(id);
    if (boardHash) { applyRole(boardHash[1]); return { screen: 'S-10' }; }
    /* Auth shell: 6 màn trước phiên, không thuộc ORDER của role nào. */
    if (AUTH_IDS.indexOf(id) >= 0 && SCREENS[id]) return { screen: id, auth: true };
    if (!id) return { screen: 'S-10' };
    var m = /^(S-21)([a-h])$/.exec(id);
    if (m) { activeCustomerTab = id; return { screen: 'S-21' }; }
    if (SCREENS[id] && ORDER.indexOf(id) >= 0) return { screen: id };
    /* neo tới màn con không thuộc vai trò → về màn gốc của vai trò */
    if (id.indexOf('S-21') === 0 && ORDER.indexOf('S-21') >= 0) return { screen: 'S-21' };
    if (id.indexOf('S-3') === 0 && ORDER.indexOf('S-30') >= 0) return { screen: 'S-30' };
    return { screen: 'S-10' };
  }

  /* Màn gốc của tab = màn chính (main menu). Theo nguyên tắc UX: header của
     màn chính KHÔNG đổi — không có nút back, kể cả khi vừa đổi tab hay còn
     lịch sử phiên. */
  function isMenuRoot(code) {
    var l = locate(code);
    var tab = l && l.tab;
    if (!tab) return false;
    if (tab.root === code) return true;
    var subs = tab.subs || [];
    for (var i = 0; i < subs.length; i++) { if (subs[i].root === code) return true; }
    return false;
  }

  function paint() {
    var root = document.getElementById('app');
    boardMode = isBoard();
    /* ORDER phải tính lại TRƯỚC resolve: role có thể vừa đổi (query/hash) nên
       danh sách màn của lần init có thể của role khác → deep link rơi về S-10. */
    ORDER = window.roleAllScreens(ROLE_ID);
    var target = resolve(location.hash);
    /* resolve() có thể đổi role qua hash #role:<id> → tính lại danh sách màn. */
    ORDER = window.roleAllScreens(ROLE_ID);

    /* Auth shell: render đúng 1 màn, KHÔNG dock, KHÔNG lịch sử role.
       Vào app (S-10) thì stack bắt đầu lại từ đầu → không mọc nút back. */
    if (target.auth) {
      navStack = [];
      navBack = false;
      paintCode = null;
      root.innerHTML = SCREENS[target.screen].render();
      document.body.className = 'single-mode auth-mode';
      document.body.setAttribute('data-role', ROLE_ID);
      paintPagebar();
      window.scrollTo(0, 0);
      return;
    }

    /* Nút back = phần tử ngay trước màn đang mở trong lịch sử phiên.
       - Đổi sang màn khác → PUSH.
       - Bấm back (navBack) → POP rồi về đúng màn trước đó.
       - Đổi tab trong cùng màn (`S-21a → S-21b`) → thay tab của phần tử cuối, không push.
       - Vào tab bằng dock → listener xoá sạch lịch sử (màn gốc không có back).
       - Board mode: không dùng lịch sử. */
    var entry = { code: target.screen, tab: target.screen === 'S-21' ? activeCustomerTab : null };
    if (boardMode) {
      navStack = [];
      navBack = false;
      subnavSwitch = false;
    } else {
      var viaSubnav = subnavSwitch;
      subnavSwitch = false;
      entry.t = (locate(target.screen).tab || {}).id || null;
      var top = navStack.length ? navStack[navStack.length - 1] : null;
      if (!top) {
        navStack.push(entry);
      } else if (navBack) {
        navBack = false;
        if (navStack.length > 1) navStack.pop();
        var t2 = navStack[navStack.length - 1];
        if (!t2 || t2.code !== entry.code) navStack.push(entry);
        else if ((t2.tab || null) !== (entry.tab || null)) navStack[navStack.length - 1] = entry;
      } else if (top.code === entry.code) {
        if ((top.tab || null) !== (entry.tab || null)) navStack[navStack.length - 1] = entry;
      } else if (viaSubnav && entry.t) {
        /* Đổi tab con = đi ngang trong cùng một tab, không phải đi sâu:
           bỏ toàn bộ màn của tab này khỏi lịch sử rồi mở tab mới. Nhờ vậy
           màn gốc của tab KHÔNG mọc nút back (giống vào tab bằng dock) và
           bấm qua lại 2 tab không làm lịch sử dài thêm (hết ping-pong). */
        navStack = navStack.filter(function (e) { return e.t !== entry.t; });
        navStack.push(entry);
      } else {
        navStack.push(entry);
      }
      if (navStack.length > 30) navStack.shift();
    }
    paintCode = boardMode ? null : entry.code;
    /* Lưu vị trí cuộn tab của màn đang xem trước khi render lại */
    var prevScr = document.querySelector('.screen:not([hidden])');
    if (prevScr) {
      var prevNav = prevScr.querySelector('.subnav');
      if (prevNav && prevNav.scrollLeft > 0) saveTabScroll(prevScr.id, prevNav.scrollLeft);
    }
    var prev = navStack.length > 1 ? navStack[navStack.length - 2] : null;
    backTarget = (prev && ORDER.indexOf(prev.code) >= 0) ? '#' + (prev.tab || prev.code) : null;

    root.innerHTML = ORDER.map(function (id) {
      var s = SCREENS[id];
      if (!s) return '';
      var html = s.render();
      if (boardMode) return html;
      return html.replace('<div class="screen" id="' + id + '"', '<div class="screen" id="' + id + '"' + (id === target.screen ? '' : ' hidden') + '');
    }).join('');
    document.body.className = boardMode ? 'board-mode' : 'single-mode';
    document.body.setAttribute('data-role', ROLE_ID);
    paintPagebar();
    if (boardMode) wrapBoard();
    else { revealActiveTab(); enhanceTabs(); }
  }

  function paintPagebar() {
    var bar = document.getElementById('pagebar');
    if (!bar) return;
    /* Bản nhiều trang: không có board (mỗi màn 1 URL) → ẩn nút Xem board;
       "Đổi vai trò" trỏ về ../index.html vì trang nằm trong thư mục con. */
    var paged = !!window.__WF_PAGE;
    bar.innerHTML = '<span class="pagebar__role">' + ROLE.label + '</span>' +
      '<span class="pagebar__meta">' + ROLE.count.tabs + ' tab · ' + ROLE.count.screens + ' màn</span>' +
      '<a href="' + (paged ? '../index.html' : 'index.html') + '">Đổi vai trò</a>' +
      (paged ? ''
        : boardMode
          ? '<a href="app.html?role=' + ROLE_ID + location.hash + '">Xem 1 màn</a>'
          : '<a href="app.html?role=' + ROLE_ID + '&board=1">Xem board</a>');
  }

  /* Giữ vị trí cuộn tab theo màn — đổi tab không reset dải tab */
  var tabScrollPos = {};
  function saveTabScroll(id, v) {
    tabScrollPos[id] = v;
    try { sessionStorage.setItem('gsv-tabscroll-' + id, String(v)); } catch (e) { }
  }
  function readTabScroll(id) {
    if (tabScrollPos[id] != null) return tabScrollPos[id];
    try { return parseInt(sessionStorage.getItem('gsv-tabscroll-' + id) || '0', 10) || 0; } catch (e) { return 0; }
  }
  function activeScreenEl() { return document.querySelector('.screen:not([hidden])'); }

  function revealActiveTab() {
    var scr = activeScreenEl();
    var wrap = scr && scr.querySelector('.subnav');
    if (!scr || !wrap) return;
    var saved = readTabScroll(scr.id);
    if (saved != null) wrap.scrollLeft = saved;
    var on = wrap.querySelector('.tab-active');
    if (!on) return;
    /* Chỉ nudge khi tab active nằm hoàn toàn ngoài vùng nhìn; không căn giữa */
    var l = on.offsetLeft, r = l + on.offsetWidth;
    if (l < wrap.scrollLeft) wrap.scrollLeft = Math.max(0, l - 8);
    else if (r > wrap.scrollLeft + wrap.clientWidth) wrap.scrollLeft = r - wrap.clientWidth + 8;
      }

  /* Mũi tên cuộn + kéo chuột để cuộn tab trên PC */
  function enhanceTabs() {
    var scr = activeScreenEl();
    if (!scr) return;
    scr.querySelectorAll('.subnav').forEach(function (wrap) {
      var list = wrap.querySelector('.tabs');
      if (!list) return;
      wrap.classList.add('subnav--scrollable');
      var btn = wrap.querySelector('.subnav__next');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'subnav__next';
        btn.setAttribute('aria-label', 'Cuộn tab');
        btn.innerHTML = ic('chev');
        wrap.appendChild(btn);
        btn.addEventListener('click', function () {
          var atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
          list.scrollTo({ left: atEnd ? 0 : Math.min(list.scrollLeft + 140, list.scrollWidth), behavior: 'smooth' });
        });
      }
      function syncArrow() {
        var atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
        btn.classList.toggle('subnav__next--back', atEnd);
        btn.style.display = list.scrollWidth > list.clientWidth + 2 ? 'flex' : 'none';
        wrap.classList.toggle('subnav--scrollable', btn.style.display !== 'none');
      }
      list.addEventListener('scroll', syncArrow, { passive: true });
      list.addEventListener('scroll', function () {
        if (list.scrollLeft > 0) saveTabScroll(scr.id, list.scrollLeft);
      }, { passive: true });
      syncArrow();

      if (!wrap.dataset.dragBound) {
        wrap.dataset.dragBound = '1';
        var down = false, startX = 0, startL = 0, moved = 0;
        list.addEventListener('pointerdown', function (e) {
          down = true; startX = e.clientX; startL = list.scrollLeft; moved = 0;
        });
        list.addEventListener('pointermove', function (e) {
          if (!down) return;
          var dx = e.clientX - startX;
          if (Math.abs(dx) > 4) { moved = 1; list.scrollLeft = startL - dx; e.preventDefault(); }
        });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (evName) {
          list.addEventListener(evName, function () { down = false; });
        });
        list.addEventListener('click', function (e) {
          if (moved) { e.preventDefault(); e.stopPropagation(); moved = 0; }
        }, true);
        /* Không lưu ở đây: scroll event sau khi render (về 0) sẽ ghi đè vị trí đã lưu.
           Vị trí được lưu tại thời điểm bấm tab và trước khi paint. */
      }
    });

    /* Trả lại vị trí cuộn sau khi layout xong (lần đầu scrollWidth có thể = 0) */
    var restoreId = scr.id;
    var tries = 0;
    var iv = setInterval(function () {
      var w = document.querySelector('#' + restoreId + ' .subnav');
      var s = readTabScroll(restoreId);
      if (w && s) {
        w.scrollLeft = s;
        if (Math.abs(w.scrollLeft - s) < 2 || ++tries > 12) clearInterval(iv);
      } else if (++tries > 12) {
        clearInterval(iv);
      }
    }, 80);
  }

  function boardGroups() {
    var groups = [];
    ROLE.tabs.forEach(function (t, i) {
      var ids = [];
      function add(code) { if (code && ids.indexOf(code) < 0) ids.push(code); }
      add(t.root);
      (t.subs || []).forEach(function (s) { (s.screens || [s.root]).forEach(add); });
      groups.push({ label: 'Tab ' + (i + 1) + ' · ' + t.label, ids: ids });
    });
    var outside = Object.keys(ROLE.outside || {});
    if (outside.length) groups.push({ label: 'Ngoài tab · vào từ Trang chủ', ids: outside });
    var cross = Object.keys(ROLE.cross || {});
    if (cross.length) groups.push({ label: 'Link chéo · frame dùng chung', ids: cross });
    return groups;
  }

  function wrapBoard() {
    var root = document.getElementById('app');
    var groups = boardGroups();
    var frag = document.createDocumentFragment();
    groups.forEach(function (g) {
      var h = document.createElement('div');
      h.className = 'group';
      h.textContent = g.label;
      frag.appendChild(h);
      g.ids.forEach(function (id) {
        var el = root.querySelector('.screen[id="' + id + '"]');
        if (!el || !SCREENS[id]) return;
        var cell = document.createElement('div');
        cell.className = 'cell';
        var cap = document.createElement('div');
        cap.className = 'cap';
        cap.innerHTML = '<b>' + id + '</b><span>' + SCREENS[id].title + '</span>';
        var note = document.createElement('p');
        note.className = 'note';
        note.innerHTML = SCREENS[id].note || '';
        el.parentNode.removeChild(el);
        cell.appendChild(cap);
        cell.appendChild(el);
        cell.appendChild(note);
        frag.appendChild(cell);
      });
    });
    var board = document.createElement('div');
    board.className = 'board';
    board.appendChild(frag);
    root.innerHTML = '';
    root.appendChild(board);
  }

  /* ---------------- actions ---------------- */
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast toast-middle';
    t.innerHTML = '<div class="alert alert-neutral"><span class="text-sm">' + msg + '</span></div>';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }

  function screenEl(id) { return document.getElementById(id); }
  function field(id, name) {
    var s = screenEl(id);
    return s ? s.querySelector('[name="' + name + '"]') : null;
  }

  /* Dải tab/chip cuộn ngang: lăn chuột dọc → cuộn ngang (desktop không có scrollbar) */
  document.addEventListener('wheel', function (ev) {
    var box = ev.target.closest ? ev.target.closest('.chipbar, .tabs--scroll') : null;
    if (!box || box.scrollWidth <= box.clientWidth) return;
    if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    box.scrollLeft += ev.deltaY;
    ev.preventDefault();
  }, { passive: false });

  /* Dock = đổi tab, không phải "màn trước" → xoá lịch sử màn (màn gốc không có back).
     Nút back trên app bar = lùi 1 bước trong lịch sử (pop, không push lại).
     Dùng capture để chạy trước khi hashchange kịp paint. */
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest) return;
    var a = ev.target.closest('.dock a');
    if (a) {
      navStack = [];
      navBack = false;
      subnavSwitch = false;
      /* Bấm đúng tab đang mở → hash không đổi nên không có hashchange:
         phải paint lại để nút back vừa bị xoá biến mất khỏi app bar. */
      if (a.getAttribute('href') === location.hash) setTimeout(paint, 0);
      return;
    }
    if (ev.target.closest('.appbar a[aria-label="Quay lại"]')) { navBack = true; return; }
    /* Tab con (Danh sách ↔ Lịch hẹn…) = di chuyển ngang, không đẩy lịch sử.
       Tab trong màn (S-21a…h) cũng khớp selector này nhưng trùng mã màn nên
       paint() xử lý theo nhánh đổi tab của cùng màn, không đụng tới. */
    var sub = ev.target.closest('.subnav .tab');
    if (sub && /^#S-21[a-h]$/.test(sub.getAttribute('href'))) {
      ev.preventDefault();
      ev.stopPropagation();
      var scTab = document.querySelector('.screen:not([hidden])');
      var navTab = scTab && scTab.querySelector('.subnav');
      if (scTab && navTab && navTab.scrollLeft > 0) saveTabScroll(scTab.id, navTab.scrollLeft);
      activeCustomerTab = sub.getAttribute('href').slice(1);
      try { history.replaceState(null, '', sub.getAttribute('href')); } catch (e) { }
      paint();
      return;
    }
    if (sub && sub.getAttribute('href') !== location.hash) {
      subnavSwitch = true;
      /* Lưu vị trí cuộn trước khi đổi tab để không bị reset */
    }
  }, true);

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-action]');
    if (!el) return;
    var a = el.getAttribute('data-action');

    if (a === 'toast') { ev.preventDefault(); toast(el.getAttribute('data-msg')); return; }

    /* ---------- auth shell (S-00…S-05) ---------- */
    if (a === 'auth-login') {
      ev.preventDefault();
      /* Tài khoản >1 chi nhánh → bắt buộc chọn chi nhánh (S-02). */
      location.hash = (ROLE_ID === 'admin') ? '#S-02' : '#S-10';
      return;
    }
    if (a === 'auth-biometric') {
      ev.preventDefault();
      toast('Đăng nhập bằng Face ID thành công');
      location.hash = '#S-10';
      return;
    }
    if (a === 'auth-branch-pick') {
      ev.preventDefault();
      authBranch = el.getAttribute('data-value');
      authBranchErr = false;
      paint();
      return;
    }
    if (a === 'auth-branch-ok') {
      ev.preventDefault();
      if (!authBranch) {
        authBranchErr = true;
        paint();
        toast('Vui lòng chọn chi nhánh');
        return;
      }
      toast('Đang dùng ' + authBranch);
      location.hash = '#S-10';
      return;
    }
    if (a === 'auth-logout') {
      ev.preventDefault();
      authBranch = '';
      authBranchErr = false;
      toast('Đã đăng xuất');
      location.hash = '#S-01';
      return;
    }
    if (a === 'auth-forgot') {
      ev.preventDefault();
      toast('Đã ghi nhận yêu cầu — kênh gửi chờ chốt (Q-01)');
      location.hash = '#S-01';
      return;
    }
    if (a === 'auth-unlock') {
      ev.preventDefault();
      toast('Đã mở khoá bằng Face ID');
      location.hash = '#S-10';
      return;
    }
    if (a === 'auth-toggle-bio') {
      authBiometric = !!el.checked;
      paint();
      return;
    }
    if (a === 'auth-revoke') {
      ev.preventDefault();
      toast('Đã thu hồi các phiên trên thiết bị khác');
      return;
    }

    if (a === 'date') {
      ev.preventDefault();
      currentDate = el.getAttribute('data-date');
      paint();
      return;
    }
    if (a === 'date-today') { ev.preventDefault(); currentDate = '27/11'; paint(); return; }

    if (a === 'filter') {
      ev.preventDefault();
      currentFilter = el.getAttribute('data-filter');
      paint();
      return;
    }
    if (a === 'inv-filter') { ev.preventDefault(); invFilter = el.getAttribute('data-value'); paint(); return; }
    if (a === 'complaint-filter') { ev.preventDefault(); complaintFilter = el.getAttribute('data-value'); paint(); return; }
    if (a === 'care-filter') { ev.preventDefault(); careFilter = el.getAttribute('data-value'); paint(); return; }
    if (a === 'after-type') { ev.preventDefault(); afterCareType = el.getAttribute('data-value'); paint(); return; }
    if (a === 'after-range') { ev.preventDefault(); afterCareRange = el.getAttribute('data-value'); paint(); return; }

    if (a === 'exam-more' || a === 'exam-indicate') {
      ev.preventDefault();
      var exSheet = D.exams[currentExam] || D.exams[0];
      var isMore = a === 'exam-more';
      var sheetRows =
        (isMore ? '' : '<a class="row" href="#S-31" data-action="exam-checkout"><div class="row__main"><span class="row__title">Cho về — kết thúc ca</span><span class="row__sub">Trạng thái khám → Đã thực hiện, ở lại xem kết luận</span></div><div class="row__side">' + ic('chev', 'row__chev') + '</div></a>') +
        '<a class="row" href="#S-32" data-action="exam-mark-don"><div class="row__main"><span class="row__title">Kê đơn</span><span class="row__sub">Mở S-32 — đơn gắn ca khám ' + exSheet.ma_kham + '</span></div><div class="row__side">' + ic('chev', 'row__chev') + '</div></a>' +
        (isMore
          ? '<a class="row" href="#S-31" data-action="exam-cancel"><div class="row__main"><span class="row__title">Huỷ lịch</span><span class="row__sub">Huỷ ca khám của khách</span></div><div class="row__side">' + ic('chev', 'row__chev') + '</div></a>' +
            '<a class="row" href="#S-31" data-action="exam-move"><div class="row__main"><span class="row__title">Đổi lịch</span><span class="row__sub">Dời ca khám sang khung giờ khác</span></div><div class="row__side">' + ic('chev', 'row__chev') + '</div></a>'
          : '<a class="row" href="#S-31" data-action="exam-mark-dichvu"><div class="row__main"><span class="row__title">Kê dịch vụ</span><span class="row__sub">Chỉ định dịch vụ / cận lâm sàng</span></div><div class="row__side">' + badge('Chờ BA', 'wait') + '</div></a>' +
            '<a class="row" href="#S-31" data-action="exam-mark-taikham"><div class="row__main"><span class="row__title">Hẹn tái khám</span><span class="row__sub">Đặt lịch lần khám tiếp theo</span></div><div class="row__side">' + badge('Chờ BA', 'wait') + '</div></a>');
      openSheet('S-31', isMore ? 'Thao tác khác' : 'Chỉ định', isMore ? ('Ca khám ' + exSheet.ma_kham) : 'Chọn việc tiếp theo cho ca khám.', sheetRows);
      return;
    }
    if (a === 'exam-mark-don') {
      var exDon = D.exams[currentExam] || D.exams[0];
      var actsDon = examActs[exDon.ma_kham] || (examActs[exDon.ma_kham] = {});
      actsDon.don = true;
      saveWFS();
      return; /* để link #S-32 tự chuyển màn */
    }
    if (a === 'exam-mark-dichvu' || a === 'exam-mark-taikham') {
      ev.preventDefault();
      var exMk = D.exams[currentExam] || D.exams[0];
      var actsMk = examActs[exMk.ma_kham] || (examActs[exMk.ma_kham] = {});
      if (a === 'exam-mark-dichvu') { actsMk.dichvu = true; toast('Đã ghi nhận chỉ định dịch vụ — chờ BA chốt danh mục'); }
      else { actsMk.taikham = true; toast('Đã ghi nhận hẹn tái khám — chờ BA chốt quy trình'); }
      saveWFS();
      paint();
      return;
    }
    if (a === 'exam-cancel' || a === 'exam-move') {
      ev.preventDefault();
      toast(a === 'exam-cancel' ? 'Chờ BA: quy trình huỷ lịch trong ca khám' : 'Chờ BA: quy trình đổi lịch trong ca khám');
      return;
    }

    if (a === 'start-exam') {
      ev.preventDefault();
      examStarted[(D.exams[currentExam] || D.exams[0]).ma_kham] = true;
      saveWFS();
      examFinishOpen = false;
      examServiceOpen = false;
      paint();
      toast('Đã bắt đầu khám — nhập chẩn đoán và kết luận');
      return;
    }
    /* Kết thúc khám / Cho về → đánh dấu Đã thực hiện và ở lại xem kết luận */
    if (a === 'close-finish') { ev.preventDefault(); examFinishOpen = false; examServiceOpen = false; paint(); return; }
    if (a === 'exam-service') { ev.preventDefault(); examServiceOpen = true; paint(); return; }
    if (a === 'exam-service-close') { ev.preventDefault(); examServiceOpen = false; paint(); return; }
    if (a === 'finish-exam' || a === 'exam-checkout') {
      ev.preventDefault();
      var exOut = D.exams[currentExam] || D.exams[0];
      exOut.status = 'Đã thực hiện';
      currentFilter = 'Đã thực hiện';
      var actsOut = examActs[exOut.ma_kham] || (examActs[exOut.ma_kham] = {});
      actsOut.choVe = true;
      examDone[exOut.ma_kham] = true;
      saveWFS();
      examFinishOpen = false;
      examServiceOpen = false;
      toast('Đã kết thúc ca khám — cho về');
      if (location.hash !== '#S-31') { location.hash = '#S-31'; }
      paint();
      return;
    }
    if (a === 'exam-rebook') {
      ev.preventDefault();
      var exRe = D.exams[currentExam] || D.exams[0];
      book.customer = exRe.customer;
      book.step = 1;
      examFinishOpen = false;
      examServiceOpen = false;
      location.hash = '#S-24';
      paint();
      toast('Mở đặt lịch cho khách đã chọn — chọn ngày và giờ hẹn');
      return;
    }

    if (a === 'add-line') {
      ev.preventDefault();
      var pickRows = '<label class="input sheet__search flex items-center gap-2"><span class="opacity-60">' + ic('search') + '</span>' +
        '<input class="grow" placeholder="Tìm thuốc trong kho" data-action="drug-search"></label>' +
        D.drugs.map(function (d, idx) {
          return '<div class="row" data-drug="' + (d.drug + ' ' + d.unit).toLowerCase() + '">' +
            '<div class="row__main"><span class="row__title">' + d.drug + '</span>' +
            '<span class="row__sub">' + d.unit + ' · ' + money(d.price) + ' · ' + d.dosage + '</span></div>' +
            '<div class="row__side"><button class="btn btn-ghost btn-sm" data-action="drug-add" data-idx="' + idx + '">Thêm</button></div>' +
            '</div>';
        }).join('');
      openSheet('S-32', 'Thêm thuốc', 'Chọn thuốc từ kho', pickRows);
      return;
    }
    if (a === 'drug-add') {
      ev.preventDefault();
      var di = parseInt(el.getAttribute('data-idx'), 10);
      var dr = D.drugs[di];
      lines.push({ drug: dr.drug, unit: dr.unit, qty: 1, price: dr.price, dosage: dr.dosage, usage: dr.usage });
      saveWFS();
      paint();
      toast('Đã thêm ' + dr.drug);
      return;
    }
    if (a === 'qty-inc' || a === 'qty-dec') {
      ev.preventDefault();
      var qi = parseInt(el.getAttribute('data-idx'), 10);
      if (!lines[qi]) return;
      lines[qi].qty = Math.max(1, (lines[qi].qty || 1) + (a === 'qty-inc' ? 1 : -1));
      saveWFS();
      paint();
      return;
    }
    if (a === 'del-line') {
      ev.preventDefault();
      var i = parseInt(el.getAttribute('data-idx'), 10);
      if (lines.length <= 1) { toast('Đơn phải có ít nhất 1 thuốc'); return; }
      var name = lines[i].drug;
      lines.splice(i, 1);
      saveWFS();
      paint();
      toast('Đã xoá ' + name);
      return;
    }
    if (a === 'save-rx') {
      ev.preventDefault();
      var exRx = D.exams[currentExam] || D.exams[0];
      var totalRx = lines.reduce(function (s, l) { return s + (l.price || 0) * (l.qty || 0); }, 0);
      if (examStarted[exRx.ma_kham]) {
        /* Trong ca khám: đơn thuốc gắn vào ca, chỉ kết thúc ca mới là done */
        examRx[exRx.ma_kham] = { items: JSON.parse(JSON.stringify(lines)), total: totalRx };
        var actsRx = examActs[exRx.ma_kham] || (examActs[exRx.ma_kham] = {});
        actsRx.don = true;
        saveWFS();
        toast('Đã lưu đơn vào ca khám');
        location.hash = '#S-31';
      } else {
        toast('Đã lưu đơn ' + lines.length + ' thuốc — chuyển về danh sách đơn');
        setTimeout(function () { location.hash = '#S-34'; }, 900);
      }
      return;
    }

    if (a === 'clear-search') { ev.preventDefault(); searchTerm = ''; paint(); return; }
    if (a === 'clear-ba') {
      ev.preventDefault();
      baSearch = '';
      baDiagnosis = 'Tất cả';
      paint();
      return;
    }
    if (a === 'pdf') {
      ev.preventDefault();
      toast('Chờ dữ liệu: nguồn file PDF đã ký + log lượt tải (Q-106)');
      return;
    }

    /* ---- khách hàng ---- */
    if (a === 'edit-customer') {
      ev.preventDefault();
      editCustomerId = el.getAttribute('data-id');
      location.hash = '#S-22';
      paint();
      return;
    }
    if (a === 'save-customer') {
      ev.preventDefault();
      if (ROLE.can.createCustomer === 'unconfirmed') {
        toast('Chờ chốt quyền tạo khách của Kế toán (XĐ-03) — chưa lưu');
        return;
      }
      var nameEl = field('S-22', 'full_name');
      if (!nameEl || !nameEl.value.trim()) { toast('Nhập họ tên khách trước khi lưu'); if (nameEl) nameEl.focus(); return; }
      var phone = (field('S-22', 'phone') || {}).value || '';
      var dob = (field('S-22', 'dob') || {}).value || '';
      var gender = (field('S-22', 'gender') || {}).value || '';
      var tinh = (field('S-22', 'tinh') || {}).value || '';
      var address = (field('S-22', 'address') || {}).value || '';

      if (editCustomerId) {
        var c = cust(editCustomerId);
        c.full_name = nameEl.value.trim();
        c.phone = phone; c.dob = dob; c.gender = gender; c.tinh = tinh; c.address = address;
        toast('Đã lưu thay đổi hồ sơ ' + c.ma_kh);
        editCustomerId = null;
        location.hash = '#S-21a';
      } else {
        var id = 'c' + (D.customers.length + 1);
        D.customers.push({
          id: id, ma_kh: 'KH-' + (10286 + D.customers.length), full_name: nameEl.value.trim(),
          phone: phone, dob: dob, age: 0, gender: gender, branch: 'Phòng khám da liễu ABC',
          tinh: tinh, address: address, hang: '[demo] Mới', nguon_kh: '[demo] Khách tự đến',
          care_staff: 'Đỗ Thị Huệ', created_at: D.today.short + '/2026',
          allergy: '', background: 'Chưa ghi nhận', concern: ''
        });
        currentCustomer = D.customers.length - 1;
        activeCustomerTab = 'S-21a';
        toast('Đã tạo khách ' + nameEl.value.trim());
        location.hash = '#S-21a';
      }
      paint();
      return;
    }

    /* ---- đặt lịch (wizard) ---- */
    if (a === 'book-customer') {
      ev.preventDefault();
      book.customer = el.getAttribute('data-id');
      if (book.serviceMode === 'package') { book.service = ''; book.serviceMode = 'default'; }
      paint();
      return;
    }
    if (a === 'book-search-clear') { ev.preventDefault(); bookSearch = ''; paint(); return; }
    if (a === 'book-type') { ev.preventDefault(); book.type = el.getAttribute('data-value'); paint(); return; }
    if (a === 'book-service-pick') {
      ev.preventDefault();
      book.serviceMode = 'package';
      book.service = el.getAttribute('data-service');
      paint();
      return;
    }
    if (a === 'book-service-mode') {
      ev.preventDefault();
      book.serviceMode = 'default';
      book.service = book.service || GSV_SERVICES[0];
      paint();
      return;
    }
    if (a === 'book-time') { ev.preventDefault(); book.time = el.getAttribute('data-time'); paint(); return; }
    if (a === 'book-next') {
      ev.preventDefault();
      if (book.step === 1) {
        if (!book.customer) { toast('Chọn khách hàng trước khi tiếp tục'); return; }
        book.step = 2;
      } else if (book.step === 2) {
        book.doctor = (field('S-24', 'book_doctor') || {}).value || book.doctor;
        book.ktv = (field('S-24', 'book_ktv') || {}).value || book.ktv;
        book.tele = (field('S-24', 'book_tele') || {}).value || book.tele;
        book.branch = (field('S-24', 'book_branch') || {}).value || book.branch;
        if (book.serviceMode === 'default') {
          book.service = (field('S-24', 'book_service') || {}).value || book.service || GSV_SERVICES[0];
        }
        if (!book.service) { toast('Chọn dịch vụ trước khi tiếp tục'); return; }
        book.step = 3;
      }
      paint();
      return;
    }
    if (a === 'book-back') { ev.preventDefault(); book.step = Math.max(1, book.step - 1); paint(); return; }
    /* Sửa lịch hẹn: nạp lịch đang xem vào wizard ở bước 3 (ngày · giờ) */
    if (a === 'appt-edit') {
      ev.preventDefault();
      var ae = D.appointments[currentAppt] || D.appointments[0];
      var parts = String(ae.date || '').split('/');
      book = {
        step: 3, customer: ae.customer, type: ae.type, doctor: ae.doctor, ktv: ae.ktv,
        tele: ae.tele, services: [], serviceMode: 'default', service: ae.service,
        date: parts.length === 2 ? '2026-' + parts[1] + '-' + parts[0] : '2026-11-28',
        time: ae.time || '09:00', duration: ae.duration, note: ae.note || '', branch: D.staff.branch || 'GSV', editing: ae.id
      };
      var wasHash = location.hash;
      location.hash = '#S-24';
      if (wasHash === '#S-24') paint();
      return;
    }
    /* Q-104: Admin đổi giờ ngay trên S-25 (không mở wizard S-24) */
    if (a === 'admin-shift') {
      ev.preventDefault();
      var as = D.appointments[currentAppt] || D.appointments[0];
      adminShift = { time: as.time, duration: as.duration };
      paint();
      return;
    }
    if (a === 'admin-shift-cancel') { ev.preventDefault(); adminShift = null; paint(); return; }
    if (a === 'admin-shift-save') {
      ev.preventDefault();
      var at = field('S-25', 'admin_time'), ad = field('S-25', 'admin_duration');
      var ap = D.appointments[currentAppt] || D.appointments[0];
      if (at && at.value) ap.time = at.value;
      if (ad && ad.value) ap.duration = ad.value;
      adminShift = null;
      toast('Đã đổi giờ lịch hẹn: ' + ap.time + ' · ' + ap.duration);
      paint();
      return;
    }
    if (a === 'book-submit') {
      ev.preventDefault();
      var dv = field('S-24', 'book_date');
      if (dv && dv.value) book.date = dv.value;
      var dur = field('S-24', 'book_duration');
      if (dur) book.duration = dur.value;
      var nt = field('S-24', 'book_note');
      if (nt) book.note = nt.value;
      if (!book.time) { toast('Chọn giờ hẹn trước khi đặt lịch'); return; }
      if (!book.date) { toast('Chọn ngày hẹn'); return; }
      var dd = book.date.slice(8, 10) + '/' + book.date.slice(5, 7);
      var rec = {
        id: book.editing || ('a' + (D.appointments.length + 1)), date: dd, time: book.time, duration: book.duration,
        customer: book.customer, type: book.type, service: book.service || '',
        doctor: book.doctor, ktv: book.ktv, tele: book.tele, note: book.note || 'Lịch hẹn tạo tại quầy'
      };
      if (book.editing) {
        D.appointments.forEach(function (x, i) { if (x.id === book.editing) { D.appointments[i] = rec; currentAppt = i; } });
        toast('Đã lưu thay đổi lịch hẹn ' + dd + ' · ' + book.time);
      } else {
        D.appointments.push(rec);
        currentAppt = D.appointments.length - 1;
        toast('Đã đặt lịch ' + dd + ' · ' + book.time);
      }
      book = { step: 1, customer: null, type: 'Tư vấn', doctor: 'Trần Văn Anh', ktv: 'Vũ Văn Hải', tele: 'Đỗ Thị Huệ', services: [], serviceMode: 'default', service: '', date: '2026-11-28', time: '09:00', duration: '30 phút', note: '', branch: 'GSV', editing: null };
      bookSearch = '';
      location.hash = '#S-25';
      paint();
      return;
    }

    /* ---- CSKH ---- */
    if (a === 'care-done') {
      ev.preventDefault();
      var cid = el.getAttribute('data-id');
      var idx = -1;
      D.careWorklist.forEach(function (w, i2) { if (w.id === cid) idx = i2; });
      if (idx >= 0) {
        D.careWorklist.splice(idx, 1);
        toast('Đã đánh dấu xong việc chăm sóc');
      }
      paint();
      return;
    }
    if (a === 'save-care') {
      ev.preventDefault();
      var careId = el.getAttribute('data-id');
      var note = field('S-41', 'care_result');
      if (!note || !note.value.trim()) { toast('Ghi kết quả chăm sóc trước khi hoàn thành'); if (note) note.focus(); return; }
      var at2 = -1;
      D.careWorklist.forEach(function (w, i3) { if (w.id === careId) at2 = i3; });
      if (at2 >= 0) D.careWorklist.splice(at2, 1);
      toast('Đã ghi kết quả và hoàn thành việc');
      location.hash = '#S-40';
      paint();
      return;
    }
    if (a === 'save-complaint') {
      ev.preventDefault();
      var kid = el.getAttribute('data-id');
      var k = D.complaints.filter(function (x) { return x.id === kid; })[0];
      if (!k) return;
      var st = field('S-43', 'k_status');
      var pc = field('S-43', 'k_process');
      if (st) k.status = st.value;
      if (pc) k.process_content = pc.value;
      if (k.status !== 'Chưa xử lý') {
        k.process_date = TODAY_DMY;
        k.handler = txt(D.staff.display_name);
      }
      toast('Đã lưu xử lý khiếu nại · ' + k.status);
      location.hash = '#S-42';
      paint();
      return;
    }

    /* ---- thu tiền ---- */
    if (a === 'pay-now') {
      ev.preventDefault();
      var dueId = el.getAttribute('data-id');
      var due = D.dues.filter(function (x) { return x.id === dueId; })[0];
      if (!due) return;
      var amtEl = field('S-51', 'amount');
      var raw = amtEl ? amtEl.value.replace(/[^\d]/g, '') : '';
      var amount = parseInt(raw, 10);
      if (!amount || amount <= 0) { toast('Nhập số tiền thu lớn hơn 0'); return; }
      if (amount > due.con_lai) { toast('Số tiền thu vượt quá còn lại (' + money(due.con_lai) + ')'); return; }
      due.da_thu += amount;
      due.con_lai -= amount;
      lastReceipt = {
        ma: 'PT-2711-025', customer: due.customer, ten_hang: due.ten_hang, amount: amount,
        remaining: due.con_lai, branch: D.staff.branch, time: '27/11/2026 · 10:12'
      };
      toast('Đã thu ' + money(amount) + ' — tạo biên nhận xem trước');
      location.hash = '#S-52';
      paint();
      return;
    }

    if (a === 'logout') {
      ev.preventDefault();
      var m = document.createElement('div');
      m.className = 'modal modal-open modal-bottom';
      m.innerHTML = '<div class="modal-box"><h3 class="text-base font-semibold">Đăng xuất khỏi thiết bị này?</h3>' +
        '<p class="muted mt-8">Phiên đăng nhập sẽ bị xoá. Bạn cần đăng nhập lại bằng tài khoản ' + D.staff.username + '.</p>' +
        '<div class="modal-action"><button class="btn btn-ghost" data-close>Ở lại</button><a class="btn btn-primary" href="index.html">Đăng xuất</a></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', function (e2) { if (e2.target.hasAttribute('data-close') || e2.target === m) m.remove(); });
      return;
    }

    if (a === 'save-password') {
      ev.preventDefault();
      var inputs = el.parentNode.querySelectorAll('input[type="password"]');
      var v = Array.prototype.map.call(inputs, function (x) { return x.value; });
      if (!v[0]) { toast('Nhập mật khẩu hiện tại'); return; }
      if (v[1].length < 8) { toast('Mật khẩu mới cần ít nhất 8 ký tự'); return; }
      if (v[1] !== v[2]) { toast('Mật khẩu nhập lại không khớp'); return; }
      toast('Đã đổi mật khẩu');
      setTimeout(function () { location.hash = '#S-60'; }, 900);
      return;
    }
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target.closest('[data-action="search"]');
    if (!el) return;
    searchTerm = el.value;
    var pos = el.selectionStart;
    paint();
    var again = document.querySelector('[data-action="search"]');
    if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target.closest('[data-action="drug-search"]');
    if (!el) return;
    var q = el.value.trim().toLowerCase();
    document.querySelectorAll('.sheet .row[data-drug]').forEach(function (r) {
      r.style.display = (r.getAttribute('data-drug') || '').indexOf(q) >= 0 ? '' : 'none';
    });
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target.closest('[data-action="book-search"]');
    if (!el) return;
    bookSearch = el.value;
    var pos = el.selectionStart;
    paint();
    var again = document.querySelector('[data-action="book-search"]');
    if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) { } }
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target.closest('[data-action="book-time-input"]');
    if (!el) return;
    book.time = el.value;
  });

  document.addEventListener('change', function (ev) {
    var el = ev.target.closest('[data-action="book-service-select"]');
    if (!el) return;
    book.service = el.value;
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target.closest('[data-action="ba-search"]');
    if (!el) return;
    baSearch = el.value;
    var pos = el.selectionStart;
    paint();
    var again = document.querySelector('[data-action="ba-search"]');
    if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
  });

  document.addEventListener('change', function (ev) {
    var el = ev.target.closest('[data-action="ba-diagnosis"]');
    if (!el) return;
    baDiagnosis = el.value;
    paint();
  });

  /* chọn đối tượng khi bấm từ danh sách (giữ index theo id, không dò theo tên) */
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-exam], [data-customer], [data-appt], [data-care], [data-complaint], [data-due]');
    if (!el) return;
    if (el.getAttribute('data-exam')) {
      var mid = el.getAttribute('data-exam');
      D.exams.forEach(function (e, i) { if (e.ma_kham === mid) currentExam = i; });
      examFinishOpen = false;
      examServiceOpen = false;
    }
    if (el.getAttribute('data-customer')) {
      var cid = el.getAttribute('data-customer');
      D.customers.forEach(function (c, i) { if (c.id === cid) currentCustomer = i; });
    }
    if (el.getAttribute('data-appt')) {
      var aid = el.getAttribute('data-appt');
      D.appointments.forEach(function (a, i) { if (a.id === aid) currentAppt = i; });
    }
    if (el.getAttribute('data-care')) {
      currentCare = el.getAttribute('data-care');
    }
    if (el.getAttribute('data-complaint')) {
      currentComplaint = el.getAttribute('data-complaint');
    }
    if (el.getAttribute('data-due')) {
      var did = el.getAttribute('data-due');
      D.dues.forEach(function (d, i) { if (d.id === did) currentDue = i; });
    }
  });

  /* ================= STATE ĐI THEO URL (chỉ bản nhiều trang) =================
     Mỗi màn là 1 trang riêng nên lựa chọn (ca khám / khách / lịch hẹn / khoản thu /
     ngày / tab hồ sơ) phải đi theo query: boot.js gắn `?exam=…&customer=…` vào href
     của link, hàm dưới đọc lại lúc mở trang. app.html không có __WF_PAGE → không chạy. */
  function pageParam(k) {
    var m = new RegExp('[?&]' + k + '=([^&]*)').exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
  }

  function restoreState() {
    if (!window.__WF_PAGE) return;
    var v;
    v = pageParam('exam');
    if (v) D.exams.forEach(function (e, i) { if (e.ma_kham === v) currentExam = i; });
    v = pageParam('customer');
    if (v) D.customers.forEach(function (c, i) { if (c.id === v) currentCustomer = i; });
    v = pageParam('appt');
    if (v) D.appointments.forEach(function (a, i) { if (a.id === v) currentAppt = i; });
    v = pageParam('due');
    if (v) D.dues.forEach(function (d, i) { if (d.id === v) currentDue = i; });
    v = pageParam('care');
    if (v) currentCare = v;
    v = pageParam('complaint');
    if (v) currentComplaint = v;
    v = pageParam('date');
    if (v && /^\d{2}\/\d{2}$/.test(v)) currentDate = v;
    v = pageParam('tab');
    if (v && /^S-21[a-h]$/.test(v)) activeCustomerTab = v;
  }

  /* ================= LỊCH SỬ MÀN ĐI THEO URL (chỉ bản nhiều trang) =========
     Mỗi màn là 1 trang riêng nên `navStack` trong RAM mất khi đổi trang → nút back
     biến mất. boot.js gắn `?nav=S-10,S-30,S-31` (đường người dùng đã đi) vào mọi
     link; hàm dưới dựng lại đúng lịch sử đó trước lần paint đầu tiên.
     app.html không có __WF_PAGE → không chạy, hành vi SPA giữ nguyên. */
  function seedNav() {
    if (!window.__WF_PAGE) return;
    var raw = pageParam('nav');
    if (!raw) return;
    var list = raw.split(',');
    var stack = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      var tab = /^S-21[a-h]$/.test(c) ? c : null;
      var code = tab ? 'S-21' : c;
      if (ORDER.indexOf(code) < 0) continue;   /* màn không thuộc vai trò → bỏ */
      stack.push({ code: code, tab: tab, t: (locate(code).tab || {}).id || null });
    }
    if (stack.length) navStack = stack.slice(-30);
    var last = navStack[navStack.length - 1];
    if (last && isMenuRoot(last.code)) navStack = [last];
  }

  window.addEventListener('hashchange', paint);

  applyRole(roleFromQuery() || 'bac-si');
  restoreState();
  seedNav();
  paint();
})();
