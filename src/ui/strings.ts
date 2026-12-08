import type { PartGroup } from '../content/schema';

export const UI_STRINGS = {
  brandName: 'Sinh học 3D',
  brandTag: 'KHTN Lớp 6',
  menuLabel: 'Menu',
  navAriaLabel: 'Điều hướng chính',
  nav: {
    home: 'Trang chủ',
    plant: 'Thực vật',
    animal: 'Động vật',
    bacteria: 'Vi khuẩn',
    compare: 'So sánh',
  },
  themeToggle: {
    toDark: 'Chế độ tối',
    toLight: 'Chế độ sáng',
  },
  home: {
    eyebrow: 'Khoa học tự nhiên lớp 6 • Chương trình GDPT 2018',
    heroTitle: 'Khám phá Thế giới Tế bào 3D Tương tác',
    heroDesc:
      'Xoay, phóng to, cắt lát từng lớp vỏ và chạm vào từng bào quan 3D chuẩn sách giáo khoa. Được thiết kế tối ưu cho máy tính, điện thoại và máy chiếu trên lớp.',
    ctaPrimary: 'Khám phá mô hình 3D',
    ctaSecondary: 'So sánh 3 loại tế bào',
    stats: [
      { value: '3', label: 'Loại tế bào 3D' },
      { value: '33', label: 'Bộ phận tương tác' },
      { value: '100%', label: 'Chuẩn SGK KHTN 6' },
    ],
    catalogTitle: 'Chọn mô hình tế bào 3D',
    catalogDesc: 'Bấm vào một loại tế bào bên dưới để mở trình xem 3D tương tác đầy đủ.',
    openModel: 'Mở mô hình 3D',
    featuresTitle: 'Tính năng hỗ trợ dạy và học',
    features: [
      {
        title: 'Cắt lát 3D trực quan',
        desc: 'Tách mở lớp vỏ để quan sát rõ nhân, ti thể, lục lạp, không bào và các bào quan bên trong.',
      },
      {
        title: 'Kiến thức chuẩn SGK',
        desc: 'Mỗi bộ phận đều có phân loại thành phần chính, mở rộng và giải thích ngắn gọn cho học sinh lớp 6.',
      },
      {
        title: 'Tối ưu mọi thiết bị',
        desc: 'Chạy mượt trên điện thoại, máy tính bảng, laptop và màn hình máy chiếu lớp học.',
      },
      {
        title: 'Lộ trình AI giáo dục',
        desc: 'Sắp bổ sung Hỏi đáp AI theo bộ phận, chấm bản vẽ tay học sinh thành 3D và đố vui tương tác.',
      },
    ],
  },
  compare: {
    title: 'So sánh 3 loại tế bào',
    subtitle: 'Tổng hợp nhanh điểm giống và khác nhau giữa tế bào nhân sơ và tế bào nhân thực theo SGK KHTN 6.',
    featureCol: 'Đặc điểm',
    rows: [
      {
        label: 'Loại tế bào',
        bacteria: 'Nhân sơ (chưa có màng nhân)',
        animal: 'Nhân thực (có màng nhân)',
        plant: 'Nhân thực (có màng nhân)',
      },
      {
        label: 'Hình dạng đặc trưng',
        bacteria: 'Hình que (capsule), cầu, xoắn',
        animal: 'Hình cầu / bầu dục linh hoạt',
        plant: 'Hình hộp / đa giác ổn định',
      },
      {
        label: 'Thành tế bào',
        bacteria: 'Có (giữ hình dạng)',
        animal: 'Không có',
        plant: 'Có (bằng cellulose cứng chắc)',
      },
      {
        label: 'Lục lạp (quang hợp)',
        bacteria: 'Không có',
        animal: 'Không có',
        plant: 'Có (chứa sắc tố diệp lục)',
      },
      {
        label: 'Không bào',
        bacteria: 'Không có',
        animal: 'Nhỏ (hoặc không rõ)',
        plant: 'Không bào trung tâm rất lớn',
      },
      {
        label: 'Vật chất di truyền',
        bacteria: 'Vùng nhân (DNA vòng) + Plasmid',
        animal: 'Nằm trong nhân có màng bao bọc',
        plant: 'Nằm trong nhân có màng bao bọc',
      },
      {
        label: 'Bào quan đặc trưng khác',
        bacteria: 'Roi, lông mao, vỏ nhầy',
        animal: 'Trung thể, tiêu thể (lysosome)',
        plant: 'Thành cellulose, lục lạp, không bào lớn',
      },
    ],
  },
  cellTypes: {
    'vi-khuan': 'Tế bào vi khuẩn',
    'dong-vat': 'Tế bào động vật',
    'thuc-vat': 'Tế bào thực vật',
  },
  cellBadges: {
    'vi-khuan': 'Nhân sơ • Hình que',
    'dong-vat': 'Nhân thực • Hình cầu',
    'thuc-vat': 'Nhân thực • Hình hộp',
  },
  appSubtitle:
    'Kéo để xoay, cuộn hoặc chụm hai ngón để phóng to, bấm vào bộ phận trên mô hình hoặc danh sách để xem chức năng.',
  stageAriaPrefix: 'Mô hình 3D',
  loading3D: 'Đang tải mô hình 3D…',
  webglError: 'Trình duyệt chưa bật WebGL hoặc không khởi tạo được khung hình 3D.',
  tools: {
    cutaway: 'Cắt lát',
    labels: 'Hiện nhãn',
    autoRotate: 'Tự xoay',
    reset: 'Đặt lại góc nhìn',
  },
  tabs: {
    info: 'Thông tin bộ phận',
  },
  info: {
    chooseTitle: 'Chọn một bộ phận',
    chooseHint: 'Bấm trực tiếp vào mô hình 3D, vào nhãn, hoặc chọn trong danh sách bên dưới.',
    missingPart: 'Bản vẽ chưa có bộ phận này.',
    studentNoteLabel: 'Học sinh ghi trên bản vẽ:',
  },
  partGroups: {
    chinh: 'Thành phần chính (SGK)',
    mot_so: 'Có ở một số tế bào',
    mo_rong: 'Mở rộng',
  } satisfies Record<PartGroup, string>,
  footer:
    'Sinh học 3D — Dự án mô phỏng 3D KHTN lớp 6. Mô hình mang tính minh hoạ trực quan, không đúng tỉ lệ hiển vi thật.',
} as const;
