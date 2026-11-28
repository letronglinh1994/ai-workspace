/* Dữ liệu demo — GSV Staff App (6 vai trò) · phòng khám DA LIỄU / LÀM ĐẸP
   -----------------------------------------------------------------------------
   NGUỒN GIÁ TRỊ (truy vết đầy đủ ở ui/wireframe/DATA-SOURCES.md):
   · Trạng thái khám  → `research/web-system/enums.md` §Trạng thái khám
   · Mục khám         → 6 giá trị thật (Khám da liễu · Khám thẩm mỹ · Tái khám
                        (Không thu tiền) · Khám online · Khám làm tiếp liệu trình ·
                        Khám lại sau 7 ngày)
   · Loại lịch hẹn    → `Tư vấn` · `Điều trị`
   · Thời lượng       → 15/30/60/90/120 phút
   · Loại khiếu nại   → Dịch vụ · Nhân viên · Thuốc · Khác
   · Trạng thái KN    → Chưa xử lý · Đang xử lý · Đã xử lý
   · Trạng thái phiếu thu → Tạo mới · Hoàn thành · Nộp thiếu
   · Trạng thái tồn kho   → Hết hàng · Sắp hết hàng ; đơn vị thật: Gói · Hộp ;
                            nhóm thật: Thuốc · Mỹ phẩm
   · Chăm sóc        → loại `Chăm sóc` · `Điều trị` ; khoảng `1 ngày` · `7 ngày` · `1 tháng`
   · Chi nhánh        → `GSV` · `GSV`
   · Dịch vụ          → chỉ 2 giá trị thật: `Chăm sóc da` · `Làm đẹp`
   · Bác sĩ / KTV / Tele → Trần Văn Anh · Vũ Thanh Bình · Vũ Văn Hải · Đỗ Thị Huệ
   · Giới tính        → Nam · Nữ

   GIÁ TRỊ BỊA (web không có danh mục — đã ghi `[demo]`):
   `hang` · `nguon_kh` · tên liệu trình/gói · tên thuốc · tên hàng tồn kho ·
   đơn vị ngoài 2 giá trị thật (Tuýp/Lọ) · tên nhân viên của Kế toán / Dược sỹ /
   Marketing / Admin (Hotline · Bác sĩ · KTV · Tele là tên thật có trên web) ·
   phác đồ / chẩn đoán chi tiết.

   KHÔNG có khoá `status` cho lịch hẹn: web có cột `Trạng thái` nhưng 0 dòng,
   bộ trạng thái chưa xác định (Q-04) → giao diện không hiện badge lịch hẹn.
   S-15 (doanh thu) và S-64 (hoa hồng) chưa có thực thể → KHÔNG có số trong file này.
   Toàn bộ tên/SĐT là dữ liệu giả, không phải khách thật.
   -------------------------------------------------------------------------- */

