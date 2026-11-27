/* Cấu hình 6 vai trò Staff — nguồn: ux/sitemap-by-role.md (bản 4, 27/11/2026)
   -----------------------------------------------------------------------------
   Mỗi role = 1 cây tab → tab con → màn. File này CHỈ khai báo:
     · tab bottom nav (nhãn + icon + màn gốc)
     · tab con (nhãn + màn gốc + danh sách màn thuộc tab con đó)
     · 3 khối Trang chủ (§0b) — số đếm lấy từ màn nguồn, không tự đặt ngưỡng
     · quyền ghi của role (để ẩn/hiện nút) — theo cột `Quyền` của sitemap
   Không khai báo màn mới ngoài 35 frame đã chốt; không đổi mã màn.
   -------------------------------------------------------------------------- */

window.ROLES = {
  /* ============================ BÁC SĨ ============================ */
  'bac-si': {
    id: 'bac-si',
    label: 'Bác sĩ',
    short: 'BS',
    tagline: 'Ca khám của tôi trong ngày — bắt đầu khám, kê đơn, hoàn tất.',
    mainTask: 'Mở app → Khám bệnh › Lịch khám → chạm 1 lịch hẹn (2 chạm)',
    count: { tabs: 4, roles: 21, screens: 13 },
    can: { editCustomer: false, createCustomer: false, book: false, collect: false, care: false, complaint: false, prescribe: true },
    tabs: [
      { id: 'trang-chu', label: 'Trang chủ', icon: 'home', root: 'S-10' },
      {
        id: 'kham-benh', label: 'Khám bệnh', icon: 'exam', root: 'S-23',
        subs: [
          { id: 'lich-kham', label: 'Lịch khám', href: '#S-23', root: 'S-23', screens: ['S-23'] },
          { id: 'ds-cho-kham', label: 'DS chờ khám', href: '#S-30', root: 'S-30', screens: ['S-30', 'S-31', 'S-32', 'S-33'] },
          { id: 'don-thuoc', label: 'Đơn thuốc', href: '#S-34', root: 'S-34', screens: ['S-34'] }
        ]
      },
      {
        id: 'khach-hang', label: 'Khách hàng', icon: 'users', root: 'S-20',
        subs: [{ id: 'ds-khach', label: 'Danh sách', href: '#S-20', root: 'S-20', screens: ['S-20', 'S-21'] }]
      },
      {
        id: 'tai-khoan', label: 'Tài khoản', icon: 'user', root: 'S-60',
        subs: [{ id: 'tk', label: 'Tài khoản', href: '#S-60', root: 'S-60', screens: ['S-60', 'S-61', 'S-62', 'S-63'] }]
      }
    ],
    home: {
      kpi: [
        { label: 'Chưa thực hiện', unit: 'ca', href: '#S-30', source: 'exams.cho' },
        { label: 'Lịch hẹn', unit: 'lượt', href: '#S-23', source: 'appointments.today' },
        { label: 'Đã thực hiện', unit: 'ca', href: '#S-30', source: 'exams.da' },
        { label: 'Đơn đã kê', unit: 'đơn', href: '#S-34', source: 'prescriptions.today' }
      ],
      quick: [
        { label: 'Lịch hẹn', href: '#S-23', icon: 'cal' },
        { label: 'DS chờ khám', href: '#S-30', icon: 'exam' },
        { label: 'Tra khách', href: '#S-20', icon: 'search' },
        { label: 'Đơn đã kê', href: '#S-34', icon: 'pill' }
      ],
      sections: ['examsCho', 'appointmentsToday']
    }
  },

  /* ======================= HOTLINE / LỄ TÂN ======================= */
  'hotline': {
    id: 'hotline',
    label: 'Hotline / Lễ tân',
    short: 'Hotline',
    tagline: 'Tiếp đón, đặt lịch, chăm sóc khách và thu phí tại quầy.',
    mainTask: 'Mở app → Khách hàng › Danh sách → chạm khách (2 chạm)',
    count: { tabs: 5, roles: 29, screens: 21 },
    can: { editCustomer: true, createCustomer: true, book: true, collect: true, care: true, complaint: true, prescribe: false },
    tabs: [
      { id: 'trang-chu', label: 'Trang chủ', icon: 'home', root: 'S-10' },
      {
        id: 'khach-hang', label: 'Khách hàng', icon: 'users', root: 'S-20',
        subs: [
          { id: 'ds-khach', label: 'Danh sách', href: '#S-20', root: 'S-20', screens: ['S-20', 'S-21', 'S-22'] },
          { id: 'lich-hen', label: 'Lịch hẹn', href: '#S-23', root: 'S-23', screens: ['S-23', 'S-24', 'S-25'] }
        ]
      },
      {
        id: 'cskh', label: 'CSKH', icon: 'chat', root: 'S-40',
        subs: [
          { id: 'viec', label: 'Việc', href: '#S-40', root: 'S-40', screens: ['S-40', 'S-41'] },
          { id: 'khieu-nai', label: 'Khiếu nại', href: '#S-42', root: 'S-42', screens: ['S-42', 'S-43'] },
          { id: 'sau-dieu-tri', label: 'Sau điều trị', href: '#S-44', root: 'S-44', screens: ['S-44'] },
          { id: 'sinh-nhat', label: 'Sinh nhật', href: '#S-45', root: 'S-45', screens: ['S-45'] },
          { id: 'khong-den', label: 'Không đến', href: '#S-46', root: 'S-46', screens: ['S-46'] }
        ]
      },
      {
        id: 'thu-phi', label: 'Thu phí', icon: 'wallet', root: 'S-50',
        subs: [{ id: 'can-thu', label: 'Cần thu', href: '#S-50', root: 'S-50', screens: ['S-50', 'S-51', 'S-52'] }]
      },
      {
        id: 'tai-khoan', label: 'Tài khoản', icon: 'user', root: 'S-60',
        subs: [{ id: 'tk', label: 'Tài khoản', href: '#S-60', root: 'S-60', screens: ['S-60', 'S-61', 'S-62', 'S-63'] }]
      }
    ],
    home: {
      kpi: [
        { label: 'Lịch hẹn hôm nay', unit: 'lượt', href: '#S-23', source: 'appointments.today' },
        { label: 'Việc quá hạn', unit: 'việc', href: '#S-40', source: 'care.overdue' },
        { label: 'Chờ thu', unit: 'khoản', href: '#S-50', source: 'dues.open' },
        { label: 'Còn lại', unit: 'đ', href: '#S-50', source: 'dues.conLai' }
      ],
      quick: [
        { label: 'Tạo khách', href: '#S-22', icon: 'plus' },
        { label: 'Đặt lịch', href: '#S-24', icon: 'cal' },
        { label: 'Việc CSKH', href: '#S-40', icon: 'chat' },
        { label: 'Thu nhanh', href: '#S-51', icon: 'wallet' }
      ],
      sections: ['appointmentsToday', 'careToday', 'complaintsOpen', 'duesOpen']
    }
  },

  /* ============================ KẾ TOÁN ============================ */
  'ke-toan': {
    id: 'ke-toan',
    label: 'Kế toán',
    short: 'Kế toán',
    tagline: 'Công nợ và doanh thu của chi nhánh — thu tiền tại quầy.',
    mainTask: 'Mở app → Thu phí › Cần thu → chạm 1 khoản (2 chạm)',
    count: { tabs: 4, roles: 22, screens: 14 },
    can: { editCustomer: false, createCustomer: 'unconfirmed', book: false, collect: true, care: false, complaint: false, prescribe: false },
    tabs: [
      { id: 'trang-chu', label: 'Trang chủ', icon: 'home', root: 'S-10' },
      {
        id: 'thu-phi', label: 'Thu phí', icon: 'wallet', root: 'S-50',
        subs: [
          { id: 'can-thu', label: 'Cần thu', href: '#S-50', root: 'S-50', screens: ['S-50', 'S-51', 'S-52'] },
          { id: 'doanh-thu', label: 'Doanh thu', href: '#S-15', root: 'S-15', screens: ['S-15'] }
        ]
      },
      {
        id: 'khach-hang', label: 'Khách hàng', icon: 'users', root: 'S-20',
        subs: [
          { id: 'ds-khach', label: 'Danh sách', href: '#S-20', root: 'S-20', screens: ['S-20', 'S-21', 'S-22'] },
          { id: 'lich-hen', label: 'Lịch hẹn', href: '#S-23', root: 'S-23', screens: ['S-23', 'S-25'] }
        ]
      },
      {
        id: 'tai-khoan', label: 'Tài khoản', icon: 'user', root: 'S-60',
        subs: [{ id: 'tk', label: 'Tài khoản', href: '#S-60', root: 'S-60', screens: ['S-60', 'S-61', 'S-62', 'S-63'] }]
      }
    ],
    home: {
      kpi: [
        { label: 'Phải thu', unit: 'đ', href: '#S-50', source: 'dues.phaiThu' },
        { label: 'Đã thu', unit: 'đ', href: '#S-50', source: 'dues.daThu' },
        { label: 'Còn lại', unit: 'đ', href: '#S-50', source: 'dues.conLai' }
      ],
      quick: [
        { label: 'Cần thu', href: '#S-50', icon: 'wallet' },
        { label: 'Tra khách', href: '#S-20', icon: 'search' },
        { label: 'Lịch hẹn', href: '#S-23', icon: 'cal' }
      ],
      sections: ['duesOpen', 'revenue', 'appointmentsToday']
    }
  },

  /* ============================ DƯỢC SỸ ============================ */
  'duoc-sy': {
    id: 'duoc-sy',
    label: 'Dược sỹ',
    short: 'Dược sỹ',
    tagline: 'Tồn kho và đơn đã kê — toàn bộ chỉ đọc.',
    mainTask: 'Mở app → Kho › Tồn kho → xem danh sách hết hàng (2 chạm)',
    count: { tabs: 3, roles: 7, screens: 7 },
    can: { editCustomer: false, createCustomer: false, book: false, collect: false, care: false, complaint: false, prescribe: false },
    tabs: [
      { id: 'trang-chu', label: 'Trang chủ', icon: 'home', root: 'S-10' },
      {
        id: 'kho', label: 'Kho', icon: 'box', root: 'S-13',
        subs: [
          { id: 'ton-kho', label: 'Tồn kho', href: '#S-13', root: 'S-13', screens: ['S-13'] },
          { id: 'don-thuoc', label: 'Đơn thuốc', href: '#S-34', root: 'S-34', screens: ['S-34'] }
        ]
      },
      {
        id: 'tai-khoan', label: 'Tài khoản', icon: 'user', root: 'S-60',
        subs: [{ id: 'tk', label: 'Tài khoản', href: '#S-60', root: 'S-60', screens: ['S-60', 'S-61', 'S-62', 'S-63'] }]
      }
    ],
    /* Link chéo S-34 → S-21e: mở frame S-21 ở tab Đơn thuốc, KHÔNG phải màn của role */
    cross: {
      'S-21': { dock: 'kho', back: '#S-34', tab: 'S-21e' }
    },
    home: {
      kpi: [
        { label: 'Hết hàng', unit: 'mặt hàng', href: '#S-13', source: 'inventory.het' },
        { label: 'Sắp hết hàng', unit: 'mặt hàng', href: '#S-13', source: 'inventory.sapHet' }
      ],
      quick: [
        { label: 'Tồn kho', href: '#S-13', icon: 'box' },
        { label: 'Đơn thuốc', href: '#S-34', icon: 'pill' }
      ],
      sections: ['inventory']
    }
  },

  /* ============================ MARKETING ============================ */
  'marketing': {
    id: 'marketing',
    label: 'Marketing',
    short: 'Marketing',
    tagline: 'Chăm sóc khách, khiếu nại và sinh nhật — khách hàng chỉ đọc.',
    mainTask: 'Mở app → CSKH › Việc → chạm 1 việc (2 chạm)',
    count: { tabs: 4, roles: 22, screens: 14 },
    can: { editCustomer: false, createCustomer: false, book: false, collect: false, care: true, complaint: true, prescribe: false },
    tabs: [
      { id: 'trang-chu', label: 'Trang chủ', icon: 'home', root: 'S-10' },
      {
        id: 'cskh', label: 'CSKH', icon: 'chat', root: 'S-40',
        subs: [
          { id: 'viec', label: 'Việc', href: '#S-40', root: 'S-40', screens: ['S-40', 'S-41'] },
          { id: 'khieu-nai', label: 'Khiếu nại', href: '#S-42', root: 'S-42', screens: ['S-42', 'S-43'] },
          { id: 'sau-dieu-tri', label: 'Sau điều trị', href: '#S-44', root: 'S-44', screens: ['S-44'] },
          { id: 'sinh-nhat', label: 'Sinh nhật', href: '#S-45', root: 'S-45', screens: ['S-45'] },
          { id: 'khong-den', label: 'Không đến', href: '#S-46', root: 'S-46', screens: ['S-46'] }
        ]
      },
      {
        id: 'khach-hang', label: 'Khách hàng', icon: 'users', root: 'S-20',
        subs: [{ id: 'ds-khach', label: 'Danh sách', href: '#S-20', root: 'S-20', screens: ['S-20', 'S-21'] }]
      },
      {
        id: 'tai-khoan', label: 'Tài khoản', icon: 'user', root: 'S-60',
        subs: [{ id: 'tk', label: 'Tài khoản', href: '#S-60', root: 'S-60', screens: ['S-60', 'S-61', 'S-62', 'S-63'] }]
      }
    ],
    home: {
      kpi: [
        { label: 'Khiếu nại chưa xử lý', unit: 'khiếu nại', href: '#S-42', source: 'complaints.open' },
        { label: 'Sinh nhật hôm nay', unit: 'khách', href: '#S-45', source: 'birthdays.today' }
      ],
      quick: [
        { label: 'Việc CSKH', href: '#S-40', icon: 'chat' },
        { label: 'Khiếu nại', href: '#S-42', icon: 'alert' },
        { label: 'Sinh nhật', href: '#S-45', icon: 'cake' },
        { label: 'Không đến', href: '#S-46', icon: 'cal' }
      ],
      sections: ['complaintsOpen', 'birthdays', 'careToday', 'noShow']
    }
  },

  /* ======================= ADMIN CHI NHÁNH ======================= */
  'admin': {
    id: 'admin',
    label: 'Admin chi nhánh',
    short: 'Admin',
    tagline: 'Nhìn toàn cảnh chi nhánh — mọi nghiệp vụ chỉ đọc (QĐ #5).',
    mainTask: 'Mở app → Vận hành › Khách hàng → chạm khách (2 chạm)',
    count: { tabs: 4, roles: 28, screens: 20 },
    can: { editCustomer: false, createCustomer: false, book: false, collect: false, care: false, complaint: false, prescribe: false },
    tabs: [
      { id: 'trang-chu', label: 'Trang chủ', icon: 'home', root: 'S-10' },
      {
        id: 'van-hanh', label: 'Vận hành', icon: 'grid', root: 'S-20',
        subs: [
          { id: 'ds-khach', label: 'Khách hàng', href: '#S-20', root: 'S-20', screens: ['S-20', 'S-21'] },
          { id: 'lich-hen', label: 'Lịch hẹn', href: '#S-23', root: 'S-23', screens: ['S-23', 'S-25'] },
          { id: 'can-thu', label: 'Cần thu', href: '#S-50', root: 'S-50', screens: ['S-50'] },
          { id: 'doanh-thu', label: 'Doanh thu', href: '#S-15', root: 'S-15', screens: ['S-15'] }
        ]
      },
      {
        id: 'cskh', label: 'CSKH', icon: 'chat', root: 'S-40',
        subs: [
          { id: 'viec', label: 'Việc', href: '#S-40', root: 'S-40', screens: ['S-40', 'S-41'] },
          { id: 'khieu-nai', label: 'Khiếu nại', href: '#S-42', root: 'S-42', screens: ['S-42', 'S-43'] },
          { id: 'sau-dieu-tri', label: 'Sau điều trị', href: '#S-44', root: 'S-44', screens: ['S-44'] },
          { id: 'sinh-nhat', label: 'Sinh nhật', href: '#S-45', root: 'S-45', screens: ['S-45'] },
          { id: 'khong-den', label: 'Không đến', href: '#S-46', root: 'S-46', screens: ['S-46'] }
        ]
      },
      {
        id: 'tai-khoan', label: 'Tài khoản', icon: 'user', root: 'S-60',
        subs: [{ id: 'tk', label: 'Tài khoản', href: '#S-60', root: 'S-60', screens: ['S-60', 'S-61', 'S-62', 'S-63', 'S-64'] }]
      }
    ],
    /* S-13 là màn CỦA role nhưng nằm ngoài tab: vào từ section trên S-10,
       không có tab active (không phải link chéo — vẫn đếm vào 20 màn). */
    outside: {
      'S-13': { dock: null, back: '#S-10' }
    },
    home: {
      kpi: [
        { label: 'Lịch hẹn hôm nay', unit: 'lượt', href: '#S-23', source: 'appointments.today' },
        { label: 'Việc CSKH hôm nay', unit: 'việc', href: '#S-40', source: 'care.today' },
        { label: 'Cảnh báo tồn kho', unit: 'mặt hàng', href: '#S-13', source: 'inventory.warn' },
        { label: 'Khiếu nại chưa xử lý', unit: 'khiếu nại', href: '#S-42', source: 'complaints.open' }
      ],
      quick: [
        { label: 'Khách hàng', href: '#S-20', icon: 'users' },
        { label: 'Lịch hẹn', href: '#S-23', icon: 'cal' },
        { label: 'Việc CSKH', href: '#S-40', icon: 'chat' },
        { label: 'Cần thu', href: '#S-50', icon: 'wallet' }
      ],
      sections: ['appointmentsToday', 'careToday', 'inventory', 'revenue']
    }
  }
};

