export type GradeLevel = '6' | '7' | '8' | '9';
export type StrandId = 'chat' | 'nang-luong' | 'vat-song' | 'trai-dat';

export interface CurriculumEntry {
  id: string;
  grade: GradeLevel;
  strand: StrandId;
  strandName: string;
  title: string;
  highlights: string[];
  status: 'san-sang' | 'giai-doan-2' | 'giai-doan-3';
  actionHref?: string;
  actionLabel?: string;
}

export interface FlashcardItem {
  id: string;
  grade: GradeLevel;
  topic: string;
  front: string;
  back: string;
}

export const STRANDS: readonly { id: StrandId; label: string; short: string }[] = [
  { id: 'chat', label: '1. Chất và sự biến đổi của chất', short: 'Chất & Biến đổi' },
  { id: 'nang-luong', label: '2. Năng lượng và sự biến đổi', short: 'Năng lượng' },
  { id: 'vat-song', label: '3. Vật sống', short: 'Vật sống' },
  { id: 'trai-dat', label: '4. Trái Đất và bầu trời', short: 'Trái Đất & Bầu trời' },
];

export const EXTERNAL_PORTALS = [
  {
    name: 'Kho ôn tập KHTN (Vercel)',
    url: 'https://cohadaykhtn.vercel.app/',
    desc: 'Hệ thống tài liệu, chuyên đề ôn tập và kiểm tra trực tuyến của cô Hà.',
  },
  {
    name: 'Kho học liệu mở rộng',
    url: 'https://lethivietha.page.gd/',
    desc: 'Sản phẩm trưng bày, học liệu bổ trợ và bài tập thực hành KHTN THCS.',
  },
] as const;

