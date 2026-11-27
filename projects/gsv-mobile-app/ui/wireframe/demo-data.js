/* Dữ liệu demo — GSV Staff App (Bác sĩ) · phòng khám DA LIỄU / LÀM ĐẶP
   -----------------------------------------------------------------------------
   NGUỒN GIÁ TRỊ (xem chi tiết ở ui/wireframe/DATA-SOURCES.md):
   · Trạng thái khám  → `research/web-system/enums.md` §Trạng thái khám
                        `Chưa thực hiện` · `Đã thực hiện` · `Hủy bỏ`
   · Mục khám         → 6 giá trị thật (Khám da liễu · Khám thẩm mỹ · Tái khám
                        (Không thu tiền) · Khám online · Khám làm tiếp liệu trình ·
                        Khám lại sau 7 ngày)
   · Loại lịch hẹn    → `Tư vấn` · `Điều trị`
   · Thời lượng       → 15/30/60/90/120 phút
   · Loại khiếu nại   → Dịch vụ · Nhân viên · Thuốc · Khác
   · Trạng thái KN    → Chưa xử lý · Đang xử lý · Đã xử lý
   · Trạng thái phiếu thu → Tạo mới · Hoàn thành · Nộp thiếu
   · Chi nhánh        → `Phòng khám da liễu ABC` · `Nhà Thuốc ABC`
   · Dịch vụ          → chỉ 2 giá trị thật: `Chăm sóc da` · `Làm đẹp`
   · Bác sĩ / KTV / Tele → Trần Văn Anh · Vũ Thanh Bình · Vũ Văn Hải · Đỗ Thị Huệ
   · Giới tính        → Nam · Nữ

   GIÁ TRỊ BỊA (web không có danh mục — đã ghi `[demo]`):
   `hang` (cột Hạng trống trên web) · `nguon_kh` (cột có, dữ liệu trống) ·
   tên liệu trình/gói · tên thuốc bôi · phác đồ · tình trạng lâm sàng.

   KHÔNG có khoá `status` cho lịch hẹn: web có cột `Trạng thái` nhưng 0 dòng,
   bộ trạng thái chưa xác định (Q-04) → giao diện không hiện badge lịch hẹn.
   Toàn bộ tên/SĐT là dữ liệu giả, không phải khách thật.
   -------------------------------------------------------------------------- */