window.ROLE_ORDER = ['bac-si', 'hotline', 'ke-toan', 'duoc-sy', 'marketing', 'admin'];

/* Danh sách mã màn của 1 role (tab + tab con + màn ngoài tab) — KHÔNG gồm frame
   mở bằng link chéo (link chéo không đếm vào số màn của role, sitemap §Quy ước). */
window.roleScreens = function (id) {
  var r = window.ROLES[id];
  if (!r) return [];
  var out = [];
  function add(code) { if (code && out.indexOf(code) < 0) out.push(code); }
  r.tabs.forEach(function (t) {
    add(t.root);
    (t.subs || []).forEach(function (s) {
      (s.screens || [s.root]).forEach(add);
    });
  });
  Object.keys(r.outside || {}).forEach(add);
  return out;
};

/* Frame mở bằng link chéo (S-21 của Dược sỹ…) — có render, nhưng không tính vào
   số màn thật của role. */
window.roleCross = function (id) {
  var r = window.ROLES[id];
  return r && r.cross ? Object.keys(r.cross) : [];
};

/* Toàn bộ mã cần render: màn của role + frame link chéo. */
window.roleAllScreens = function (id) {
  var out = window.roleScreens(id);
  window.roleCross(id).forEach(function (code) { if (out.indexOf(code) < 0) out.push(code); });
  return out;
};