export const CURRICULUM_MAP: readonly CurriculumEntry[] = [
  // ===== LỚP 6 =====
  {
    id: 'khtn6-vat-song-tebao',
    grade: '6',
    strand: 'vat-song',
    strandName: 'Vật sống',
    title: 'Tế bào — Đơn vị cơ sở của sự sống',
    highlights: [
      'Vẽ giấy → 3D: Tế bào nhân sơ (Vi khuẩn), Tế bào thực vật, Tế bào động vật.',
      'So sánh trực quan tế bào nhân sơ và nhân thực, đố vui 3D & Hỏi AI.',
    ],
    status: 'san-sang',
    actionHref: '#lab-3d',
    actionLabel: 'Mở Lab 3D Tế bào',
  },
  {
    id: 'khtn6-vat-song-nam',
    grade: '6',
    strand: 'vat-song',
    strandName: 'Vật sống',
    title: 'Chuyên đề điểm nhấn: Đa dạng Nấm',
    highlights: [
      'Mô hình 3D Nấm đảm (mũ, phiến bào tử, vòng cuống, cuống, hệ sợi nấm).',
      'Thí nghiệm mô phỏng: Nuôi nấm mốc trên bánh mì & Bếp lên men nấm men.',
      'Xưởng Dạy AI phân loại nấm (bẫy nấm độc trắng) & Thám tử bắt 3 lỗi AI.',
    ],
    status: 'san-sang',
    actionHref: '#nam-dam',
    actionLabel: 'Khám phá Nấm 3D',
  },
  {
    id: 'khtn6-chat',
    grade: '6',
    strand: 'chat',
    strandName: 'Chất và sự biến đổi của chất',
    title: 'Tách chất & Sự chuyển thể',
    highlights: [
      'Mô phỏng: Lọc, cô cạn, phễu chiết dầu – nước, chuyển thể theo nhiệt độ.',
      'Game tại lớp & Bắt lỗi AI phân biệt biến đổi vật lí và hóa học.',
    ],
    status: 'san-sang',
    actionHref: '#tro-choi',
    actionLabel: 'Vào Đấu trường Game',
  },
  {
    id: 'khtn6-nang-luong',
    grade: '6',
    strand: 'nang-luong',
    strandName: 'Năng lượng và sự biến đổi',
    title: 'Đo lường, Lực & Lò xo',
    highlights: [
      'Mô phỏng: Đo chiều dài, thể tích, khối lượng; độ dãn lò xo theo lực treo.',
      'STEM: Chế tạo lực kế đơn giản gắn mã QR trưng bày lớp.',
    ],
    status: 'san-sang',
    actionHref: '#trien-lam',
    actionLabel: 'Xem Triển lãm STEM',
  },
  {
    id: 'khtn6-trai-dat',
    grade: '6',
    strand: 'trai-dat',
    strandName: 'Trái Đất và bầu trời',
    title: 'Hệ Mặt Trời & Các pha Mặt Trăng',
    highlights: [
      'Vẽ giấy → 3D: Hệ Mặt Trời, chuyển động tự quay Trái Đất, nhật thực – nguyệt thực.',
    ],
    status: 'giai-doan-2',
  },

  // ===== LỚP 7 =====
  {
    id: 'khtn7-chat',
    grade: '7',
    strand: 'chat',
    strandName: 'Chất và sự biến đổi của chất',
    title: 'Nguyên tử & Liên kết hóa học',
    highlights: [
      '3D tương tác: Mô hình nguyên tử, liên kết ion và cộng hóa trị.',
      'Game tại lớp: Vòng quay gọi tên ghép công thức hóa học và tính hóa trị nhanh.',
    ],
    status: 'giai-doan-3',
  },
  {
    id: 'khtn7-nang-luong',
    grade: '7',
    strand: 'nang-luong',
    strandName: 'Năng lượng và sự biến đổi',
    title: 'Ánh sáng, Từ trường & Đồ thị s–t',
    highlights: [
      'Mô phỏng: Phản xạ ánh sáng qua gương phẳng, từ phổ quanh nam châm.',
      'Bắt lỗi AI: Sai lệch khi vẽ tia phản xạ và xác định cực từ.',
    ],
    status: 'giai-doan-3',
  },
  {
    id: 'khtn7-vat-song',
    grade: '7',
    strand: 'vat-song',
    strandName: 'Vật sống',
    title: 'Quang hợp – Hô hấp tế bào & Cấu tạo hoa',
    highlights: [
      'Mô phỏng thay đổi ánh sáng, CO₂; mô hình 3D cấu tạo hoa và lát cắt lá.',
      'Bắt lỗi AI: Nhầm nguyên liệu và sản phẩm quang hợp / hô hấp.',
    ],
    status: 'giai-doan-3',
  },
  {
    id: 'khtn7-trai-dat',
    grade: '7',
    strand: 'trai-dat',
    strandName: 'Trái Đất và bầu trời',
    title: 'Chu trình trao đổi chất trong tự nhiên',
    highlights: ['Tích hợp vào chu trình trao đổi chất và chuyển hóa năng lượng tự nhiên.'],
    status: 'giai-doan-3',
  },

  // ===== LỚP 8 =====
  {
    id: 'khtn8-chat',
    grade: '8',
    strand: 'chat',
    strandName: 'Chất và sự biến đổi của chất',
    title: 'Dung dịch (C%, CM) & Thang pH',
    highlights: [
      'Mô phỏng pha chế dung dịch, đo thang pH bằng chất chỉ thị tự nhiên bắp cải tím.',
      'STEM: Bộ test pH thực tế đối chiếu thang màu mô phỏng.',
    ],
    status: 'san-sang',
    actionHref: '#lab-3d',
    actionLabel: 'Mở Lab đo pH',
  },
  {
    id: 'khtn8-nang-luong',
    grade: '8',
    strand: 'nang-luong',
    strandName: 'Năng lượng và sự biến đổi',
    title: 'Áp suất, Đòn bẩy & Mạch điện Định luật Ohm',
    highlights: [
      'Mô phỏng mạch điện đo I, U, công suất P và độ sáng bóng đèn theo Định luật Ohm.',
      'STEM: Thiết kế mô hình đòn bẩy / xe phản lực tối ưu lực.',
    ],
    status: 'san-sang',
    actionHref: '#lab-3d',
    actionLabel: 'Mở Lab Mạch điện',
  },
  {
    id: 'khtn8-vat-song',
    grade: '8',
    strand: 'vat-song',
    strandName: 'Vật sống',
    title: 'Sinh học cơ thể người & Hệ sinh thái',
    highlights: [
      'Vẽ giấy → 3D: Tim và vòng tuần hoàn, hệ hô hấp, tiêu hóa, mắt, tai, bài tiết.',
      'Mô phỏng lưới thức ăn và thi đấu trắc nghiệm sinh thái tại lớp.',
    ],
    status: 'giai-doan-2',
  },
  {
    id: 'khtn8-trai-dat',
    grade: '8',
    strand: 'trai-dat',
    strandName: 'Trái Đất và bầu trời',
    title: 'Cân bằng tự nhiên & Biến đổi khí hậu',
    highlights: ['Tích hợp chủ đề bảo vệ môi trường, cân bằng sinh thái và ứng phó khí hậu.'],
    status: 'giai-doan-2',
  },

  // ===== LỚP 9 =====
  {
    id: 'khtn9-chat',
    grade: '9',
    strand: 'chat',
    strandName: 'Chất và sự biến đổi của chất',
    title: 'Kim loại & Hợp chất hữu cơ 3D',
    highlights: [
      'Mô phỏng: Dãy hoạt động hóa học của kim loại, ăn mòn kim loại.',
      '3D tương tác: Cấu trúc không gian phân tử alkane, alkene, ethylic alcohol, acetic acid.',
    ],
    status: 'giai-doan-3',
  },
  {
    id: 'khtn9-nang-luong',
    grade: '9',
    strand: 'nang-luong',
    strandName: 'Năng lượng và sự biến đổi',
    title: 'Khúc xạ, Thấu kính & Định luật Ohm',
    highlights: [
      'Mô phỏng dựng ảnh qua thấu kính hội tụ – phân kì định lượng, cảm ứng điện từ.',
      'Bắt lỗi AI: Nhầm tính chất ảnh thật/ảo khi đổi vị trí vật.',
    ],
    status: 'giai-doan-3',
  },
  {
    id: 'khtn9-vat-song',
    grade: '9',
    strand: 'vat-song',
    strandName: 'Vật sống',
    title: 'Chuỗi xoắn kép DNA & Di truyền Mendel',
    highlights: [
      '3D tương tác: Chuỗi xoắn kép DNA, các kì nguyên phân – giảm phân.',
      'Bắt lỗi AI: Viết sai mạch bổ sung mRNA / protein.',
    ],
    status: 'giai-doan-3',
  },
  {
    id: 'khtn9-trai-dat',
    grade: '9',
    strand: 'trai-dat',
    strandName: 'Trái Đất và bầu trời',
    title: 'Chu trình Carbon & Hiệu ứng nhà kính',
    highlights: [
      'Mô phỏng chu trình carbon trong tự nhiên, tác động hiệu ứng nhà kính và tài nguyên bền vững.',
    ],
    status: 'giai-doan-3',
  },
];

