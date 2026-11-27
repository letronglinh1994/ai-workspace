/* Dữ liệu demo — GSV Staff App (Bác sĩ)
   Toàn bộ là dữ liệu giả để duyệt luồng. Không phải khách thật.
   Trường lấy theo ux/data-model/screens-fields.md */

window.GSV = {
  today: { label: 'Thứ Năm, 27/11/2026', short: '27/11', branch: 'CN Quận 1' },

  staff: {
    code: 'NV-0142',
    full_name: 'BS. Trần Minh',
    display_name: 'BS. Trần Minh',
    username: 'tranminh.bs',
    role: 'Bác sĩ',
    branch: 'CN Quận 1',
    phone: '0901 234 567'
  },

  customers: [
    { id: 'c1', ma_kh: 'KH-10248', full_name: 'Nguyễn Thị Hồng', phone: '0912 345 678', dob: '12/03/1978', age: 48, gender: 'Nữ', hang: 'Kim cương', branch: 'CN Quận 1', address: '12 Nguyễn Trãi, P. Bến Thành, Q.1', created_at: '14/02/2023', care_staff: 'Trần Thu Hà', nguon_kh: 'Khách tự đến', allergy: 'Penicillin', background: 'Tăng huyết áp độ 1 (2022)' },
    { id: 'c2', ma_kh: 'KH-10251', full_name: 'Lê Quốc Bảo', phone: '0987 654 321', dob: '07/09/1991', age: 35, gender: 'Nam', hang: 'Vàng', branch: 'CN Quận 1', address: '45 Cách Mạng Tháng 8, Q.3', created_at: '02/06/2024', care_staff: 'Lê Mỹ Duyên', nguon_kh: 'Hotline', allergy: '', background: 'Đau lưng cơ năng' },
    { id: 'c3', ma_kh: 'KH-10260', full_name: 'Phạm Thu Hà', phone: '0903 112 233', dob: '21/11/1985', age: 41, gender: 'Nữ', hang: 'Bạc', branch: 'CN Quận 1', address: '88 Lý Tự Trọng, Q.1', created_at: '19/09/2024', care_staff: 'Trần Thu Hà', nguon_kh: 'Giới thiệu', allergy: '', background: 'Viêm da cơ địa' },
    { id: 'c4', ma_kh: 'KH-10266', full_name: 'Vũ Đình Nam', phone: '0938 445 566', dob: '30/06/1969', age: 57, gender: 'Nam', hang: 'Kim cương', branch: 'CN Quận 1', address: '102 Điện Biên Phủ, Q.3', created_at: '05/01/2022', care_staff: 'Lê Mỹ Duyên', nguon_kh: 'Khách tự đến', allergy: 'Aspirin', background: 'Rung nhĩ, đang dùng thuốc chống đông' },
    { id: 'c5', ma_kh: 'KH-10270', full_name: 'Đỗ Minh Châu', phone: '0977 889 900', dob: '03/02/1994', age: 32, gender: 'Nữ', hang: 'Bạc', branch: 'CN Quận 1', address: '27 Pasteur, Q.1', created_at: '11/03/2025', care_staff: 'Trần Thu Hà', nguon_kh: 'Hotline', allergy: '', background: '' },
    { id: 'c6', ma_kh: 'KH-10274', full_name: 'Hoàng Anh Tuấn', phone: '0966 223 344', dob: '17/08/1988', age: 38, gender: 'Nam', hang: 'Vàng', branch: 'CN Quận 1', address: '5 Nguyễn Thị Minh Khai, Q.1', created_at: '23/07/2025', care_staff: 'Lê Mỹ Duyên', nguon_kh: 'Giới thiệu', allergy: '', background: 'Thoát vị đĩa đệm L4-L5' },
    { id: 'c7', ma_kh: 'KH-10281', full_name: 'Nguyễn Bích Trâm', phone: '0945 671 223', dob: '09/12/1996', age: 29, gender: 'Nữ', hang: 'Mới', branch: 'CN Quận 1', address: '31 Võ Văn Tần, Q.3', created_at: '20/11/2026', care_staff: 'Trần Thu Hà', nguon_kh: 'Khách tự đến', allergy: '', background: '' }
  ],

  /* S-23 — lịch hẹn khách đã đặt, lọc theo bác sĩ + ngày */
  appointments: [
    { id: 'a1', date: '27/11', time: '08:30', customer: 'c1', type: 'Tái khám', service: 'Nội tổng quát', status: 'Đã đến' },
    { id: 'a2', date: '27/11', time: '09:00', customer: 'c2', type: 'Khám mới', service: 'Cơ xương khớp', status: 'Chưa đến' },
    { id: 'a3', date: '27/11', time: '09:30', customer: 'c3', type: 'Tái khám', service: 'Da liễu', status: 'Chưa đến' },
    { id: 'a4', date: '27/11', time: '10:00', customer: 'c4', type: 'Khám mới', service: 'Tim mạch', status: 'Đã huỷ' },
    { id: 'a5', date: '27/11', time: '10:30', customer: 'c5', type: 'Tái khám', service: 'Nội tổng quát', status: 'Chưa đến' },
    { id: 'a6', date: '27/11', time: '11:00', customer: 'c6', type: 'Tái khám', service: 'Cơ xương khớp', status: 'Đã đến' },
    { id: 'a7', date: '28/11', time: '08:30', customer: 'c7', type: 'Khám mới', service: 'Nội tổng quát', status: 'Chưa đến' }
  ],

  /* S-30 — list task theo ngày của bác sĩ đang đăng nhập */
  exams: [
    { stt: 12, customer: 'c1', exam_type: 'Nội tổng quát', status: 'Chờ khám', paid: 350000, ma_kham: 'PK-2711-012', time: '08:30' },
    { stt: 13, customer: 'c2', exam_type: 'Cơ xương khớp', status: 'Chờ khám', paid: 0, ma_kham: 'PK-2711-013', time: '09:00' },
    { stt: 14, customer: 'c3', exam_type: 'Da liễu', status: 'Chờ khám', paid: 250000, ma_kham: 'PK-2711-014', time: '09:30' },
    { stt: 15, customer: 'c5', exam_type: 'Nội tổng quát', status: 'Chờ khám', paid: 0, ma_kham: 'PK-2711-015', time: '10:30' },
    { stt: 9, customer: 'c6', exam_type: 'Cơ xương khớp', status: 'Đang khám', paid: 450000, ma_kham: 'PK-2711-009', time: '07:45' },
    { stt: 1, customer: 'c4', exam_type: 'Tim mạch', status: 'Đã khám', paid: 600000, ma_kham: 'PK-2711-001', time: '07:00' },
    { stt: 2, customer: 'c7', exam_type: 'Nội tổng quát', status: 'Đã khám', paid: 350000, ma_kham: 'PK-2711-002', time: '07:15' }
  ],

  /* S-34 — đơn đã kê trong ngày */
  prescriptions: [
    { ma_don: 'DT-2711-004', date: '27/11/2026', customer: 'c4', item_count: 4, diagnosis: 'Rung nhĩ — kiểm soát tần số' },
    { ma_don: 'DT-2711-003', date: '27/11/2026', customer: 'c7', item_count: 2, diagnosis: 'Viêm hô hấp trên' },
    { ma_don: 'DT-2611-011', date: '26/11/2026', customer: 'c1', item_count: 3, diagnosis: 'Tăng huyết áp — tái khám' }
  ],

  /* S-32 — dòng thuốc đang kê */
  drugLines: [
    { drug: 'Amlodipine 5mg', unit: 'Viên', qty: 30, dosage: '1 viên × 1 lần/ngày', usage: 'Sáng, sau ăn' },
    { drug: 'Atorvastatin 10mg', unit: 'Viên', qty: 30, dosage: '1 viên × 1 lần/ngày', usage: 'Tối, trước ngủ' }
  ],
  drugs: [
    { drug: 'Paracetamol 500mg', unit: 'Viên', dosage: '1 viên × 3 lần/ngày', usage: 'Khi sốt, sau ăn' },
    { drug: 'Omeprazol 20mg', unit: 'Viên', dosage: '1 viên × 1 lần/ngày', usage: 'Trước ăn 30 phút' },
    { drug: 'Cetirizin 10mg', unit: 'Viên', dosage: '1 viên × 1 lần/ngày', usage: 'Tối' }
  ],

  /* S-21b — lịch sử lịch hẹn của 1 khách */
  appointmentHistory: [
    { date: '27/11/2026', time: '08:30', type: 'Tái khám', service: 'Nội tổng quát', status: 'Đã đến' },
    { date: '31/08/2026', time: '09:15', type: 'Tái khám', service: 'Nội tổng quát', status: 'Đã đến' },
    { date: '02/05/2026', time: '14:00', type: 'Khám mới', service: 'Nội tổng quát', status: 'Đã huỷ' }
  ],

  /* S-21d — lịch sử ca khám */
  examHistory: [
    { ma_kham: 'PK-2708-041', date: '31/08/2026', exam_type: 'Nội tổng quát', diagnosis: 'Tăng huyết áp độ 1', paid: 350000, status: 'Đã khám' },
    { ma_kham: 'PK-2602-018', date: '12/02/2026', exam_type: 'Nội tổng quát', diagnosis: 'Rối loạn lipid máu', paid: 350000, status: 'Đã khám' }
  ],

  /* S-21c — gói dịch vụ */
  packages: [
    { service: 'Gói tầm soát tim mạch 6 tháng', type: 'Theo buổi', total: 6, used: 2, remaining: 4, valid_to: '31/05/2027', status: 'Đang hiệu lực' }
  ],

  /* S-21e — đơn thuốc của khách */
  customerPrescriptions: [
    { ma_don: 'DT-2611-011', date: '26/11/2026', item_count: 3, diagnosis: 'Tăng huyết áp — tái khám' },
    { ma_don: 'DT-3108-006', date: '31/08/2026', item_count: 2, diagnosis: 'Rối loạn lipid máu' }
  ],

  /* S-21f — phiếu thu */
  invoices: [
    { ma_phieu: 'PT-2711-021', created_at: '27/11/2026', total: 350000, paid: 350000, remaining: 0, status: 'Đã thu' },
    { ma_phieu: 'PT-3108-104', created_at: '31/08/2026', total: 1200000, paid: 700000, remaining: 500000, status: 'Thu một phần' }
  ],

  /* S-21h — CSKH & khiếu nại */
  careTasks: [
    { task_type: 'Chăm sóc sau điều trị', care_date: '29/11/2026', status: 'Chưa làm', handler: 'Trần Thu Hà', note: 'Gọi hỏi tình trạng sau 2 ngày dùng thuốc' }
  ],
  complaints: [
    { complaint_type: 'Thái độ phục vụ', status: 'Đang xử lý', content: 'Chờ lấy thuốc quá lâu vào giờ cao điểm', process_date: '20/11/2026' }
  ],

  /* S-62 — cài đặt thông báo push Staff */
  notificationSettings: [
    { key: 'care', label: 'Việc CSKH đến hạn', on: true },
    { key: 'complaint', label: 'Khiếu nại mới', on: true },
    { key: 'appointment', label: 'Lịch hẹn sắp tới', on: true },
    { key: 'stock', label: 'Cảnh báo tồn kho', on: false }
  ]
};