/* ================= AUTH SHELL =================
   6 màn TRƯỚC PHIÊN, dùng chung cho cả 6 vai trò và KHÔNG tính vào số màn của
   role nào (sitemap §0: 6 auth + 129 dòng role = 135). Vì vậy khai báo riêng ở
   đây, không nhét vào `tabs` — `roleAllScreens` không trả về các mã này, nên
   89 màn nghiệp vụ và audit không đổi. */
window.AUTH_SCREENS = ['S-00', 'S-01', 'S-02', 'S-03', 'S-04', 'S-05'];


/* Màn thuộc tab nào / tab con nào — dùng để shell tự suy dock + subnav. */
window.roleLocate = function (id, code) {
  var r = window.ROLES[id];
  if (!r) return {};
  if (r.cross && r.cross[code]) return { cross: r.cross[code], tab: null, sub: null };
  if (r.outside && r.outside[code]) return { outside: r.outside[code], tab: null, sub: null };
  var found = null;
  r.tabs.forEach(function (t) {
    if (found) return;
    if (t.root === code) found = { tab: t, sub: (t.subs || [])[0] || null };
    (t.subs || []).forEach(function (s) {
      if (found) return;
      if (s.root === code) found = { tab: t, sub: s };
      else if ((s.screens || []).indexOf(code) >= 0) found = { tab: t, sub: s };
    });
  });
  return found || {};
};