export const FLASHCARDS_KHTN6: readonly FlashcardItem[] = [
  {
    id: 'fc-1',
    grade: '6',
    topic: 'Tế bào',
    front: 'Điểm khác biệt cốt lõi giữa tế bào nhân sơ (Vi khuẩn) và tế bào nhân thực là gì?',
    back: 'Tế bào nhân sơ chỉ có vùng nhân (chưa có màng nhân bao bọc), còn tế bào nhân thực có nhân hoàn chỉnh được bao bọc bởi màng nhân.',
  },
  {
    id: 'fc-2',
    grade: '6',
    topic: 'Tế bào',
    front: 'Ba đặc điểm giúp phân biệt nhanh Tế bào thực vật với Tế bào động vật?',
    back: 'Tế bào thực vật có: (1) Thành tế bào bằng cellulose, (2) Lục lạp chứa diệp lục để quang hợp, (3) Không bào trung tâm rất lớn.',
  },
  {
    id: 'fc-3',
    grade: '6',
    topic: 'Đa dạng nấm',
    front: 'Vì sao Nấm KHÔNG thuộc giới Thực vật dù mọc trên đất và có dạng thân – mũ?',
    back: 'Nấm không có lục lạp nên không tự quang hợp được; nấm sống dị dưỡng (hoại sinh, kí sinh hoặc cộng sinh) và thuộc giới Nấm riêng biệt.',
  },
  {
    id: 'fc-4',
    grade: '6',
    topic: 'Đa dạng nấm',
    front: 'Nếu bánh mì chỉ có một đốm mốc xanh nhỏ ở góc, cắt bỏ đốm xanh có ăn an toàn không?',
    back: 'KHÔNG an toàn! Hệ sợi nấm và độc tố vi nấm đã lan sâu bên trong lát bánh mì dù mắt thường chưa nhìn thấy.',
  },
  {
    id: 'fc-5',
    grade: '6',
    topic: 'Đa dạng nấm',
    front: 'Vì sao pha nấm men làm bánh bằng nước sôi 90°C thì bột không nở?',
    back: 'Nấm men (Saccharomyces) là sinh vật sống. Nước sôi làm chết tế bào nấm men nên không diễn ra quá trình lên men tạo khí CO₂; nhiệt độ tối ưu khoảng 30–38°C.',
  },
  {
    id: 'fc-6',
    grade: '6',
    topic: 'An toàn nấm',
    front: 'Có đúng là chỉ nấm màu sặc sỡ mới có độc, còn nấm màu trắng luôn ăn được không?',
    back: 'SAI! Màu sắc không quyết định tính độc. Nhiều loài nấm độc chết người (như nấm độc tán trắng) có màu trắng hoàn toàn.',
  },
];
