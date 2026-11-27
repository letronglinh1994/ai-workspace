/* GSV Wireframe — router + render màn (DaisyUI 5 làm primitive)
   Cách dùng:
     bac-si.html            → 1 màn tương tác, điều hướng bằng hash (#S-31)
     bac-si.html?board=1    → cả bộ màn trên 1 trang để review
*/
(function () {
  var D = window.GSV;

  /* ---------------- helpers ---------------- */
  var money = function (n) { return n.toLocaleString('vi-VN') + 'đ'; };
  var cust = function (id) { return D.customers.filter(function (c) { return c.id === id; })[0] || {}; };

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
    close: 'M6 6l12 12M18 6 6 18'
  };

  function ic(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[name] + '"/></svg>';
  }

  function badge(text, kind) {
    var k = { ok: 'badge-success', wait: 'badge-warning', bad: 'badge-error', info: 'badge-info', none: 'badge-neutral' }[kind] || 'badge-neutral';
    return '<span class="badge badge-sm badge-soft ' + k + '">' + text + '</span>';
  }

  function statusKind(s) {
    if (s === 'Đã thực hiện' || s === 'Hoàn thành' || s === 'Đang hiệu lực' || s === 'Đã xử lý') return 'ok';
    if (s === 'Chưa thực hiện' || s === 'Tạo mới' || s === 'Chưa xử lý' || s === 'Nộp thiếu' || s === 'Đang xử lý') return 'wait';
    if (s === 'Hủy bỏ') return 'bad';
    return 'none';
  }

  function statusBadge(s) { return badge(s, statusKind(s)); }

  /* Bỏ tiền tố `[demo]` khi hiển thị — dữ liệu gốc vẫn giữ nhãn để truy vết ở DATA-SOURCES.md */
  function txt(s) { return String(s || '').replace(/^\[demo\]\s*/, ''); }

  function row(o) {
    var tag = o.href ? 'a' : 'div';
    var attrs = o.href ? ' href="' + o.href + '"' : '';
    var side = o.side || (o.href ? ic('chev', 'row__chev') : '');
    return '<' + tag + ' class="row' + (o.href ? '' : ' row--static') + '"' + attrs + '>' +
      (o.avatar ? '<div class="avatar avatar-placeholder"><div class="bg-base-300 text-base-content w-10 rounded-full"><span class="text-sm font-semibold">' + o.avatar + '</span></div></div>' : '') +
      '<div class="row__main"><span class="row__title">' + o.title + '</span>' +
      (o.sub ? '<span class="row__sub">' + o.sub + '</span>' : '') +
      (o.meta ? '<span class="row__meta">' + o.meta + '</span>' : '') +
      '</div>' +
      (o.sideTime ? '<div class="row__side"><span class="row__time">' + o.sideTime + '</span>' + (o.side || '') + '</div>' : (side ? '<div class="row__side">' + side + '</div>' : '')) +
      '</' + tag + '>';
  }

  function initials(name) {
    var parts = name.replace(/^(BS\.|ThS\.|DS\.)\s*/, '').split(' ');
    return (parts[0] || '')[0] + (parts[parts.length - 1] || '')[0];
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

  function kpi(label, value, unit) {
    return '<div class="kpi"><span class="kpi__label">' + label + '</span><span class="kpi__value">' + value + ' <span class="kpi__unit">' + unit + '</span></span></div>';
  }

  /* ---------------- shell ---------------- */
  var DOCK = [
    { id: 'trang-chu', label: 'Trang chủ', href: '#S-10', icon: 'home' },
    { id: 'kham-benh', label: 'Khám bệnh', href: '#S-23', icon: 'exam' },
    { id: 'khach-hang', label: 'Khách hàng', href: '#S-20', icon: 'users' },
    { id: 'tai-khoan', label: 'Tài khoản', href: '#S-60', icon: 'user' }
  ];

  var TAB_CON = [
    { id: 'lich-kham', label: 'Lịch khám', href: '#S-23' },
    { id: 'ds-cho-kham', label: 'DS chờ khám', href: '#S-30' },
    { id: 'don-thuoc', label: 'Đơn thuốc', href: '#S-34' }
  ];

  function dock(active) {
    return '<nav class="dock" aria-label="Điều hướng chính">' + DOCK.map(function (d) {
      return '<a href="' + d.href + '" class="' + (d.id === active ? 'dock-active' : '') + '">' + ic(d.icon) + '<span>' + d.label + '</span></a>';
    }).join('') + '</nav>';
  }

  function subnav(active) {
    return '<div class="subnav"><div role="tablist" class="tabs tabs--line">' + TAB_CON.map(function (t) {
      var on = t.id === active;
      return '<a role="tab" aria-selected="' + (on ? 'true' : 'false') + '" href="' + t.href + '" class="tab' + (on ? ' tab-active' : '') + '">' + t.label + '</a>';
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
    return '<div class="screen" id="' + o.code + '" data-code="' + o.code + '" data-dock="' + o.dock + '"' + (o.hidden ? ' hidden' : '') + '>' +
      '<div class="statusbar"><span>9:41</span><span class="statusbar__right"><span class="statusbar__net">5G</span><span class="statusbar__batt"></span></span></div>' +
      appbar(o) +
      (o.subnav || '') +
      '<main class="viewport ' + (o.pad === false ? 'viewport--flush' : 'viewport--pad') + '">' + o.body + '</main>' +
      (o.foot || '') +
      dock(o.dock) +
      '</div>';
  }

  /* ================= SCREENS ================= */

  var SCREENS = {};

  /* ---- S-10 Trang chủ ---- */
  SCREENS['S-10'] = {
    dock: 'trang-chu',
    title: 'Trang chủ',
    note: 'Khối ① thống kê ② shortcut ③ section. Thẻ <b>Đơn chờ kê</b> không hiện — XĐ-22 chưa có màn nguồn.',
    render: function () {
      var cho = D.exams.filter(function (e) { return e.status === 'Chưa thực hiện'; });
      var da = D.exams.filter(function (e) { return e.status === 'Đã thực hiện'; });
      var appt = D.appointments.filter(function (a) { return a.date === '27/11'; });

      return shell({
        code: 'S-10', dock: 'trang-chu',
        title: 'Xin chào, ' + D.staff.display_name,
        sub: D.today.label + ' · ' + D.staff.branch,
        actions: '<button class="btn btn-ghost btn-circle" data-action="toast" data-msg="2 thông báo mới: 1 việc chăm sóc, 1 khiếu nại" aria-label="Thông báo">' + ic('bell') + '</button>',
        body:
          secHead('Hôm nay', '#S-23', 'Lịch khám') +
          '<div class="kpi-grid">' +
          kpi('Chưa thực hiện', cho.length, 'ca') +
          kpi('Lịch hẹn', appt.length, 'lượt') +
          kpi('Đã thực hiện', da.length, 'ca') +
          kpi('Đơn đã kê', D.prescriptions.filter(function (p) { return p.date === '27/11/2026'; }).length, 'đơn') +
          '</div>' +
          '<div class="quick">' +
          '<a href="#S-23">' + ic('cal') + '<span>Lịch hẹn</span></a>' +
          '<a href="#S-30">' + ic('exam') + '<span>DS chờ khám</span></a>' +
          '<a href="#S-20">' + ic('search') + '<span>Tra khách</span></a>' +
          '<a href="#S-34">' + ic('pill') + '<span>Đơn đã kê</span></a>' +
          '</div>' +
          secHead('Ca chưa thực hiện', '#S-30') +
          '<div class="card-box">' + rows(cho.slice(0, 3).map(function (e) {
            var c = cust(e.customer);
            return row({ avatar: initials(c.full_name), title: c.full_name, sub: e.muc_kham, sideTime: e.time, side: statusBadge(e.status), href: '#S-31' });
          })) + '</div>' +
          secHead('Lịch hẹn hôm nay', '#S-23') +
          '<div class="card-box">' + rows(appt.slice(0, 2).map(function (a) {
            var c = cust(a.customer);
            return row({ title: c.full_name, sub: a.time + ' · ' + a.type + ' · ' + a.service, href: '#S-31' });
          })) + '</div>'
      });
    }
  };

  /* ---- S-23 Lịch khám ---- */
  var DATE_TABS = [
    { d: '24', wd: 'T2' }, { d: '25', wd: 'T3' }, { d: '26', wd: 'T4' }, { d: '27', wd: 'T5' },
    { d: '28', wd: 'T6' }, { d: '29', wd: 'T7' }, { d: '30', wd: 'CN' }
  ];
  var currentDate = '27/11';

  SCREENS['S-23'] = {
    dock: 'kham-benh',
    title: 'Lịch khám',
    note: 'Tab con <b>mặc định</b>. Chạm 1 lịch hẹn → <b>S-31 thẳng</b> (QĐ-5), không qua danh sách trung gian. Không có nút Đặt lịch — Bác sĩ không có S-24.',
    render: function () {
      var list = D.appointments.filter(function (a) { return a.date === currentDate; });
      var label = currentDate === '27/11' ? 'Thứ Năm, 27/11/2026' : 'Tháng 11, ' + currentDate + '/2026';

      var body = '<div class="datestrip">' + DATE_TABS.map(function (t) {
        var on = t.d === currentDate.split('/')[0];
        return '<button class="datestrip__item' + (on ? ' datestrip__item--on' : '') + '" data-action="date" data-date="' + t.d + '/11"><span>' + t.wd + '</span><span class="datestrip__day">' + t.d + '</span></button>';
      }).join('') + '</div>';

      if (list.length) {
        body += rows(list.map(function (a) {
          var c = cust(a.customer);
          return row({ title: c.full_name, sub: a.type + ' · ' + a.service, meta: a.duration + ' · ' + a.note, sideTime: a.time, href: '#S-31' });
        })) + '<p class="hint">Chạm một lịch hẹn để mở ca khám</p>';
      } else {
        body += empty({
          center: true,
          title: 'Ngày này chưa có lịch hẹn',
          desc: 'Không có khách nào đặt lịch với bạn trong ngày ' + currentDate + '/2026. Chọn ngày khác, hoặc xem hàng chờ ở tab DS chờ khám.',
          cta: { action: 'date-today', label: 'Về hôm nay' }
        });
      }

      return shell({
        code: 'S-23', dock: 'kham-benh', subnav: subnav('lich-kham'),
        title: 'Lịch khám', sub: label,
        actions: '<button class="btn btn-ghost btn-circle" data-action="toast" data-msg="Chọn ngày khác: dùng dải ngày phía trên" aria-label="Chọn ngày">' + ic('cal') + '</button>',
        body: body, pad: false
      });
    }
  };

  /* ---- S-30 Danh sách khám ---- */
  /* Filter theo `Trạng thái khám` — enum thật của web (Chưa thực hiện · Đã thực hiện · Hủy bỏ),
     không có trạng thái "Đang khám" trong hệ thống. */
  var EXAM_FILTERS = ['Chưa thực hiện', 'Đã thực hiện', 'Hủy bỏ'];
  var currentFilter = 'Chưa thực hiện';

  SCREENS['S-30'] = {
    dock: 'kham-benh',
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
          href: '#S-31'
        });
      })) : empty({ center: true, title: 'Không có ca nào ở trạng thái này', desc: 'Chọn trạng thái khác, hoặc chờ khách tiếp theo đến.' });

      return shell({
        code: 'S-30', dock: 'kham-benh', subnav: subnav('ds-cho-kham'),
        title: 'Danh sách khám', sub: D.today.label + ' · ' + list.length + ' ca',
        actions: '<a class="btn btn-ghost btn-circle" href="#S-33" aria-label="Bệnh án">' + ic('doc') + '</a>',
        body: body, pad: false
      });
    }
  };

  /* ---- S-31 Ca khám ---- */
  var currentExam = 0;
  var examStarted = {};

  SCREENS['S-31'] = {
    dock: 'kham-benh',
    title: 'Ca khám',
    note: 'Nút <b>Bắt đầu khám</b> (đúng nhãn mobile M-S6 trong forms.md) → mở phần khám; <b>Hoàn tất khám</b> đặt <code>Trạng thái khám = Đã thực hiện</code>. Hệ thống <b>không có</b> trạng thái "Đang khám". 5 nhóm nội dung khám + ICD-10 chưa có trường (Q-51) → khối chờ dữ liệu, không bịa field.',
    render: function () {
      var e = D.exams[currentExam] || D.exams[0];
      var c = cust(e.customer);
      var started = !!examStarted[e.ma_kham];
      var done = e.status === 'Đã thực hiện';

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
        '<a class="btn btn-ghost btn-sm" href="#S-21a">Mở hồ sơ khách hàng</a>' +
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

        '<div class="alert alert-soft"><span class="text-sm">Chờ dữ liệu: 5 nhóm nội dung khám, ICD-10, chỉ định cận lâm sàng và ảnh chưa có trường trong từ điển (Q-51) — không dựng field khi chưa chốt.</span></div>';

      var foot;
      if (done) {
        foot = '<div class="foot"><a class="btn btn-primary" href="#S-32">Kê đơn</a></div>';
      } else if (!started) {
        foot = '<div class="foot"><a class="btn btn-ghost" href="#S-32">Kê đơn</a>' +
          '<button class="btn btn-primary" data-action="start-exam">Bắt đầu khám</button></div>';
      } else {
        foot = '<div class="foot"><a class="btn btn-ghost" href="#S-32">Kê đơn</a>' +
          '<button class="btn btn-primary" data-action="finish-exam">Hoàn tất khám</button></div>';
      }

      return shell({
        code: 'S-31', dock: 'kham-benh',
        title: 'Ca khám', sub: e.status + ' · STT ' + e.stt,
        back: '#S-30',
        body: body, foot: foot
      });
    }
  };

  /* ---- S-32 Kê đơn ---- */
  var lines = D.drugLines.slice();

  SCREENS['S-32'] = {
    dock: 'kham-benh',
    title: 'Kê đơn',
    note: 'Cấp 4. 2 entry: từ S-31 và từ nút Kê đơn ở tab Đơn thuốc của S-21e. Lưu đơn xong về S-34.',
    render: function () {
      var e = D.exams[currentExam] || D.exams[0], c = cust(e.customer);
      var body =
        '<div class="card-box card-box--pad">' +
        '<div class="text-base font-semibold">' + c.full_name + '</div>' +
        '<div class="muted">' + e.ma_kham + ' · ' + e.muc_kham + '</div>' +
        '</div>' +
        '<label class="field"><span class="field__label">Chẩn đoán</span><textarea class="textarea" placeholder="Gõ phím @ để mở cửa sổ mẫu câu">' + (e.chan_doan || '') + '</textarea></label>' +
        secHead('Thuốc trong đơn', null) +
        '<div class="stack">' + lines.map(function (l, i) {
          return '<div class="card-box card-box--pad">' +
            '<div class="flex items-start justify-between gap-2">' +
            '<div class="row__main"><span class="row__title">' + l.drug + '</span><span class="row__sub">' + l.dosage + ' · ' + l.usage + '</span></div>' +
            '<button class="btn btn-ghost btn-sm" data-action="del-line" data-idx="' + i + '">Xoá</button></div>' +
            '<div class="flex gap-2 items-end">' +
            '<label class="field flex-1"><span class="field__label">Số lượng (' + l.unit + ')</span><input class="input" inputmode="numeric" value="' + l.qty + '"></label>' +
            '<label class="field flex-2"><span class="field__label">Cách dùng</span><input class="input" value="' + l.usage + '"></label>' +
            '</div></div>';
        }).join('') + '</div>' +
        '<button class="btn btn-ghost" data-action="add-line">Thêm thuốc</button>' +
        '<label class="field"><span class="field__label">Lời dặn của bác sĩ</span><textarea class="textarea" placeholder="Lời dặn chung cho cả đơn"></textarea></label>';

      return shell({
        code: 'S-32', dock: 'kham-benh',
        title: 'Kê đơn', sub: c.full_name + ' · ' + lines.length + ' thuốc',
        back: '#S-31',
        body: body,
        foot: '<div class="foot"><button class="btn btn-ghost" data-action="toast" data-msg="Đã lưu nháp đơn">Lưu nháp</button><button class="btn btn-primary" data-action="save-rx" data-next="#S-34">Lưu đơn</button></div>'
      });
    }
  };

  /* ---- S-33 Bệnh án ---- */
  SCREENS['S-33'] = {
    dock: 'kham-benh',
    title: 'Bệnh án',
    note: 'Tra cứu & xem. Web chưa khảo sát đủ (M-S8 ~10%) → chỉ dựng phần có trường: mã khám, ngày, loại, chẩn đoán.',
    render: function () {
      var body =
        '<label class="field"><span class="field__label">Tra cứu bệnh án</span>' +
        '<input class="input" placeholder="Mã khám, tên bệnh nhân hoặc số điện thoại"></label>' +
        '<div class="flex gap-2"><button class="btn btn-ghost btn-sm" data-action="toast" data-msg="Lọc 7 ngày gần nhất">7 ngày</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="toast" data-msg="Lọc 30 ngày gần nhất">30 ngày</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="toast" data-msg="Chọn khoảng ngày">Khoảng ngày</button></div>' +
        rows(D.examHistory.map(function (h) {
          return '<div class="row"><div class="row__main">' +
            '<span class="row__title">' + h.ma_kham + '</span>' +
            '<span class="row__sub">' + h.date + ' · ' + h.muc_kham + '</span>' +
            '<span class="row__meta">' + h.chan_doan + '</span></div>' + statusBadge(h.status) + '</div>';
        })) +
        '<div class="alert alert-soft"><span class="text-sm">Chưa có trường cho 5 nhóm nội dung khám, ICD-10, chỉ định và ảnh đính kèm (Q-51) — bệnh án trên mobile hiện chỉ xem tóm tắt.</span></div>';

      return shell({ code: 'S-33', dock: 'kham-benh', title: 'Bệnh án', sub: 'Tra cứu & xem', back: '#S-30', body: body });
    }
  };

  /* ---- S-34 Đơn đã kê ---- */
  SCREENS['S-34'] = {
    dock: 'kham-benh',
    title: 'Đơn đã kê',
    note: 'Tab con <b>Đơn thuốc</b>. Chi tiết 1 đơn → tab Đơn thuốc của <b>S-21e</b> (link chéo) — không có màn chi tiết đơn riêng.',
    render: function () {
      var body = rows(D.prescriptions.map(function (p) {
        var c = cust(p.customer);
        return row({
          avatar: initials(c.full_name),
          title: c.full_name,
          sub: p.ma_don + ' · ' + p.item_count + ' thuốc',
          meta: p.chan_doan,
          href: '#S-21e'
        });
      }));
      return shell({ code: 'S-34', dock: 'kham-benh', subnav: subnav('don-thuoc'), title: 'Đơn đã kê', sub: D.today.label, body: body, pad: false });
    }
  };

  /* ---- S-20 Danh sách khách hàng ---- */
  var searchTerm = '';

  SCREENS['S-20'] = {
    dock: 'khach-hang',
    title: 'Khách hàng',
    note: 'Dòng danh sách chỉ 2 dòng chữ: <code>full_name</code> + <code>phone</code>. Mã/Hạng/Chi nhánh để trong hồ sơ. Tab chỉ có 1 view nên không có tab con (XĐ-31).',
    render: function () {
      var q = searchTerm.trim().toLowerCase();
      var list = D.customers.filter(function (c) {
        if (!q) return true;
        return (c.full_name + ' ' + c.phone + ' ' + c.ma_kh).toLowerCase().indexOf(q) >= 0;
      });

      var body =
        '<div class="pad pad--flush-b">' +
        '<label class="input flex items-center gap-2"><span class="opacity-60">' + ic('search') + '</span>' +
        '<input class="grow" placeholder="Tìm tên hoặc số điện thoại" value="' + searchTerm + '" data-action="search"></label>' +
        '<div class="sec-head"><span class="muted">Sắp xếp: Ngày tạo</span>' + badge(D.staff.branch, 'none') + '</div>' +
        '</div>';

      body += list.length ? rows(list.map(function (c) {
        return row({ avatar: initials(c.full_name), title: c.full_name, sub: c.phone, href: '#S-21a' });
      })) : empty({
        center: true,
        title: 'Không tìm thấy khách hàng',
        desc: 'Không có khách nào khớp “' + searchTerm + '”. Thử số điện thoại khác, hoặc tìm theo tên và mã khách.',
        cta: { action: 'clear-search', label: 'Xoá từ khoá' }
      });

      return shell({
        code: 'S-20', dock: 'khach-hang', title: 'Khách hàng', pad: false,
        body: body
      });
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
  var activeCustomerTab = 'S-21a';
  var currentCustomer = 0;
  /* các bảng con của hồ sơ đều gắn `customer` → lọc theo khách đang mở */
  function ofCustomer(list, id) {
    return list.filter(function (x) { return x.customer === id; });
  }

  SCREENS['S-21'] = {
    dock: 'khach-hang',
    title: 'Hồ sơ khách hàng',
    note: '8 tab trong màn (<code>S-21a…h</code>) — không phải màn thật. Nút <b>Kê đơn</b> chỉ hiện ở tab Đơn thuốc; Bác sĩ không có nút Đặt lịch. <b>Hạng</b> và <b>Nguồn KH</b> là giá trị demo — web có cột nhưng chưa có danh mục.',
    render: function () {
      var c = D.customers[currentCustomer] || D.customers[0];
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
        '<button class="btn btn-ghost btn-circle" data-action="toast" data-msg="Gọi ' + c.phone + '">' + ic('phone') + '</button>' +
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
          '<p class="muted">Bác sĩ chỉ đọc hồ sơ — sửa thông tin khách thuộc CSKH (S-22).</p>';
      } else if (activeCustomerTab === 'S-21b') {
        var appts = ofCustomer(D.appointmentHistory, c.id);
        content = (appts.length ? '<div class="card-box">' + rows(appts.map(function (a) {
          return row({ title: a.date + ' · ' + a.time, sub: a.type + ' · ' + a.service, meta: a.duration + ' · ' + a.note });
        })) + '</div>' : empty({
          title: 'Chưa có lịch hẹn',
          desc: 'Khách này chưa có lịch hẹn nào trong hệ thống. Lịch hẹn do lễ tân hoặc Hotline tạo trên Desktop.'
        })) +
          '<p class="muted">Chỉ đọc. Bác sĩ không có nút Đặt lịch (không có S-24). Lịch hẹn chưa có bộ trạng thái có dữ liệu trên web (Q-04).</p>';
      } else if (activeCustomerTab === 'S-21c') {
        var packs = ofCustomer(D.packages, c.id);
        content = packs.length ? packs.map(function (p) {
          return '<div class="card-box card-box--pad">' +
            '<div class="text-base font-semibold">' + txt(p.service) + '</div>' +
            '<div class="muted">Hiệu lực đến ' + p.valid_to + '</div>' +
            '<progress class="progress progress-neutral" value="' + p.used + '" max="' + p.total + '"></progress>' +
            '<div class="kv"><dt>Đã dùng ' + p.used + '/' + p.total + ' buổi</dt><dd>Còn ' + p.remaining + ' buổi</dd></div>' +
            '</div>';
        }).join('') : empty({
          title: 'Chưa mua gói dịch vụ',
          desc: 'Khách chưa có liệu trình hoặc gói dịch vụ nào còn hiệu lực. Gói được tạo khi khách thanh toán ở quầy.'
        });
      } else if (activeCustomerTab === 'S-21d') {
        var examsC = ofCustomer(D.examHistory, c.id);
        content = examsC.length ? '<div class="card-box">' + rows(examsC.map(function (h) {
          return row({ title: h.date + ' · ' + h.muc_kham, sub: h.chan_doan, side: statusBadge(h.status) });
        })) + '</div>' : empty({
          title: 'Chưa có ca khám',
          desc: 'Khách chưa khám lần nào. Ca khám được tạo khi khách đến quầy hoặc từ lịch hẹn.'
        });
      } else if (activeCustomerTab === 'S-21e') {
        var rxs = ofCustomer(D.customerPrescriptions, c.id);
        content = (rxs.length ? '<div class="card-box">' + rows(rxs.map(function (p) {
          return row({ title: p.ma_don, sub: p.date + ' · ' + p.item_count + ' thuốc', meta: p.chan_doan });
        })) + '</div>' +
          '<a class="btn btn-primary" href="#S-32">Kê đơn</a>' : empty({
          title: 'Chưa có đơn thuốc',
          desc: 'Khách chưa được kê đơn lần nào. Đơn được tạo trong ca khám ở tab Khám bệnh.',
          cta: { href: '#S-32', label: 'Kê đơn cho khách này' }
        }));
      } else if (activeCustomerTab === 'S-21f') {
        var bills = ofCustomer(D.invoices, c.id);
        content = (bills.length ? '<div class="card-box">' + rows(bills.map(function (v) {
          return row({ title: v.ma_phieu + ' · ' + money(v.total), sub: v.created_at + ' · đã thu ' + money(v.paid), meta: v.remaining ? 'Còn lại ' + money(v.remaining) : 'Đã thu đủ', side: statusBadge(v.status) });
        })) + '</div>' : empty({
          title: 'Chưa có phiếu thu',
          desc: 'Khách chưa phát sinh phiếu thu nào. Phiếu thu do thu ngân tạo ở quầy.'
        })) +
          '<p class="muted">Bác sĩ chỉ xem để tư vấn công nợ — không thu tiền trên mobile.</p>';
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
        code: 'S-21', dock: 'khach-hang', subnav: tabBar,
        title: c.full_name, sub: c.ma_kh + ' · ' + c.phone,
        back: '#S-20',
        body: header + content
      });
    }
  };

  /* ---- S-60 Tài khoản ---- */
  SCREENS['S-60'] = {
    dock: 'tai-khoan',
    title: 'Tài khoản',
    note: 'Trường: <code>full_name</code> · <code>role_id</code> · <code>branch_id</code> · <code>username</code>. 3 màn con S-61 / S-62 / S-63.',
    render: function () {
      var s = D.staff;
      return shell({
        code: 'S-60', dock: 'tai-khoan', title: 'Tài khoản',
        body:
          '<div class="card-box card-box--pad">' +
          '<div class="flex items-center gap-3">' +
          '<div class="avatar avatar-placeholder"><div class="bg-base-300 w-16 rounded-full"><span class="text-lg font-semibold">' + initials(s.full_name) + '</span></div></div>' +
          '<div class="row__main"><span class="row__title">' + s.full_name + '</span><span class="row__sub">Mã NV: ' + s.code + '</span></div>' +
          '</div><div class="pill-row">' + badge(s.role, 'info') + badge(s.branch, 'none') + '</div></div>' +
          '<div class="card-box">' +
          row({ title: 'Đổi mật khẩu', sub: 'Cập nhật mật khẩu đăng nhập', href: '#S-61' }) +
          row({ title: 'Cài đặt', sub: 'Thông báo · Bảo mật · Ngôn ngữ', href: '#S-62' }) +
          row({ title: 'Trợ giúp & phiên bản', sub: 'Hotline 1900 6789 · v1.0.0 (build 42)', href: '#S-63' }) +
          '</div>' +
          '<button class="btn btn-ghost" data-action="logout">Đăng xuất</button>' +
          '<p class="muted text-center">Tài khoản: ' + s.username + ' · ' + s.phone + '</p>'
      });
    }
  };

  /* ---- S-61 Đổi mật khẩu ---- */
  SCREENS['S-61'] = {
    dock: 'tai-khoan',
    title: 'Đổi mật khẩu',
    note: 'Màn hệ thống — không gắn thực thể dữ liệu. Có validate tối thiểu để thao tác được.',
    render: function () {
      return shell({
        code: 'S-61', dock: 'tai-khoan', title: 'Đổi mật khẩu', back: '#S-60',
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
    dock: 'tai-khoan',
    title: 'Cài đặt',
    note: 'Toggle thông báo theo <code>role_id</code> — nhân viên chỉ thấy loại thông báo thuộc quyền (brief §9).',
    render: function () {
      return shell({
        code: 'S-62', dock: 'tai-khoan', title: 'Cài đặt', back: '#S-60',
        body: secHead('Thông báo đẩy') +
          '<div class="card-box">' + D.notificationSettings.map(function (n) {
            return '<label class="row row--static"><div class="row__main"><span class="row__title">' + n.label + '</span></div>' +
              '<input type="checkbox" class="toggle toggle-sm" ' + (n.on ? 'checked' : '') + ' aria-label="' + n.label + '"></label>';
          }).join('') + '</div>' +
          secHead('Ngôn ngữ') +
          '<div class="card-box card-box--pad"><select class="select"><option>Tiếng Việt</option><option>English</option></select></div>' +
          secHead('Bảo mật') +
          '<div class="card-box">' + row({ title: 'Cài đặt bảo mật', sub: 'Khoá phiên, thiết bị tin cậy, thu hồi phiên', href: '#S-63' }) + '</div>'
      });
    }
  };

  /* ---- S-63 Trợ giúp / phiên bản ---- */
  SCREENS['S-63'] = {
    dock: 'tai-khoan',
    title: 'Trợ giúp / phiên bản',
    note: 'Màn hệ thống. Chỉ hiển thị hotline + phiên bản; không có dữ liệu nghiệp vụ.',
    render: function () {
      return shell({
        code: 'S-63', dock: 'tai-khoan', title: 'Trợ giúp & phiên bản', back: '#S-60',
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

  /* ================= ROUTER ================= */
  var ORDER = ['S-10', 'S-23', 'S-30', 'S-31', 'S-32', 'S-33', 'S-34', 'S-20', 'S-21', 'S-60', 'S-61', 'S-62', 'S-63'];
  var boardMode = /[?&]board=1/.test(location.search);

  function resolve(hash) {
    var id = (hash || '').replace('#', '');
    if (!id) return { screen: 'S-10' };
    var m = /^(S-21)([a-h])$/.exec(id);
    if (m) { activeCustomerTab = id; return { screen: 'S-21' }; }
    if (SCREENS[id]) return { screen: id };
    // neo tới màn con → mở màn cha
    if (id.indexOf('S-3') === 0) return { screen: 'S-30' };
    return { screen: 'S-10' };
  }

  function paint() {
    var root = document.getElementById('app');
    var target = resolve(location.hash);
    root.innerHTML = ORDER.map(function (id) {
      var s = SCREENS[id];
      var html = s.render();
      if (boardMode) return html;
      return html.replace('<div class="screen" id="' + id + '"', '<div class="screen" id="' + id + '"' + (id === target.screen ? '' : ' hidden') + '');
    }).join('');
    document.body.className = boardMode ? 'board-mode' : 'single-mode';
    if (boardMode) wrapBoard();
    else revealActiveTab();
  }

  /* Tab/chip đang chọn có thể nằm ngoài vùng nhìn của dải cuộn ngang → kéo vào giữa */
  function revealActiveTab() {
    var on = document.querySelector('.screen:not([hidden]) .subnav .tab-active');
    var wrap = on && on.closest('.subnav');
    if (!on) {
      on = document.querySelector('.screen:not([hidden]) .chipbar .chip--on');
      wrap = on && on.closest('.chipbar');
    }
    if (!on || !wrap) return;
    var left = on.offsetLeft - (wrap.clientWidth - on.offsetWidth) / 2;
    wrap.scrollLeft = Math.max(0, left);
  }

  function wrapBoard() {
    var root = document.getElementById('app');
    var screens = Array.prototype.slice.call(root.querySelectorAll('.screen'));
    var groups = [
      { label: 'Tab 1 · Trang chủ', ids: ['S-10'] },
      { label: 'Tab 2 · Khám bệnh (3 tab con)', ids: ['S-23', 'S-30', 'S-31', 'S-32', 'S-33', 'S-34'] },
      { label: 'Tab 3 · Khách hàng (1 tab con + 8 tab trong màn)', ids: ['S-20', 'S-21'] },
      { label: 'Tab 4 · Tài khoản', ids: ['S-60', 'S-61', 'S-62', 'S-63'] }
    ];
    var frag = document.createDocumentFragment();
    groups.forEach(function (g) {
      var h = document.createElement('div');
      h.className = 'group';
      h.textContent = g.label;
      frag.appendChild(h);
      g.ids.forEach(function (id) {
        var el = root.querySelector('.screen[id="' + id + '"]');
        if (!el) return;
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

  /* Dải tab/chip cuộn ngang: lăn chuột dọc → cuộn ngang (desktop không có scrollbar) */
  document.addEventListener('wheel', function (ev) {
    var box = ev.target.closest ? ev.target.closest('.chipbar, .tabs--scroll') : null;
    if (!box || box.scrollWidth <= box.clientWidth) return;
    if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    box.scrollLeft += ev.deltaY;
    ev.preventDefault();
  }, { passive: false });

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-action]');
    if (!el) return;
    var a = el.getAttribute('data-action');

    if (a === 'toast') { ev.preventDefault(); toast(el.getAttribute('data-msg')); return; }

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

    if (a === 'start-exam') {
      ev.preventDefault();
      examStarted[(D.exams[currentExam] || D.exams[0]).ma_kham] = true;
      paint();
      toast('Đã bắt đầu khám — nhập chẩn đoán và kết luận');
      return;
    }
    if (a === 'finish-exam') {
      ev.preventDefault();
      var ex = D.exams[currentExam] || D.exams[0];
      ex.status = 'Đã thực hiện';
      currentFilter = 'Đã thực hiện';
      toast('Đã hoàn tất khám — ca chuyển sang Đã thực hiện');
      location.hash = '#S-30';
      paint();
      return;
    }

    if (a === 'add-line') {
      ev.preventDefault();
      var d = D.drugs[lines.length % D.drugs.length];
      lines.push({ drug: d.drug, unit: d.unit, qty: 10, dosage: d.dosage, usage: d.usage });
      paint();
      toast('Đã thêm ' + d.drug);
      return;
    }
    if (a === 'del-line') {
      ev.preventDefault();
      var i = parseInt(el.getAttribute('data-idx'), 10);
      if (lines.length <= 1) { toast('Đơn phải có ít nhất 1 thuốc'); return; }
      var name = lines[i].drug;
      lines.splice(i, 1);
      paint();
      toast('Đã xoá ' + name);
      return;
    }
    if (a === 'save-rx') {
      ev.preventDefault();
      toast('Đã lưu đơn ' + lines.length + ' thuốc — chuyển về danh sách đơn');
      setTimeout(function () { location.hash = '#S-34'; }, 900);
      return;
    }

    if (a === 'clear-search') { ev.preventDefault(); searchTerm = ''; paint(); return; }

    if (a === 'logout') {
      ev.preventDefault();
      var m = document.createElement('div');
      m.className = 'modal modal-open modal-bottom';
      m.innerHTML = '<div class="modal-box"><h3 class="text-base font-semibold">Đăng xuất khỏi thiết bị này?</h3>' +
        '<p class="muted mt-8">Phiên đăng nhập sẽ bị xoá. Bạn cần đăng nhập lại bằng tài khoản ' + D.staff.username + '.</p>' +
        '<div class="modal-action"><button class="btn btn-ghost" data-close>Ở lại</button><button class="btn btn-primary" data-close>Đăng xuất</button></div></div>';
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

  /* chọn ca khám khi bấm từ danh sách */
  document.addEventListener('click', function (ev) {
    var r = ev.target.closest('.row[href="#S-31"]');
    if (!r) return;
    var title = r.querySelector('.row__title');
    if (!title) return;
    var idx = -1;
    D.exams.forEach(function (e, i) { if (cust(e.customer).full_name === title.textContent) idx = i; });
    if (idx >= 0) currentExam = idx;
  });

  /* chọn khách hàng khi bấm từ danh sách khách */
  document.addEventListener('click', function (ev) {
    var r = ev.target.closest('.row[href^="#S-21"]');
    if (!r) return;
    var title = r.querySelector('.row__title');
    if (!title) return;
    var idx = -1;
    D.customers.forEach(function (c, i) { if (c.full_name === title.textContent) idx = i; });
    if (idx >= 0) currentCustomer = idx;
  });

  window.addEventListener('hashchange', paint);
  paint();
})();