window.GSV = {
  today: { label: 'Thứ Năm, 27/11/2026', short: '27/11', branch: 'Phòng khám da liễu ABC' },

  staff: {
    code: 'NV-0142',
    full_name: 'BS CK1 Trần Văn Anh',
    display_name: 'BS Trần Văn Anh',
    username: 'travan.anh',
    role: 'Bác sĩ',
    branch: 'Phòng khám da liễu ABC',
    phone: '0901 234 567'
  },

  /* Nguồn: form khách hàng (forms.md §1) — Họ tên* · Điện thoại · Ngày sinh ·
     Giới tính · Chi nhánh · Tỉnh/Thành phố · Xã/Phường · Địa chỉ */
  customers: [
    {
      id: 'c1', ma_kh: 'KH-10248', full_name: 'Nguyễn Thị Hồng', phone: '0912 345 678',
      dob: '12/03/1978', age: 48, gender: 'Nữ', branch: 'Phòng khám da liễu ABC',
      tinh: 'Thành phố Hồ Chí Minh', address: '12 Nguyễn Trãi, P. Bến Thành, Q.1',
      hang: '[demo] Kim cương', nguon_kh: '[demo] Khách tự đến',
      care_staff: 'Đỗ Thị Huệ', created_at: '14/02/2023',
      allergy: 'Lidocaine', background: 'Đang dùng thuốc chống đông (Aspirin)',
      concern: 'Nám má hai bên, sạm sau sinh'
    },
    {
      id: 'c2', ma_kh: 'KH-10251', full_name: 'Lê Quốc Bảo', phone: '0987 654 321',
      dob: '07/09/1991', age: 35, gender: 'Nam', branch: 'Phòng khám da liễu ABC',
      tinh: 'Thành phố Hồ Chí Minh', address: '45 Cách Mạng Tháng 8, Q.3',
      hang: '[demo] Vàng', nguon_kh: '[demo] Hotline',
      care_staff: 'Đỗ Thị Huệ', created_at: '02/06/2024',
      allergy: '', background: 'Không có bệnh nền',
      concern: 'Mụn viêm vùng hàm, sẹo mụn cũ'
    },
    {
      id: 'c3', ma_kh: 'KH-10260', full_name: 'Phạm Thu Hà', phone: '0903 112 233',
      dob: '21/11/1985', age: 41, gender: 'Nữ', branch: 'Phòng khám da liễu ABC',
      tinh: 'Thành phố Hà Nội', address: '88 Lý Tự Trọng, Q.1',
      hang: '[demo] Bạc', nguon_kh: '[demo] Giới thiệu',
      care_staff: 'Đỗ Thị Huệ', created_at: '19/09/2024',
      allergy: '', background: 'Da nhạy cảm, dễ kích ứng',
      concern: 'Nếp nhăn động vùng trán, chảy xệ nhẹ'
    },
    {
      id: 'c4', ma_kh: 'KH-10266', full_name: 'Vũ Đình Nam', phone: '0938 445 566',
      dob: '30/06/1969', age: 57, gender: 'Nam', branch: 'Phòng khám da liễu ABC',
      tinh: 'Thành phố Hồ Chí Minh', address: '102 Điện Biên Phủ, Q.3',
      hang: '[demo] Kim cương', nguon_kh: '[demo] Khách tự đến',
      care_staff: 'Đỗ Thị Huệ', created_at: '05/01/2022',
      allergy: 'Aspirin', background: 'Tăng huyết áp — đang dùng thuốc chống đông',
      concern: 'Rụng tóc vùng đỉnh'
    },
    {
      id: 'c5', ma_kh: 'KH-10270', full_name: 'Đỗ Minh Châu', phone: '0977 889 900',
      dob: '03/02/1994', age: 32, gender: 'Nữ', branch: 'Phòng khám da liễu ABC',
      tinh: 'Thành phố Đà Nẵng', address: '27 Pasteur, Q.1',
      hang: '[demo] Bạc', nguon_kh: '[demo] Hotline',
      care_staff: 'Đỗ Thị Huệ', created_at: '11/03/2025',
      allergy: '', background: 'Đang mang thai 12 tuần',
      concern: 'Da xỉn màu, muốn chăm sóc da an toàn'
    },
    {
      id: 'c6', ma_kh: 'KH-10274', full_name: 'Hoàng Anh Tuấn', phone: '0966 223 344',
      dob: '17/08/1988', age: 38, gender: 'Nam', branch: 'Phòng khám da liễu ABC',
      tinh: 'Thành phố Hồ Chí Minh', address: '5 Nguyễn Thị Minh Khai, Q.1',
      hang: '[demo] Vàng', nguon_kh: '[demo] Giới thiệu',
      care_staff: 'Đỗ Thị Huệ', created_at: '23/07/2025',
      allergy: '', background: 'Sẹo rỗ sau mụn nhiều năm',
      concern: 'Sẹo rỗ gò má, lỗ chân lông to'
    },
    {
      id: 'c7', ma_kh: 'KH-10281', full_name: 'Nguyễn Bích Trâm', phone: '0945 671 223',
      dob: '09/12/1996', age: 29, gender: 'Nữ', branch: 'Phòng khám da liễu ABC',
      tinh: 'Thành phố Hồ Chí Minh', address: '31 Võ Văn Tần, Q.3',
      hang: '[demo] Mới', nguon_kh: '[demo] Khách tự đến',
      care_staff: 'Đỗ Thị Huệ', created_at: '20/11/2026',
      allergy: '', background: 'Chưa ghi nhận',
      concern: 'Khách mới — tư vấn liệu trình trẻ hoá'
    }
  ],

  /* S-23 — lịch hẹn khách đã đặt (nguồn: khách tự đặt / Hotline), lọc bác sĩ + ngày.
     `type` ∈ {Tư vấn, Điều trị} · `service` ∈ {Chăm sóc da, Làm đẹp} — enum thật.
     KHÔNG có trạng thái: web 0 dòng nên chưa biết bộ giá trị (Q-04). */
  appointments: [
    { id: 'a1', date: '27/11', time: '08:30', duration: '60 phút', customer: 'c1', type: 'Điều trị', service: 'Chăm sóc da', note: 'Liệu trình trị nám — buổi 3/6' },
    { id: 'a2', date: '27/11', time: '09:30', duration: '30 phút', customer: 'c2', type: 'Tư vấn', service: 'Làm đẹp', note: 'Tư vấn liệu trình mụn' },
    { id: 'a3', date: '27/11', time: '10:30', duration: '90 phút', customer: 'c4', type: 'Điều trị', service: 'Chăm sóc da', note: 'Điều trị rụng tóc — buổi 2/8' },
    { id: 'a4', date: '27/11', time: '14:00', duration: '60 phút', customer: 'c5', type: 'Tư vấn', service: 'Chăm sóc da', note: 'Khách đang mang thai — tư vấn an toàn' },
    { id: 'a5', date: '27/11', time: '15:30', duration: '120 phút', customer: 'c6', type: 'Điều trị', service: 'Làm đẹp', note: 'Laser sẹo rỗ — buổi 1/5' },
    { id: 'a6', date: '28/11', time: '09:00', duration: '30 phút', customer: 'c7', type: 'Tư vấn', service: 'Làm đẹp', note: 'Khách mới' }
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
    { drug: 'Kem chống nắng SPF50+', unit: 'Tuýp', qty: 1, dosage: '1 lần/ngày', usage: 'Sáng, thoa lại sau 3 giờ' },
    { drug: 'Tretinoin 0.025%', unit: 'Tuýp', qty: 1, dosage: '1 lần/ngày', usage: 'Tối, lượng hạt đậu' },
    { drug: 'Hydroquinone 4%', unit: 'Tuýp', qty: 1, dosage: '1 lần/ngày', usage: 'Tối, chỉ vùng nám' }
  ],
  drugs: [
    { drug: 'Azelaic acid 20%', unit: 'Tuýp', dosage: '2 lần/ngày', usage: 'Sáng và tối, vùng mụn' },
    { drug: 'Clindamycin 1%', unit: 'Lọ', dosage: '2 lần/ngày', usage: 'Sáng và tối, chấm điểm' },
    { drug: 'Minoxidil 5%', unit: 'Lọ', dosage: '2 lần/ngày', usage: 'Sáng và tối, da đầu khô' },
    { drug: 'Vitamin C 15%', unit: 'Lọ', dosage: '1 lần/ngày', usage: 'Sáng, trước chống nắng' }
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
  examHistory: [
    { customer: 'c1', ma_kham: 'PK-2708-041', date: '31/08/2026', muc_kham: 'Khám làm tiếp liệu trình', chan_doan: 'Tăng sắc tố sau viêm — nám má', total: 890000, status: 'Đã thực hiện' },
    { customer: 'c1', ma_kham: 'PK-2602-018', date: '12/02/2026', muc_kham: 'Khám da liễu', chan_doan: 'Rối loạn sắc tố — chỉ định liệu trình 6 buổi', total: 350000, status: 'Đã thực hiện' },
    { customer: 'c2', ma_kham: 'PK-2709-022', date: '05/09/2026', muc_kham: 'Khám da liễu', chan_doan: 'Mụn viêm mức độ trung bình vùng hàm', total: 350000, status: 'Đã thực hiện' },
    { customer: 'c3', ma_kham: 'PK-2711-001', date: '27/11/2026', muc_kham: 'Khám da liễu', chan_doan: 'Nếp nhăn động vùng trán — da khô nhẹ', total: 450000, status: 'Đã thực hiện' },
    { customer: 'c7', ma_kham: 'PK-2711-002', date: '27/11/2026', muc_kham: 'Khám lại sau 7 ngày', chan_doan: 'Da khô mất nước, hàng rào da suy yếu', total: 0, status: 'Đã thực hiện' }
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
    { customer: 'c7', ma_don: 'DT-2711-003', date: '27/11/2026', item_count: 2, chan_doan: 'Da khô mất nước — phục hồi hàng rào da' }
  ],

  /* S-21f — phiếu thu. `status` ∈ {Tạo mới, Hoàn thành, Nộp thiếu} — enum thật */
  invoices: [
    { customer: 'c1', ma_phieu: 'PT-2711-021', created_at: '27/11/2026', total: 890000, paid: 890000, remaining: 0, status: 'Hoàn thành' },
    { customer: 'c1', ma_phieu: 'PT-3108-104', created_at: '31/08/2026', total: 2500000, paid: 1500000, remaining: 1000000, status: 'Nộp thiếu' },
    { customer: 'c3', ma_phieu: 'PT-2711-019', created_at: '27/11/2026', total: 450000, paid: 450000, remaining: 0, status: 'Hoàn thành' },
    { customer: 'c6', ma_phieu: 'PT-2711-016', created_at: '27/11/2026', total: 2500000, paid: 0, remaining: 2500000, status: 'Tạo mới' }
  ],

  /* S-21h — CSKH & khiếu nại.
     Loại chăm sóc ∈ {Chăm sóc, Điều trị}; trạng thái chăm sóc: web có cột nhưng
     0 dòng → không hiện badge (gap-vs-ba.md §CSKH).
     Khiếu nại: loại + trạng thái là enum thật. */
  careTasks: [
    { customer: 'c6', loai: 'Chăm sóc', care_date: '29/11/2026', handler: 'Đỗ Thị Huệ', note: 'Gọi hỏi tình trạng sau laser 2 ngày' },
    { customer: 'c1', loai: 'Chăm sóc', care_date: '02/12/2026', handler: 'Đỗ Thị Huệ', note: 'Nhắc buổi trị nám 4/6' }
  ],
  complaints: [
    { customer: 'c1', loai: 'Dịch vụ', status: 'Đang xử lý', content: 'Chờ lấy thuốc quá lâu vào giờ cao điểm', process_date: '20/11/2026', handler: 'Đỗ Thị Huệ' },
    { customer: 'c6', loai: 'Nhân viên', status: 'Đã xử lý', content: 'KTV chưa dặn kỹ chăm sóc sau laser', process_date: '24/11/2026', handler: 'Đỗ Thị Huệ' }
  ],

  /* S-62 — cài đặt thông báo push Staff */
  notificationSettings: [
    { key: 'care', label: 'Việc chăm sóc đến hạn', on: true },
    { key: 'complaint', label: 'Khiếu nại mới', on: true },
    { key: 'appointment', label: 'Lịch hẹn sắp tới', on: true },
    { key: 'stock', label: 'Cảnh báo tồn kho (Thuốc · Mỹ phẩm)', on: false }
  ]
};
