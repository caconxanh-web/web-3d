export type TropismExpId =
  | 'huong-sang'
  | 'huong-hoa'
  | 'huong-nuoc'
  | 'huong-trong-luc'
  | 'huong-tiep-xuc'
  | 'trinh-nu'
  | 'bat-ruoi'
  | 'bo-cong-anh';

export type TropismCategory = 'huong-dong' | 'ung-dong-khong-st' | 'ung-dong-st';

export interface TropismExpMeta {
  id: TropismExpId;
  num: number;
  icon: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: TropismCategory;
  categoryLabel: string;
  durationDays: number;
  unitLabel: 'days' | 'hours' | 'trigger';
  controlLabel: string;
  experimentLabel: string;
  metric1Label: string;
  metric2Label: string;
  analysis: string;
  toggleLabel: string;
  hasTimeline: boolean;
}

export const TROPISM_EXPERIMENTS: readonly TropismExpMeta[] = [
  {
    id: 'huong-sang',
    num: 1,
    icon: '☀️',
    title: '1. Hướng sáng & Cơ chế Auxin',
    shortTitle: '1. Hướng sáng',
    subtitle: 'Auxin dịch chuyển về phía tối',
    category: 'huong-dong',
    categoryLabel: 'I. Tính hướng động',
    durationDays: 5,
    unitLabel: 'days',
    controlLabel: 'a) Chậu đối chứng (đủ sáng)',
    experimentLabel: 'b) Chậu thí nghiệm (lỗ sáng)',
    metric1Label: 'Góc cong thân cây',
    metric2Label: 'Auxin tối / sáng',
    analysis:
      'Bấm "Chạy" để quan sát 2 chậu sinh trưởng từ Ngày 0 đến Ngày 5. Chậu đối chứng (đủ sáng) mọc thẳng đứng. Trong khi chậu thí nghiệm (lỗ bên) có Auxin tập trung về phía khuất sáng làm tế bào phía đó dãn dài nhanh hơn → thân uốn cong về phía khe sáng (hướng sáng dương).',
    toggleLabel: 'Tia sáng, Auxin & mũi tên',
    hasTimeline: true,
  },
  {
    id: 'huong-hoa',
    num: 2,
    icon: '🧪',
    title: '2. Hướng hóa (Phân khoáng & Chất độc)',
    shortTitle: '2. Hướng hóa',
    subtitle: 'Khoáng (+) & độc (-)',
    category: 'huong-dong',
    categoryLabel: 'I. Tính hướng động',
    durationDays: 10,
    unitLabel: 'days',
    controlLabel: 'a) Chậu đối chứng (đất đồng nhất)',
    experimentLabel: 'b) Chậu thí nghiệm (hóa chất)',
    metric1Label: 'Chiều dài / góc rễ',
    metric2Label: 'Kiểu phản ứng',
    analysis:
      'Hướng hóa là phản ứng sinh trưởng của cơ quan thực vật đối với chất hóa học (khoáng, chất hữu cơ, chất độc). Ở chậu thí nghiệm, rễ uốn cong hướng về vùng phân khoáng (hướng hóa dương) và uốn cong tránh xa vùng chứa chất độc (hướng hóa âm).',
    toggleLabel: 'Khuếch tán hóa chất & mũi tên',
    hasTimeline: true,
  },
  {
    id: 'huong-nuoc',
    num: 3,
    icon: '💧',
    title: '3. Hướng nước (Gần bầu nước xốp)',
    shortTitle: '3. Hướng nước',
    subtitle: 'Rễ vươn về phía ẩm',
    category: 'huong-dong',
    categoryLabel: 'I. Tính hướng động',
    durationDays: 10,
    unitLabel: 'days',
    controlLabel: 'a) Chậu đối chứng (đất ẩm đều)',
    experimentLabel: 'b) Chậu thí nghiệm (bầu nước xốp)',
    metric1Label: 'Chiều dài / góc rễ',
    metric2Label: 'Kiểu phản ứng',
    analysis:
      'Hướng nước là trường hợp đặc biệt của hướng hóa. Khi đất khô không đều, rễ cây ở chậu thí nghiệm uốn cong tìm tới bầu nước xốp thấm ẩm ở thành phải (hướng nước dương), giúp cây hấp thụ đủ nước để sinh trưởng.',
    toggleLabel: 'Vùng ẩm & mũi tên nước',
    hasTimeline: true,
  },
  {
    id: 'huong-trong-luc',
    num: 4,
    icon: '🌍',
    title: '4. Hướng trọng lực (Rễ & Thân)',
    shortTitle: '4. Hướng trọng lực',
    subtitle: '0°, 90°, 180° & Clinostat',
    category: 'huong-dong',
    categoryLabel: 'I. Tính hướng động',
    durationDays: 5,
    unitLabel: 'days',
    controlLabel: 'a) Chậu đối chứng (thẳng đứng 0°)',
    experimentLabel: 'b) Chậu thí nghiệm (đặt nghiêng / quay)',
    metric1Label: 'Góc uốn thân / rễ',
    metric2Label: 'Auxin dưới / trên',
    analysis:
      'Khi đặt nằm ngang (90°), Auxin dồn xuống mặt dưới kích thích tế bào thân dưới dãn dài hơn → thân uốn cong lên (hướng trọng lực âm), nhưng lại ức chế tế bào rễ dưới → rễ uốn cong xuống (hướng trọng lực dương). Khi quay Clinostat liên tục, lực hấp dẫn tác động đều nên cây mọc thẳng!',
    toggleLabel: 'Vector trọng lực & Auxin',
    hasTimeline: true,
  },
  {
    id: 'huong-tiep-xuc',
    num: 5,
    icon: '🌿',
    title: '5. Hướng tiếp xúc (Leo giàn)',
    shortTitle: '5. Hướng tiếp xúc',
    subtitle: 'Tua cuốn leo cọc tre',
    category: 'huong-dong',
    categoryLabel: 'I. Tính hướng động',
    durationDays: 10,
    unitLabel: 'days',
    controlLabel: 'a) Thí nghiệm (có cọc tre)',
    experimentLabel: 'b) Đối chứng (không có cọc)',
    metric1Label: 'Số vòng quấn tua cuốn',
    metric2Label: 'Mặt ngoài tua cuốn',
    analysis:
      'Khi tua cuốn chạm vào cọc tre, Auxin di chuyển sang mặt KHÔNG tiếp xúc (mặt ngoài) làm tế bào mặt ngoài dãn dài nhanh hơn → tua cuốn quấn chặt quanh cọc giúp thân cây leo vươn cao đón ánh sáng.',
    toggleLabel: 'Hiển thị Auxin mặt ngoài tua cuốn',
    hasTimeline: true,
  },
  {
    id: 'trinh-nu',
    num: 6,
    icon: '🌸',
    title: '6. Cây Trinh nữ — Ứng động không sinh trưởng',
    shortTitle: '6. Cây Trinh nữ',
    subtitle: 'Cụp lá khi va chạm',
    category: 'ung-dong-khong-st',
    categoryLabel: 'II. Ứng động (không sinh trưởng)',
    durationDays: 1,
    unitLabel: 'trigger',
    controlLabel: '',
    experimentLabel: '',
    metric1Label: 'Trạng thái lá',
    metric2Label: 'Sức trương thể phình',
    analysis:
      'Ứng động không sinh trưởng diễn ra rất nhanh và có thể phục hồi. Khi chạm cơ học vào lá trinh nữ, tín hiệu kích thích làm bơm ion K⁺, Cl⁻ ở thể phình cuống lá → nước rút mạnh khỏi tế bào phía dưới thể phình → lá chét khép lại và cuống lá cụp xuống ngay lập tức.',
    toggleLabel: 'Hiển thị dòng ion K⁺, Cl⁻ & H₂O',
    hasTimeline: false,
  },
  {
    id: 'bat-ruoi',
    num: 7,
    icon: '🪲',
    title: '7. Cây Bắt ruồi — Ứng động săn mồi',
    shortTitle: '7. Cây Bắt ruồi',
    subtitle: 'Sóng điện lan truyền',
    category: 'ung-dong-khong-st',
    categoryLabel: 'II. Ứng động (không sinh trưởng)',
    durationDays: 1,
    unitLabel: 'trigger',
    controlLabel: '',
    experimentLabel: '',
    metric1Label: 'Trạng thái bẫy',
    metric2Label: 'Cơ chế lan truyền',
    analysis:
      'Khi côn trùng chạm vào các lông cảm giác bên trong bẫy cây bắt ruồi, kích thích tạo ra xung điện thế lan truyền dạng sóng qua mô lá, làm thay đổi sức trương nước đột ngột → hai nửa bẫy khép chặt giữ chặt con mồi trong chớp mắt!',
    toggleLabel: 'Hiển thị sóng lan truyền kích thích',
    hasTimeline: false,
  },
  {
    id: 'bo-cong-anh',
    num: 8,
    icon: '🌼',
    title: '8. Hoa Bồ công anh — Ứng động sinh trưởng',
    shortTitle: '8. Hoa Bồ công anh',
    subtitle: 'Chu kì nở/khép ngày đêm',
    category: 'ung-dong-st',
    categoryLabel: 'II. Ứng động (sinh trưởng)',
    durationDays: 24,
    unitLabel: 'hours',
    controlLabel: '',
    experimentLabel: '',
    metric1Label: 'Mặt trên cánh hoa',
    metric2Label: 'Mặt dưới cánh hoa',
    analysis:
      'Ứng động sinh trưởng diễn ra chậm theo chu kì ánh sáng ngày – đêm (0h → 24h). Trời sáng, mặt trên cánh hoa sinh trưởng nhanh hơn mặt dưới → hoa nở rộ đón ánh nắng. Chạng vạng tối, mặt dưới sinh trưởng nhanh hơn mặt trên → hoa khép lại.',
    toggleLabel: 'Tương quan sinh trưởng 2 mặt',
    hasTimeline: true,
  },
];

