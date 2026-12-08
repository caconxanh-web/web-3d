import type { PartGroup } from '../content/schema';

export const UI_STRINGS = {
  appTitleSuffix: '3D từ bản vẽ của em',
  appSubtitle:
    'Mô hình 3D tương tác môn Khoa học tự nhiên lớp 6. Kéo để xoay, cuộn hoặc chụm hai ngón để phóng to, bấm vào bộ phận để xem chức năng.',
  cellTypes: {
    'vi-khuan': 'Vi khuẩn',
    'dong-vat': 'Tế bào động vật',
    'thuc-vat': 'Tế bào thực vật',
  },
  cellNavLabel: 'Chọn loại tế bào',
  stageAriaPrefix: 'Mô hình 3D',
  loading3D: 'Đang tải mô hình 3D…',
  webglError: 'Trình duyệt chưa bật WebGL hoặc không khởi tạo được khung hình 3D.',
  comingSoonTitle: 'Sắp ra mắt ở mốc M2',
  comingSoonDesc:
    'Mô hình 3D cho loại tế bào này đang được xây dựng ở mốc tiếp theo. Em hãy xem trước mô hình Vi khuẩn nhé!',
  tools: {
    cutaway: 'Cắt lát',
    labels: 'Hiện nhãn',
    autoRotate: 'Tự xoay',
    reset: 'Đặt lại góc nhìn',
  },
  tabs: {
    info: 'Bộ phận',
  },
  info: {
    chooseTitle: 'Chọn một bộ phận',
    chooseHint: 'Bấm vào mô hình, vào nhãn, hoặc chọn trong danh sách dưới đây.',
    missingPart: 'Bản vẽ chưa có bộ phận này.',
    studentNoteLabel: 'Học sinh ghi trên bản vẽ:',
  },
  partGroups: {
    chinh: 'Thành phần chính (SGK)',
    mot_so: 'Có ở một số tế bào',
    mo_rong: 'Mở rộng',
  } satisfies Record<PartGroup, string>,
  footer:
    'Dự án mô phỏng 3D Sinh học KHTN lớp 6. Mô hình mang tính minh hoạ, không đúng tỉ lệ thật (vi khuẩn dài khoảng 1–5 micromet).',
} as const;