window.GSV = {
  today: { label: 'Thứ Năm, 27/11/2026', short: '27/11', branch: 'GSV Hà Đông, Hà Nội' },

  /* Nhân viên đăng nhập theo vai trò — `?role=` quyết định dùng object nào.
     `match_name` = tên không kèm chức danh, dùng để so với cột `Bác sĩ` của lịch hẹn. */
  staffByRole: {
    'bac-si': {
      code: 'NV-0142', full_name: 'BS CK1 Trần Văn Anh', display_name: 'BS Trần Văn Anh',
      match_name: 'Trần Văn Anh', username: 'travan.anh', role: 'Bác sĩ',
      branch: 'GSV Hà Đông, Hà Nội', phone: '0901 234 567'
    },
    'hotline': {
      code: 'NV-0087', full_name: 'Đỗ Thị Huệ', display_name: 'Đỗ Thị Huệ',
      match_name: 'Đỗ Thị Huệ', username: 'dothi.hue', role: 'Hotline / Lễ tân',
      branch: 'GSV Hà Đông, Hà Nội', phone: '0908 112 334'
    },
    'ke-toan': {
      code: '[demo] NV-0204', full_name: '[demo] Nguyễn Thu Trang', display_name: '[demo] Nguyễn Thu Trang',
      match_name: '[demo] Nguyễn Thu Trang', username: 'nguyenthu.trang', role: 'Kế toán',
      branch: 'GSV Hà Đông, Hà Nội', phone: '0913 556 778'
    },
    'duoc-sy': {
      code: '[demo] NV-0119', full_name: '[demo] Lê Hoàng Yến', display_name: '[demo] Lê Hoàng Yến',
      match_name: '[demo] Lê Hoàng Yến', username: 'lehoang.yen', role: 'Dược sỹ',
      branch: 'GSV Hà Đông, Hà Nội', phone: '0932 447 190'
    },
    'marketing': {
      code: '[demo] NV-0166', full_name: '[demo] Phan Minh Khoa', display_name: '[demo] Phan Minh Khoa',
      match_name: '[demo] Phan Minh Khoa', username: 'phanminh.khoa', role: 'Marketing',
      branch: 'GSV Hà Đông, Hà Nội', phone: '0977 310 542'
    },
    'admin': {
      code: '[demo] NV-0003', full_name: '[demo] Trần Quốc Việt', display_name: '[demo] Trần Quốc Việt',
      match_name: '[demo] Trần Quốc Việt', username: 'tranquoc.viet', role: 'Admin chi nhánh',
      branch: 'GSV Hà Đông, Hà Nội', phone: '0901 002 003'
    }
  },

  /* Alias cũ (Bác sĩ) — app.js ghi đè theo role đang mở. */
  staff: null,

  /* Nguồn: form khách hàng (forms.md §1) — Họ tên* · Điện thoại · Ngày sinh ·
     Giới tính · Chi nhánh · Tỉnh/Thành phố · Xã/Phường · Địa chỉ */
  customers: [
    {
      id: 'c1', ma_kh: 'KH-10248', full_name: 'Nguyễn Thị Hồng', phone: '0912 345 678',
      dob: '12/03/1978', age: 48, gender: 'Nữ', branch: 'GSV Hà Đông, Hà Nội',
      tinh: 'Thành phố Hồ Chí Minh', address: '12 Nguyễn Trãi, P. Bến Thành, Q.1',
      hang: '[demo] Kim cương', nguon_kh: '[demo] Khách tự đến',
      care_staff: 'Đỗ Thị Huệ', created_at: '14/02/2023',
      allergy: 'Lidocaine', background: 'Đang dùng thuốc chống đông (Aspirin)',
      concern: 'Nám má hai bên, sạm sau sinh'
    },
    {
      id: 'c2', ma_kh: 'KH-10251', full_name: 'Lê Quốc Bảo', phone: '0987 654 321',
      dob: '07/09/1991', age: 35, gender: 'Nam', branch: 'GSV Hà Đông, Hà Nội',
      tinh: 'Thành phố Hồ Chí Minh', address: '45 Cách Mạng Tháng 8, Q.3',
      hang: '[demo] Vàng', nguon_kh: '[demo] Hotline',
      care_staff: 'Đỗ Thị Huệ', created_at: '02/06/2024',
      allergy: '', background: 'Không có bệnh nền',
      concern: 'Mụn viêm vùng hàm, sẹo mụn cũ'
    },
    {
      id: 'c3', ma_kh: 'KH-10260', full_name: 'Phạm Thu Hà', phone: '0903 112 233',
      dob: '21/11/1985', age: 41, gender: 'Nữ', branch: 'GSV Hà Đông, Hà Nội',
      tinh: 'Thành phố Hà Nội', address: '88 Lý Tự Trọng, Q.1',
      hang: '[demo] Bạc', nguon_kh: '[demo] Giới thiệu',
      care_staff: 'Đỗ Thị Huệ', created_at: '19/09/2024',
      allergy: '', background: 'Da nhạy cảm, dễ kích ứng',
      concern: 'Nếp nhăn động vùng trán, chảy xệ nhẹ'
    },
    {
      id: 'c4', ma_kh: 'KH-10266', full_name: 'Vũ Đình Nam', phone: '0938 445 566',
      dob: '30/06/1969', age: 57, gender: 'Nam', branch: 'GSV Hà Đông, Hà Nội',
      tinh: 'Thành phố Hồ Chí Minh', address: '102 Điện Biên Phủ, Q.3',
      hang: '[demo] Kim cương', nguon_kh: '[demo] Khách tự đến',
      care_staff: 'Đỗ Thị Huệ', created_at: '05/01/2022',
      allergy: 'Aspirin', background: 'Tăng huyết áp — đang dùng thuốc chống đông',
      concern: 'Rụng tóc vùng đỉnh'
    },
    {
      id: 'c5', ma_kh: 'KH-10270', full_name: 'Đỗ Minh Châu', phone: '0977 889 900',
      dob: '27/11/1994', age: 32, gender: 'Nữ', branch: 'GSV Hà Đông, Hà Nội',
      tinh: 'Thành phố Đà Nẵng', address: '27 Pasteur, Q.1',
      hang: '[demo] Bạc', nguon_kh: '[demo] Hotline',
      care_staff: 'Đỗ Thị Huệ', created_at: '11/03/2025',
      allergy: '', background: 'Đang mang thai 12 tuần',
      concern: 'Da xỉn màu, muốn chăm sóc da an toàn'
    },
    {
      id: 'c6', ma_kh: 'KH-10274', full_name: 'Hoàng Anh Tuấn', phone: '0966 223 344',
      dob: '17/08/1988', age: 38, gender: 'Nam', branch: 'GSV Hà Đông, Hà Nội',
      tinh: 'Thành phố Hồ Chí Minh', address: '5 Nguyễn Thị Minh Khai, Q.1',
      hang: '[demo] Vàng', nguon_kh: '[demo] Giới thiệu',
      care_staff: 'Đỗ Thị Huệ', created_at: '23/07/2025',
      allergy: '', background: 'Sẹo rỗ sau mụn nhiều năm',
      concern: 'Sẹo rỗ gò má, lỗ chân lông to'
    },
    {
      id: 'c7', ma_kh: 'KH-10281', full_name: 'Nguyễn Bích Trâm', phone: '0945 671 223',
      dob: '09/12/1996', age: 29, gender: 'Nữ', branch: 'GSV Hà Đông, Hà Nội',
      tinh: 'Thành phố Hồ Chí Minh', address: '31 Võ Văn Tần, Q.3',
      hang: '[demo] Mới', nguon_kh: '[demo] Khách tự đến',
      care_staff: 'Đỗ Thị Huệ', created_at: '20/11/2026',
      allergy: '', background: 'Chưa ghi nhận',
      concern: 'Khách mới — tư vấn liệu trình trẻ hoá'
    },
    {
      id: 'c8', ma_kh: 'KH-10285', full_name: 'Trần Mỹ Duyên', phone: '0918 224 466',
      dob: '29/11/1990', age: 35, gender: 'Nữ', branch: 'GSV Hà Đông, Hà Nội',
      tinh: 'Thành phố Hồ Chí Minh', address: '19 Trần Hưng Đạo, Q.5',
      hang: '[demo] Mới', nguon_kh: '[demo] Hotline',
      care_staff: 'Đỗ Thị Huệ', created_at: '22/11/2026',
      allergy: '', background: 'Chưa ghi nhận',
      concern: 'Tư vấn chăm sóc da mụn'
    },
    {
      id: 'c9', ma_kh: 'KH-10286', full_name: 'Nguyễn Hải Đăng', phone: '0909 771 235',
      dob: '26/11/1982', age: 44, gender: 'Nam', branch: 'GSV Hà Đông, Hà Nội',
      tinh: 'Thành phố Hồ Chí Minh', address: '64 Nguyễn Văn Cừ, Q.5',
      hang: '[demo] Bạc', nguon_kh: '[demo] Giới thiệu',
      care_staff: 'Đỗ Thị Huệ', created_at: '18/11/2026',
      allergy: 'Cefalexin', background: 'Viêm da cơ địa',
      concern: 'Viêm da cơ địa tái phát vùng tay'
    }
  ],

  /* S-23 — lịch hẹn khách đã đặt (nguồn: khách tự đặt / Hotline), lọc bác sĩ + ngày.
     `type` ∈ {Tư vấn, Điều trị} · `service` ∈ {Chăm sóc da, Làm đẹp} — enum thật.
     `doctor`/`ktv`/`tele` — danh mục thật của form lịch hẹn (forms.md §2).
     KHÔNG có trạng thái: web 0 dòng nên chưa biết bộ giá trị (Q-04). */
  appointments: [
    { id: 'a1', date: '27/11', time: '08:30', duration: '60 phút', customer: 'c1', type: 'Điều trị', service: 'Chăm sóc da', doctor: 'Trần Văn Anh', ktv: 'Vũ Văn Hải', tele: 'Đỗ Thị Huệ', note: 'Liệu trình trị nám — buổi 3/6' },
    { id: 'a2', date: '27/11', time: '09:30', duration: '30 phút', customer: 'c2', type: 'Tư vấn', service: 'Làm đẹp', doctor: 'Trần Văn Anh', ktv: 'Vũ Văn Hải', tele: 'Đỗ Thị Huệ', note: 'Tư vấn liệu trình mụn' },
    { id: 'a3', date: '27/11', time: '10:30', duration: '90 phút', customer: 'c4', type: 'Điều trị', service: 'Chăm sóc da', doctor: 'Trần Văn Anh', ktv: 'Vũ Văn Hải', tele: 'Đỗ Thị Huệ', note: 'Điều trị rụng tóc — buổi 2/8' },
    { id: 'a4', date: '27/11', time: '14:00', duration: '60 phút', customer: 'c5', type: 'Tư vấn', service: 'Chăm sóc da', doctor: 'Trần Văn Anh', ktv: 'Vũ Văn Hải', tele: 'Đỗ Thị Huệ', note: 'Khách đang mang thai — tư vấn an toàn' },
    { id: 'a5', date: '27/11', time: '15:30', duration: '120 phút', customer: 'c6', type: 'Điều trị', service: 'Làm đẹp', doctor: 'Trần Văn Anh', ktv: 'Vũ Văn Hải', tele: 'Đỗ Thị Huệ', note: 'Laser sẹo rỗ — buổi 1/5' },
    { id: 'a6', date: '28/11', time: '09:00', duration: '30 phút', customer: 'c7', type: 'Tư vấn', service: 'Làm đẹp', doctor: 'Vũ Thanh Bình', ktv: 'Vũ Văn Hải', tele: 'Đỗ Thị Huệ', note: 'Khách mới' }
  ],

  /* S-30 — ca khám theo ngày của bác sĩ đăng nhập.
     `status` ∈ {Chưa thực hiện, Đã thực hiện, Hủy bỏ} — enum thật của web.
     `muc_kham` = enum `Mục khám` (6 giá trị). */
  exams: [
    { stt: 12, customer: 'c1', muc_kham: 'Khám làm tiếp liệu trình', status: 'Chưa thực hiện', total: 890000, paid: 890000, ma_kham: 'PK-2711-012', time: '08:30', note: 'Liệu trình trị nám — buổi 3/6' },
    { stt: 13, customer: 'c2', muc_kham: 'Khám da liễu', status: 'Chưa thực hiện', total: 350000, paid: 0, ma_kham: 'PK-2711-013', time: '09:30', note: 'Mụn viêm vùng hàm, sẹo mụn cũ' },
    { stt: 14, customer: 'c4', muc_kham: 'Tái khám (Không thu tiền)', status: 'Chưa thực hiện', total: 0, paid: 0, ma_kham: 'PK-2711-014', time: '10:30', note: 'Theo dõi rụng tóc sau buổi 2' },
    { stt: 15, customer: 'c5', muc_kham: 'Khám thẩm mỹ', status: 'Chưa thực hiện', total: 500000, paid: 0, ma_kham: 'PK-2711-015', time: '14:00', note: 'Đang mang thai 12 tuần — tư vấn an toàn' },
    { stt: 9, customer: 'c6', muc_kham: 'Khám thẩm mỹ', status: 'Chưa thực hiện', total: 2500000, paid: 2500000, ma_kham: 'PK-2711-009', time: '07:45', note: 'Laser sẹo rỗ — buổi 1/5' },
    {
      stt: 1, customer: 'c3', muc_kham: 'Khám da liễu', status: 'Đã thực hiện', total: 450000, paid: 450000, ma_kham: 'PK-2711-001', time: '07:00',
      note: 'Tái khám nếp nhăn vùng trán',
      chan_doan: 'Nếp nhăn động vùng trán — da khô nhẹ',
      ket_luan: 'Đã tiêm botulinum 20U vùng trán. Hẹn tái khám sau 2 tuần.'
    },
    {
      stt: 2, customer: 'c7', muc_kham: 'Khám lại sau 7 ngày', status: 'Đã thực hiện', total: 0, paid: 0, ma_kham: 'PK-2711-002', time: '07:15',
      note: 'Khách mới — tư vấn liệu trình trẻ hoá',
      chan_doan: 'Da khô mất nước, hàng rào da suy yếu',
      ket_luan: 'Chỉ định liệu trình phục hồi hàng rào da 3 buổi. Hẹn buổi 1 sau 3 ngày.'
    },
    { stt: 3, customer: 'c2', muc_kham: 'Khám online', status: 'Hủy bỏ', total: 200000, paid: 0, ma_kham: 'PK-2711-003', time: '07:30', note: 'Khách báo bận, hẹn lại qua Hotline' }
  ],

  /* S-34 — đơn đã kê trong ngày */
  prescriptions: [
    { ma_don: 'DT-2711-004', date: '27/11/2026', customer: 'c3', item_count: 3, chan_doan: 'Nếp nhăn động vùng trán — sau botulinum' },
    { ma_don: 'DT-2711-003', date: '27/11/2026', customer: 'c7', item_count: 2, chan_doan: 'Da khô mất nước — phục hồi hàng rào da' },
    { ma_don: 'DT-2611-011', date: '26/11/2026', customer: 'c1', item_count: 4, chan_doan: 'Tăng sắc tố sau viêm — nám má' }
  ],

  /* S-32 — dòng thuốc đang kê (thuốc bôi / mỹ phẩm điều trị) [demo] */
  drugLines: [
    { drug: 'Kem chống nắng SPF50+', unit: 'Tuýp', qty: 1, price: 320000, dosage: '1 lần/ngày', usage: 'Sáng, thoa lại sau 3 giờ' },
    { drug: 'Tretinoin 0.025%', unit: 'Tuýp', qty: 1, price: 180000, dosage: '1 lần/ngày', usage: 'Tối, lượng hạt đậu' },
    { drug: 'Hydroquinone 4%', unit: 'Tuýp', qty: 1, price: 150000, dosage: '1 lần/ngày', usage: 'Tối, chỉ vùng nám' }
  ],
  drugs: [
    { drug: 'Azelaic acid 20%', unit: 'Tuýp', price: 210000, dosage: '2 lần/ngày', usage: 'Sáng và tối, vùng mụn' },
    { drug: 'Clindamycin 1%', unit: 'Lọ', price: 120000, dosage: '2 lần/ngày', usage: 'Sáng và tối, chấm điểm' },
    { drug: 'Minoxidil 5%', unit: 'Lọ', price: 260000, dosage: '2 lần/ngày', usage: 'Sáng và tối, da đầu khô' },
    { drug: 'Vitamin C 15%', unit: 'Lọ', price: 240000, dosage: '1 lần/ngày', usage: 'Sáng, trước chống nắng' }
  ],

  /* S-21b — lịch sử lịch hẹn của 1 khách (không có trạng thái — xem ghi chú đầu file) */
  appointmentHistory: [
    { customer: 'c1', date: '27/11/2026', time: '08:30', duration: '60 phút', type: 'Điều trị', service: 'Chăm sóc da', note: 'Liệu trình trị nám — buổi 3/6' },
    { customer: 'c1', date: '31/08/2026', time: '09:15', duration: '60 phút', type: 'Điều trị', service: 'Chăm sóc da', note: 'Liệu trình trị nám — buổi 2/6' },
    { customer: 'c1', date: '02/05/2026', time: '14:00', duration: '30 phút', type: 'Tư vấn', service: 'Làm đẹp', note: 'Tư vấn liệu trình' },
    { customer: 'c2', date: '27/11/2026', time: '09:30', duration: '30 phút', type: 'Tư vấn', service: 'Làm đẹp', note: 'Tư vấn liệu trình mụn' },
    { customer: 'c3', date: '27/11/2026', time: '07:00', duration: '30 phút', type: 'Điều trị', service: 'Làm đẹp', note: 'Tiêm botulinum vùng trán' },
    { customer: 'c5', date: '27/11/2026', time: '14:00', duration: '60 phút', type: 'Tư vấn', service: 'Chăm sóc da', note: 'Khách đang mang thai — tư vấn an toàn' },
    { customer: 'c6', date: '27/11/2026', time: '15:30', duration: '120 phút', type: 'Điều trị', service: 'Làm đẹp', note: 'Laser sẹo rỗ — buổi 1/5' },
    { customer: 'c7', date: '27/11/2026', time: '07:15', duration: '30 phút', type: 'Tư vấn', service: 'Làm đẹp', note: 'Khách mới — tư vấn liệu trình trẻ hoá' }
  ],

  /* S-21d — lịch sử ca khám */
  /* `doctor` = cột `Bác sĩ` của /examination (screens.json: tableHeaders index 5). */
  examHistory: [
    { customer: 'c1', ma_kham: 'PK-2708-041', date: '31/08/2026', muc_kham: 'Khám làm tiếp liệu trình', chan_doan: 'Tăng sắc tố sau viêm — nám má', doctor: 'Trần Văn Anh', total: 890000, status: 'Đã thực hiện' },
    { customer: 'c1', ma_kham: 'PK-2602-018', date: '12/02/2026', muc_kham: 'Khám da liễu', chan_doan: 'Rối loạn sắc tố — chỉ định liệu trình 6 buổi', doctor: 'Trần Văn Anh', total: 350000, status: 'Đã thực hiện' },
    { customer: 'c2', ma_kham: 'PK-2709-022', date: '05/09/2026', muc_kham: 'Khám da liễu', chan_doan: 'Mụn viêm mức độ trung bình vùng hàm', doctor: 'Trần Văn Anh', total: 350000, status: 'Đã thực hiện' },
    { customer: 'c3', ma_kham: 'PK-2711-001', date: '27/11/2026', muc_kham: 'Khám da liễu', chan_doan: 'Nếp nhăn động vùng trán — da khô nhẹ', doctor: 'Trần Văn Anh', total: 450000, status: 'Đã thực hiện' },
    { customer: 'c7', ma_kham: 'PK-2711-002', date: '27/11/2026', muc_kham: 'Khám lại sau 7 ngày', chan_doan: 'Da khô mất nước, hàng rào da suy yếu', doctor: 'Trần Văn Anh', total: 0, status: 'Đã thực hiện' }
  ],

  /* S-21c — gói dịch vụ / liệu trình [demo: BA để "Một phần", web chỉ có đơn vị `Gói`] */
  packages: [
    { customer: 'c1', service: 'Liệu trình trị nám 6 buổi', type: 'Gói', total: 6, used: 2, remaining: 4, valid_to: '31/05/2027', status: 'Đang hiệu lực' },
    { customer: 'c6', service: 'Liệu trình laser sẹo rỗ 5 buổi', type: 'Gói', total: 5, used: 0, remaining: 5, valid_to: '31/12/2027', status: 'Đang hiệu lực' }
  ],

  /* S-21e — đơn thuốc của khách */
  customerPrescriptions: [
    { customer: 'c1', ma_don: 'DT-2611-011', date: '26/11/2026', item_count: 4, chan_doan: 'Tăng sắc tố sau viêm — nám má' },
    { customer: 'c1', ma_don: 'DT-3108-006', date: '31/08/2026', item_count: 2, chan_doan: 'Da khô mất nước' },
    { customer: 'c2', ma_don: 'DT-2709-009', date: '05/09/2026', item_count: 3, chan_doan: 'Mụn viêm vùng hàm' },
    { customer: 'c3', ma_don: 'DT-2711-004', date: '27/11/2026', item_count: 3, chan_doan: 'Nếp nhăn động vùng trán — sau botulinum' },
    { customer: 'c6', ma_don: 'DT-2711-008', date: '27/11/2026', item_count: 3, chan_doan: 'Sẹo rỗ sau laser — phục hồi da' },
    { customer: 'c7', ma_don: 'DT-2711-003', date: '27/11/2026', item_count: 2, chan_doan: 'Da khô mất nước — phục hồi hàng rào da' }
  ],

  /* S-21f — phiếu thu. `status` ∈ {Tạo mới, Hoàn thành, Nộp thiếu} — enum thật */
  invoices: [
    { customer: 'c1', ma_phieu: 'PT-2711-021', created_at: '27/11/2026', total: 890000, paid: 890000, remaining: 0, status: 'Hoàn thành' },
    { customer: 'c1', ma_phieu: 'PT-3108-104', created_at: '31/08/2026', total: 2500000, paid: 1500000, remaining: 1000000, status: 'Nộp thiếu' },
    { customer: 'c3', ma_phieu: 'PT-2711-019', created_at: '27/11/2026', total: 450000, paid: 450000, remaining: 0, status: 'Hoàn thành' },
    { customer: 'c6', ma_phieu: 'PT-2711-016', created_at: '27/11/2026', total: 2500000, paid: 0, remaining: 2500000, status: 'Tạo mới' }
  ],

  /* S-50 — dòng chờ thu. Nguồn cột: `/fin-pending` (screen-inventory §6).
     `Loại` của phiếu thu: web 0 dòng → chưa xác định, không hiển thị.
     Mỗi dòng = 1 dòng hàng (Tên hàng · ĐVT · SL · Đơn giá · Thành tiền · CK ·
     Phải thu · Đã thu · Còn lại). */
  dues: [
    { id: 'd1', customer: 'c6', ma: 'PT-2711-016', ten_hang: '[demo] Laser sẹo rỗ — buổi 1/5', dvt: 'Gói', sl: 1, don_gia: 2500000, ck: 0, phai_thu: 2500000, da_thu: 0, con_lai: 2500000, nv_tu_van: 'Đỗ Thị Huệ', nv_ho_tro: 'Vũ Văn Hải' },
    { id: 'd2', customer: 'c2', ma: 'PK-2711-013', ten_hang: 'Khám da liễu', dvt: 'Gói', sl: 1, don_gia: 350000, ck: 0, phai_thu: 350000, da_thu: 0, con_lai: 350000, nv_tu_van: 'Đỗ Thị Huệ', nv_ho_tro: 'Trần Văn Anh' },
    { id: 'd3', customer: 'c1', ma: 'PT-3108-104', ten_hang: '[demo] Liệu trình trị nám 6 buổi', dvt: 'Gói', sl: 1, don_gia: 2500000, ck: 0, phai_thu: 2500000, da_thu: 1500000, con_lai: 1000000, nv_tu_van: 'Đỗ Thị Huệ', nv_ho_tro: 'Trần Văn Anh' },
    { id: 'd4', customer: 'c5', ma: 'PK-2711-015', ten_hang: 'Khám thẩm mỹ', dvt: 'Gói', sl: 1, don_gia: 500000, ck: 0, phai_thu: 500000, da_thu: 200000, con_lai: 300000, nv_tu_van: 'Đỗ Thị Huệ', nv_ho_tro: 'Vũ Văn Hải' },
    { id: 'd5', customer: 'c7', ma: 'PT-2711-024', ten_hang: '[demo] Kem phục hồi hàng rào da', dvt: 'Hộp', sl: 1, don_gia: 450000, ck: 0, phai_thu: 450000, da_thu: 0, con_lai: 450000, nv_tu_van: 'Đỗ Thị Huệ', nv_ho_tro: 'Vũ Văn Hải' }
  ],

  /* S-13 — cảnh báo tồn kho. Nguồn: dashboard `/home` + `/inv-out-of-stock` (chưa khảo sát).
     Chỉ có: tên hàng · mã · đơn vị · nhóm · trạng thái (Hết hàng / Sắp hết hàng).
     Số tồn thực tế chưa khảo sát (XĐ-25) → không hiển thị.
     `dvt` ngoài 2 giá trị thật (Gói · Hộp) và tên hàng là [demo]. */
  inventory: [
    { ten: '[demo] Kem chống nắng Skinpro SPF50+', ma: 'MP-0021', dvt: 'Hộp', nhom: 'Mỹ phẩm', status: 'Hết hàng' },
    { ten: '[demo] Sữa rửa mặt Cetaphil Gentle', ma: 'MP-0014', dvt: 'Hộp', nhom: 'Mỹ phẩm', status: 'Hết hàng' },
    { ten: '[demo] Tretinoin 0.025% 15g', ma: 'TH-0102', dvt: '[demo] Tuýp', nhom: 'Thuốc', status: 'Hết hàng' },
    { ten: '[demo] Hydroquinone 4% 15g', ma: 'TH-0103', dvt: '[demo] Tuýp', nhom: 'Thuốc', status: 'Hết hàng' },
    { ten: '[demo] Azelaic acid 20% 30g', ma: 'TH-0111', dvt: '[demo] Tuýp', nhom: 'Thuốc', status: 'Hết hàng' },
    { ten: '[demo] Clindamycin 1% 30ml', ma: 'TH-0117', dvt: '[demo] Lọ', nhom: 'Thuốc', status: 'Hết hàng' },
    { ten: '[demo] Minoxidil 5% 60ml', ma: 'TH-0124', dvt: '[demo] Lọ', nhom: 'Thuốc', status: 'Hết hàng' },
    { ten: '[demo] Serum Vitamin C 15%', ma: 'MP-0033', dvt: '[demo] Lọ', nhom: 'Mỹ phẩm', status: 'Hết hàng' },
    { ten: '[demo] Kem dưỡng phục hồi B5', ma: 'MP-0041', dvt: 'Hộp', nhom: 'Mỹ phẩm', status: 'Hết hàng' },
    { ten: '[demo] Mặt nạ HA cấp ẩm', ma: 'MP-0047', dvt: 'Gói', nhom: 'Mỹ phẩm', status: 'Hết hàng' },
    { ten: '[demo] Botulinum 100U', ma: 'TH-0150', dvt: '[demo] Lọ', nhom: 'Thuốc', status: 'Hết hàng' },
    { ten: '[demo] Filler HA 1ml', ma: 'TH-0156', dvt: 'Hộp', nhom: 'Thuốc', status: 'Hết hàng' },
    { ten: '[demo] Kem chống nắng Skinpro SPF30', ma: 'MP-0019', dvt: 'Hộp', nhom: 'Mỹ phẩm', status: 'Sắp hết hàng' },
    { ten: '[demo] Dung dịch sát khuẩn da', ma: 'MP-0052', dvt: '[demo] Lọ', nhom: 'Mỹ phẩm', status: 'Sắp hết hàng' }
  ],

  /* S-40 — worklist 5 loại việc (gộp 5 danh sách rời của web: modules.md §M-S5).
     Nguồn cột mẫu: `/customer-care/reminder` (screen-inventory §9, 18 cột).
     `due` là ngày cần xử lý; nhóm Quá hạn / Hôm nay suy ra từ `due` so với hôm nay.
     Trạng thái việc chăm sóc: web có cột nhưng 0 dòng → không đặt enum, không badge. */
  careTypes: ['Nhắc hẹn', 'Chăm sóc sau điều trị', 'Khách hẹn không đến', 'Sinh nhật', 'Khiếu nại'],
  careWorklist: [
    { id: 'w1', loai: 'Nhắc hẹn', customer: 'c1', due: '27/11/2026', time: '08:30', handler: 'Đỗ Thị Huệ', note: 'Nhắc buổi trị nám 3/6 lúc 08:30' },
    { id: 'w2', loai: 'Nhắc hẹn', customer: 'c4', due: '26/11/2026', time: '10:30', handler: 'Đỗ Thị Huệ', note: 'Nhắc tái khám rụng tóc' },
    { id: 'w3', loai: 'Chăm sóc sau điều trị', customer: 'c6', due: '27/11/2026', time: '', handler: 'Đỗ Thị Huệ', note: 'Gọi hỏi tình trạng sau laser 1 ngày' },
    { id: 'w4', loai: 'Chăm sóc sau điều trị', customer: 'c3', due: '26/11/2026', time: '', handler: 'Đỗ Thị Huệ', note: 'Hỏi phản ứng sau tiêm botulinum' },
    { id: 'w5', loai: 'Khách hẹn không đến', customer: 'c2', due: '25/11/2026', time: '09:30', handler: 'Đỗ Thị Huệ', note: 'Khách báo bận, hẹn lại qua Hotline' },
    { id: 'w6', loai: 'Sinh nhật', customer: 'c5', due: '27/11/2026', time: '', handler: 'Đỗ Thị Huệ', note: 'Chúc mừng sinh nhật, tặng voucher chăm sóc' },
    { id: 'w7', loai: 'Khiếu nại', customer: 'c1', due: '27/11/2026', time: '', handler: 'Đỗ Thị Huệ', note: 'Phản hồi khiếu nại chờ lấy thuốc' },
    { id: 'w8', loai: 'Khiếu nại', customer: 'c6', due: '24/11/2026', time: '', handler: 'Đỗ Thị Huệ', note: 'Xác nhận khách đã hài lòng sau xử lý' }
  ],

  /* S-44 — chăm sóc sau điều trị. Nguồn `/care` (screen-inventory §10).
     `loai` ∈ {Chăm sóc, Điều trị} — enum thật; `treatment_date` = ngày điều trị. */
  afterCare: [
    { customer: 'c6', loai: 'Chăm sóc', treatment_date: '27/11/2026', service: 'Làm đẹp', note: 'Sau laser sẹo rỗ — buổi 1/5' },
    { customer: 'c3', loai: 'Chăm sóc', treatment_date: '27/11/2026', service: 'Chăm sóc da', note: 'Sau tiêm botulinum vùng trán' },
    { customer: 'c1', loai: 'Điều trị', treatment_date: '27/11/2026', service: 'Chăm sóc da', note: 'Buổi trị nám 3/6' },
    { customer: 'c6', loai: 'Chăm sóc', treatment_date: '22/11/2026', service: 'Làm đẹp', note: 'Sau laser buổi trước — kiểm tra phục hồi' },
    { customer: 'c2', loai: 'Điều trị', treatment_date: '05/09/2026', service: 'Chăm sóc da', note: 'Theo dõi mụn viêm sau liệu trình' }
  ],

  /* S-46 — khách hẹn không đến. Nguồn `/customer-care/missed-appointment`
     (screen-inventory §11, 18 cột giống Nhắc hẹn). Nguồn dữ liệu "không đến"
     còn `[?]` Q-49 → chỉ dựng các cột đọc được từ danh sách mẫu. */
  noShows: [
    { customer: 'c2', date: '25/11/2026', time: '09:30', type: 'Tư vấn', service: 'Làm đẹp', handler: 'Đỗ Thị Huệ', note: 'Khách báo bận, hẹn lại qua Hotline' },
    { customer: 'c6', date: '24/11/2026', time: '15:30', type: 'Điều trị', service: 'Làm đẹp', handler: 'Đỗ Thị Huệ', note: 'Không đến, gọi 2 lần không nghe máy' }
  ],

  /* S-21h / S-42 / S-43 — khiếu nại. Nguồn `/complain` (screen-inventory §13):
     `#`, Trạng thái, Khách hàng, Mã KH, Điện thoại, Giới tính, Loại,
     Nội dung khiếu nại, Nội dung xử lý, Ngày xử lý, Người xử lý. */
  complaints: [
    {
      id: 'k1', customer: 'c1', loai: 'Dịch vụ', status: 'Đang xử lý',
      content: 'Chờ lấy thuốc quá lâu vào giờ cao điểm',
      process_content: 'Đã xin lỗi khách, bố trí thêm 1 quầy cấp thuốc giờ cao điểm. Hẹn phản hồi trước 28/11.',
      process_date: '20/11/2026', handler: 'Đỗ Thị Huệ'
    },
    {
      id: 'k2', customer: 'c6', loai: 'Nhân viên', status: 'Đã xử lý',
      content: 'KTV chưa dặn kỹ chăm sóc sau laser',
      process_content: 'Đã nhắc KTV, bổ sung checklist dặn dò sau điều trị. Khách xác nhận hài lòng.',
      process_date: '24/11/2026', handler: 'Đỗ Thị Huệ'
    },
    {
      id: 'k3', customer: 'c3', loai: 'Thuốc', status: 'Chưa xử lý',
      content: 'Kem bôi bị kích ứng, đỏ vùng má',
      process_content: '', process_date: '', handler: ''
    },
    {
      id: 'k4', customer: 'c5', loai: 'Khác', status: 'Chưa xử lý',
      content: 'Muốn đổi giờ hẹn nhưng tổng đài không nghe máy',
      process_content: '', process_date: '', handler: ''
    }
  ],
  complaintTypes: ['Dịch vụ', 'Nhân viên', 'Thuốc', 'Khác'],
  complaintStatuses: ['Chưa xử lý', 'Đang xử lý', 'Đã xử lý'],

  /* S-22 — danh mục Tỉnh/Thành phố lấy từ enums.md (34 đơn vị sau sáp nhập). */
  provinces: [
    'Thành phố Hà Nội', 'Tỉnh Cao Bằng', 'Tuyên Quang', 'Điện Biên', 'Lai Châu', 'Sơn La',
    'Lào Cai', 'Thái Nguyên', 'Lạng Sơn', 'Quảng Ninh', 'Bắc Ninh', 'Phú Thọ', 'Hải Phòng',
    'Hưng Yên', 'Ninh Bình', 'Thanh Hóa', 'Nghệ An', 'Hà Tĩnh', 'Quảng Trị', 'Huế',
    'Đà Nẵng', 'Quảng Ngãi', 'Gia Lai', 'Khánh Hòa', 'Đắk Lắk', 'Lâm Đồng', 'Đồng Nai',
    'TP Hồ Chí Minh', 'Tây Ninh', 'Đồng Tháp', 'Vĩnh Long', 'An Giang', 'Cần Thơ', 'Cà Mau'
  ],

  /* S-21h — việc chăm sóc đã giao cho từng khách (dùng cho tab CSKH của hồ sơ) */
  careTasks: [
    { customer: 'c6', loai: 'Chăm sóc', care_date: '29/11/2026', handler: 'Đỗ Thị Huệ', note: 'Gọi hỏi tình trạng sau laser 2 ngày' },
    { customer: 'c1', loai: 'Chăm sóc', care_date: '02/12/2026', handler: 'Đỗ Thị Huệ', note: 'Nhắc buổi trị nám 4/6' }
  ],

  /* S-62 — cài đặt thông báo push Staff */
  notificationSettings: [
    { key: 'care', label: 'Việc chăm sóc đến hạn', on: true },
    { key: 'complaint', label: 'Khiếu nại mới', on: true },
    { key: 'appointment', label: 'Lịch hẹn sắp tới', on: true },
    { key: 'stock', label: 'Cảnh báo tồn kho (Thuốc · Mỹ phẩm)', on: false }
  ]
};

/* Bác sĩ là mặc định khi chưa chọn role (app.js ghi đè theo `?role=`). */
window.GSV.staff = window.GSV.staffByRole['bac-si'];