export interface TropismKnowledgeCard {
  badge: string;
  title: string;
  points: string[];
}

export const TROPISM_KNOWLEDGE: readonly TropismKnowledgeCard[] = [
  {
    badge: 'Khái niệm cốt lõi',
    title: '1. Cảm ứng ở thực vật là gì?',
    points: [
      'Là sự tiếp nhận và trả lời của thực vật đối với các kích thích từ môi trường (ánh sáng, nước, chất hóa học, trọng lực, tiếp xúc, nhiệt độ).',
      'Thường diễn ra chậm, biểu hiện chủ yếu qua sự vận động sinh trưởng của các cơ quan (thân, rễ, tua cuốn, lá, cánh hoa).',
    ],
  },
  {
    badge: 'Phân loại',
    title: '2. Phân biệt Hướng động và Ứng động',
    points: [
      'Hướng động: Phản ứng sinh trưởng có hướng (về phía kích thích: hướng động dương; tránh xa: hướng động âm). Gồm: hướng sáng, hướng hóa, hướng nước, hướng trọng lực, hướng tiếp xúc.',
      'Ứng động: Phản ứng không phụ thuộc vào hướng kích thích (chia làm ứng động sinh trưởng như hoa nở/khép và ứng động không sinh trưởng như cây trinh nữ, cây bắt ruồi).',
    ],
  },
  {
    badge: 'Cơ chế',
    title: '3. Vai trò của hormone Auxin & Sức trương nước',
    points: [
      'Auxin phân bố không đều giữa hai phía cơ quan gây ra sự dãn dài tế bào khác nhau → cơ quan uốn cong (thân hướng sáng dương, rễ hướng trọng lực dương).',
      'Thay đổi sức trương nước (qua dòng ion K⁺, Cl⁻, H₂O) tại thể phình cuống lá tạo nên các phản ứng nhanh ở cây trinh nữ và cây bắt ruồi.',
    ],
  },
  {
    badge: 'Ứng dụng thực tiễn',
    title: '4. Vận dụng trong trồng trọt & đời sống',
    points: [
      'Làm giàn leo cho bầu, bí, mướp, dưa leo (hướng tiếp xúc).',
      'Tưới nước, bón phân đúng vị trí xung quanh gốc rễ (hướng nước, hướng hóa dương).',
      'Điều chỉnh ánh sáng hợp lí cho cây trồng trong nhà kính, làm rau mầm, tỉa cành đón sáng.',
    ],
  },
];

export type QuizTopic =
  | 'all'
  | 'khai-niem'
  | 'huong-dong'
  | 'ung-dong'
  | 'ung-dung';

export interface TropismQuizQuestion {
  id: string;
  topic: Exclude<QuizTopic, 'all'>;
  topicLabel: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const TROPISM_QUIZ: readonly TropismQuizQuestion[] = [
  {
    id: 'tq-1',
    topic: 'khai-niem',
    topicLabel: 'Khái niệm & Đặc điểm',
    question: 'Cảm ứng ở thực vật được định nghĩa là gì?',
    options: [
      'Sự di chuyển toàn bộ cơ thể thực vật từ nơi này sang nơi khác.',
      'Sự tiếp nhận và trả lời của thực vật đối với các kích thích từ môi trường.',
      'Quá trình quang hợp và hô hấp diễn ra ở lá cây.',
      'Sự rụng lá định kì của thực vật vào mùa thu.',
    ],
    correctIndex: 1,
    explanation: 'Cảm ứng ở thực vật là sự tiếp nhận và trả lời của thực vật đối với các kích thích từ môi trường, biểu hiện qua vận động của các cơ quan, bộ phận.',
  },
  {
    id: 'tq-2',
    topic: 'khai-niem',
    topicLabel: 'Khái niệm & Đặc điểm',
    question: 'So với cảm ứng ở động vật, đa số cảm ứng ở thực vật có đặc điểm nào?',
    options: [
      'Xảy ra rất nhanh và nhờ hệ thần kinh trung ương.',
      'Chỉ xảy ra ở rễ cây, không xảy ra ở thân và lá.',
      'Thường diễn ra chậm, khó nhận biết bằng mắt thường trong thời gian ngắn.',
      'Hoàn toàn không phụ thuộc vào môi trường sống.',
    ],
    correctIndex: 2,
    explanation: 'Đa số cảm ứng ở thực vật liên quan tới sự sinh trưởng tế bào nên diễn ra chậm (vài giờ đến vài ngày), trừ một số ứng động nhanh như trinh nữ.',
  },
  {
    id: 'tq-3',
    topic: 'huong-dong',
    topicLabel: 'Hướng động & Auxin',
    question: 'Khi đặt chậu cây trong hộp kín chỉ có 1 khe sáng bên phải, thân cây uốn cong sang phải. Đây là hiện tượng gì?',
    options: [
      'Hướng sáng âm',
      'Hướng sáng dương',
      'Hướng trọng lực dương',
      'Ứng động sinh trưởng',
    ],
    correctIndex: 1,
    explanation: 'Thân cây uốn cong về phía nguồn sáng được gọi là hướng sáng dương.',
  },
  {
    id: 'tq-4',
    topic: 'huong-dong',
    topicLabel: 'Hướng động & Auxin',
    question: 'Vì sao thân cây uốn cong về phía khe sáng trong thí nghiệm hướng sáng?',
    options: [
      'Auxin tập trung nhiều ở phía có ánh sáng làm tế bào dãn nhanh.',
      'Auxin di chuyển về phía khuất sáng, kích thích tế bào phía tối dãn dài nhanh hơn.',
      'Phía có ánh sáng bị mất hết nước nên co lại.',
      'Rễ cây đẩy thân nghiêng sang phía có sáng.',
    ],
    correctIndex: 1,
    explanation: 'Auxin dịch chuyển sang phía không được chiếu sáng (phía tối), làm tế bào ở phía tối dãn dài nhanh hơn phía sáng → thân cong về phía sáng.',
  },
  {
    id: 'tq-5',
    topic: 'huong-dong',
    topicLabel: 'Hướng động & Auxin',
    question: 'Khi đặt một cây non nằm ngang (90°), thân và rễ cây sẽ phản ứng như thế nào?',
    options: [
      'Thân cong xuống đất, rễ cong lên trời.',
      'Cả thân và rễ đều mọc thẳng nằm ngang mãi mãi.',
      'Thân cong lên trên (hướng trọng lực âm), rễ cong xuống dưới (hướng trọng lực dương).',
      'Cả thân và rễ đều cong lên trên.',
    ],
    correctIndex: 2,
    explanation: 'Dưới tác động trọng lực, Auxin dồn xuống mặt dưới kích thích tế bào thân dãn nhanh (cong lên) nhưng lại ức chế tế bào rễ (cong xuống).',
  },
  {
    id: 'tq-6',
    topic: 'huong-dong',
    topicLabel: 'Hướng động & Auxin',
    question: 'Thí nghiệm quay chậu cây chậm trên máy Clinostat nhằm mục đích gì?',
    options: [
      'Tạo lực hút mạnh hơn cho rễ cây.',
      'Loại bỏ tác động một chiều của trọng lực lên cây.',
      'Cung cấp thêm khí oxygen cho lá.',
      'Làm tăng lượng nước trong đất.',
    ],
    correctIndex: 1,
    explanation: 'Quay Clinostat liên tục giúp trọng lực tác động đều lên mọi phía của cây nên cây mọc thẳng ngang bình thường.',
  },
  {
    id: 'tq-7',
    topic: 'huong-dong',
    topicLabel: 'Hướng động & Auxin',
    question: 'Rễ cây mọc hướng về phía có phân khoáng và tránh xa vùng chứa chất độc là biểu hiện của:',
    options: [
      'Hướng sáng dương và hướng sáng âm.',
      'Hướng hóa dương (với phân khoáng) và hướng hóa âm (với chất độc).',
      'Ứng động không sinh trưởng.',
      'Hướng tiếp xúc dương.',
    ],
    correctIndex: 1,
    explanation: 'Hướng hóa giúp rễ tìm kiếm nguồn dinh dưỡng (dương) và tránh xa các chất gây hại (âm).',
  },
  {
    id: 'tq-8',
    topic: 'huong-dong',
    topicLabel: 'Hướng động & Auxin',
    question: 'Tua cuốn của cây đậu, bầu, bí quấn quanh cọc tre là ví dụ điển hình của kiểu cảm ứng nào?',
    options: ['Hướng nước', 'Hướng sáng', 'Hướng tiếp xúc', 'Hướng trọng lực'],
    correctIndex: 2,
    explanation: 'Khi tiếp xúc với giá thể, mặt ngoài tua cuốn dãn dài nhanh hơn làm tua quấn chặt lấy cọc — đây là hướng tiếp xúc.',
  },
  {
    id: 'tq-9',
    topic: 'huong-dong',
    topicLabel: 'Hướng động & Auxin',
    question: 'Trong thí nghiệm hướng nước, rễ cây uốn cong về phía bầu nước xốp là:',
    options: [
      'Hướng nước dương',
      'Hướng nước âm',
      'Hướng sáng dương',
      'Ứng động sức trương',
    ],
    correctIndex: 0,
    explanation: 'Rễ cây luôn tìm về nơi có độ ẩm cao hơn để hút nước — đó là hướng nước dương.',
  },
  {
    id: 'tq-10',
    topic: 'ung-dong',
    topicLabel: 'Ứng động & Cơ chế',
    question: 'Cơ chế khiến lá cây trinh nữ cụp xuống nhanh chóng khi bị chạm tay vào là:',
    options: [
      'Sự sinh trưởng nhanh của tế bào mặt trên lá.',
      'Sự mất nước đột ngột làm giảm sức trương ở các tế bào thể phình cuống lá.',
      'Tác dụng của ánh sáng mặt trời mạnh.',
      'Quá trình quang hợp ngừng hoạt động.',
    ],
    correctIndex: 1,
    explanation: 'Kích thích cơ học gây bơm ion K⁺, Cl⁻ khiến nước rút khỏi tế bào thể phình, làm mất sức trương nên lá cụp nhanh.',
  },
  {
    id: 'tq-11',
    topic: 'ung-dong',
    topicLabel: 'Ứng động & Cơ chế',
    question: 'Hiện tượng hoa bồ công anh nở vào buổi sáng và khép lại vào buổi tối thuộc loại nào?',
    options: [
      'Hướng sáng dương',
      'Ứng động sinh trưởng (theo chu kì ngày – đêm)',
      'Hướng tiếp xúc',
      'Ứng động tổn thương',
    ],
    correctIndex: 1,
    explanation: 'Sự nở và khép của cánh hoa phụ thuộc vào tốc độ sinh trưởng không đều giữa mặt trên và mặt dưới cánh hoa theo nhiệt độ/ánh sáng.',
  },
  {
    id: 'tq-12',
    topic: 'ung-dong',
    topicLabel: 'Ứng động & Cơ chế',
    question: 'Điểm giống nhau giữa cây trinh nữ cụp lá và cây bắt ruồi khép bẫy là gì?',
    options: [
      'Cả hai đều là ứng động không sinh trưởng, diễn ra rất nhanh nhờ thay đổi sức trương nước.',
      'Cả hai đều do hormone Auxin phân bố lệch gây ra trong nhiều ngày.',
      'Cả hai đều chỉ xảy ra vào ban đêm.',
      'Cả hai đều thuộc nhóm hướng trọng lực.',
    ],
    correctIndex: 0,
    explanation: 'Cả hai đều là ứng động không sinh trưởng có tốc độ nhanh và có thể phục hồi trạng thái ban đầu.',
  },
  {
    id: 'tq-13',
    topic: 'ung-dung',
    topicLabel: 'Ứng dụng thực tiễn',
    question: 'Việc người nông dân làm giàn cho cây mướp, bầu, bí leo lên nhằm vận dụng kiểu cảm ứng nào?',
    options: ['Hướng nước', 'Hướng tiếp xúc', 'Ứng động nhiệt', 'Hướng hóa âm'],
    correctIndex: 1,
    explanation: 'Làm giàn tận dụng tính hướng tiếp xúc của tua cuốn và thân leo để cây vươn cao, quang hợp tốt hơn và cho nhiều quả.',
  },
  {
    id: 'tq-14',
    topic: 'ung-dung',
    topicLabel: 'Ứng dụng thực tiễn',
    question: 'Khi bón phân và tưới nước cho cây ăn quả, nên bón cách gốc một khoảng hợp lí theo tán lá vì:',
    options: [
      'Làm như vậy rễ cây sẽ bị khô lại.',
      'Rễ cây phát triển hướng về phía có nước và chất khoáng (hướng nước, hướng hóa dương), giúp bộ rễ lan rộng khỏe mạnh.',
      'Để ngăn ánh sáng chiếu vào thân cây.',
      'Tránh cho hoa nở quá sớm.',
    ],
    correctIndex: 1,
    explanation: 'Bón phân/tưới nước quanh rìa tán lá kích thích rễ lan rộng theo tính hướng nước và hướng hóa dương.',
  },
  {
    id: 'tq-15',
    topic: 'ung-dung',
    topicLabel: 'Ứng dụng thực tiễn',
    question: 'Trồng cây cảnh trong nhà cạnh cửa sổ, nếu muốn cây mọc thẳng đều ta nên làm gì?',
    options: [
      'Để nguyên chậu cây một hướng suốt cả năm.',
      'Che kín cửa sổ không cho ánh sáng vào.',
      'Định kì xoay chậu cây để mọi phía được đón ánh sáng đồng đều.',
      'Tưới nước nóng mỗi ngày.',
    ],
    correctIndex: 2,
    explanation: 'Xoay chậu cây định kì giúp ánh sáng phân bố đều quanh thân, hạn chế cây bị nghiêng hẳn về một phía do hướng sáng dương.',
  },
];
