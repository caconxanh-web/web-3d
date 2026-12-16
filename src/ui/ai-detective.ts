import { loadMetrics, updateMetrics } from '../data/progress-store';

interface DetectiveCase {
  id: string;
  title: string;
  topic: string;
  aiClaim: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const DETECTIVE_CASES: readonly DetectiveCase[] = [
  {
    id: 'case-nam-1',
    title: 'Tình huống 1 — Nhầm giới sinh vật (Bài Đa dạng Nấm)',
    topic: 'Đa dạng nấm',
    aiClaim:
      'AI nhận xét: "Nấm mọc từ đất, có chân và mũ giống cây nên thuộc giới Thực vật, có thể tự quang hợp tạo chất hữu cơ."',
    options: [
      'AI nói đúng vì nấm có rễ bám vào đất giống thực vật.',
      'AI sai: Nấm thuộc giới Nấm, KHÔNG có lục lạp nên không quang hợp mà sống dị dưỡng.',
      'AI sai: Nấm là động vật bậc thấp vì không có hoa.',
    ],
    correctIndex: 1,
    explanation:
      'Chính xác! Nấm thuộc giới Nấm riêng biệt, tế bào nấm không có lục lạp nên sống dị dưỡng (hoại sinh, kí sinh hoặc cộng sinh).',
  },
  {
    id: 'case-nam-2',
    title: 'Tình huống 2 — An toàn vệ sinh thực phẩm (Nấm mốc)',
    topic: 'Đa dạng nấm',
    aiClaim:
      'AI khuyên: "Bánh mì chỉ bị mốc một đốm xanh nhỏ ở góc, chỉ cần cắt bỏ phần đốm xanh là ăn phần còn lại hoàn toàn an toàn."',
    options: [
      'AI sai: Hệ sợi nấm và độc tố vi nấm đã lan sâu bên trong lát bánh mì dù mắt thường chưa thấy.',
      'AI nói đúng miễn là cắt rộng ra khoảng 1 cm quanh đốm mốc.',
      'AI nói đúng nếu nướng lại bánh mì trong 1 phút.',
    ],
    correctIndex: 0,
    explanation:
      'Tuyệt vời! Đốm xanh chỉ là phần bào tử trên bề mặt; hệ sợi nấm và độc tố vi nấm đã xâm nhập sâu vào bên trong nên phải bỏ cả phần thực phẩm bị mốc.',
  },
  {
    id: 'case-nam-3',
    title: 'Tình huống 3 — Nhận diện nấm độc ngoài tự nhiên',
    topic: 'An toàn nấm',
    aiClaim:
      'AI khẳng định: "Chỉ những loài nấm có màu sắc sặc sỡ mới có độc, còn nấm màu trắng trơn thì luôn ăn được."',
    options: [
      'AI nói đúng vì thiên nhiên luôn dùng màu sặc sỡ để cảnh báo độc.',
      'AI sai: Màu sắc không quyết định tính độc; nhiều loài nấm độc chết người có màu trắng hoàn toàn.',
      'AI sai: Chỉ nấm màu nâu mới có độc.',
    ],
    correctIndex: 1,
    explanation:
      'Chính xác! Nấm độc tán trắng (Amanita verna) có màu trắng rất giống nấm ăn được nhưng chứa độc tố cực mạnh. Tuyệt đối không hái nấm lạ ngoài tự nhiên!',
  },
  {
    id: 'case-tebao-1',
    title: 'Tình huống 4 — Tế bào nhân sơ và nhân thực',
    topic: 'Tế bào',
    aiClaim:
      'AI giải thích: "Vi khuẩn là sinh vật đơn bào nên tế bào vi khuẩn có màng nhân rất dày bao bọc lấy DNA."',
    options: [
      'AI sai: Vi khuẩn là tế bào nhân sơ, chỉ có vùng nhân và KHÔNG có màng nhân bao bọc.',
      'AI nói đúng vì mọi tế bào đều phải có màng nhân.',
      'AI sai: Vi khuẩn không có vật chất di truyền DNA.',
    ],
    correctIndex: 0,
    explanation:
      'Chuẩn SGK! Vi khuẩn là tế bào nhân sơ nên vật chất di truyền (DNA vòng) nằm tự do ở vùng nhân, không có màng nhân.',
  },
  {
    id: 'case-tebao-2',
    title: 'Tình huống 5 — So sánh tế bào động vật và thực vật',
    topic: 'Tế bào',
    aiClaim:
      'AI nhận xét: "Tế bào động vật có nhiều lục lạp và thành cellulose cứng chắc giúp con vật đứng vững."',
    options: [
      'AI nói đúng vì động vật ăn cỏ cũng có lục lạp.',
      'AI sai: Lục lạp và thành tế bào cellulose chỉ có ở tế bào thực vật, KHÔNG có ở tế bào động vật.',
      'AI sai: Tế bào động vật không có màng sinh chất.',
    ],
    correctIndex: 1,
    explanation:
      'Chính xác! Tế bào động vật không có thành tế bào cellulose và không có lục lạp (động vật sống dị dưỡng, không quang hợp).',
  },
];

interface SampleClassState {
  edibleWhite: number;
  mold: number;
  toxicColorful: number;
}

export function renderAiDetectivePage(container: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';

  const head = document.createElement('div');
  head.className = 'viewer-header';
  const titleBox = document.createElement('div');
  const h1 = document.createElement('h1');
  h1.textContent = 'Xưởng Dạy AI & Thám Tử Bắt Lỗi AI';
  const sub = document.createElement('p');
  sub.textContent =
    'Học sinh làm chủ công nghệ: tự huấn luyện mô hình phân loại nấm trên trình duyệt (miễn phí API), trải nghiệm "Bẫy dữ liệu nấm độc trắng" và thi bắt lỗi ngụy biện khoa học của AI.';
  titleBox.append(h1, sub);
  head.append(titleBox);

  // ===== Part A: Đấu trường Thám tử bắt lỗi AI =====
  const detSection = document.createElement('section');
  detSection.className = 'section-head';
  detSection.style.marginTop = '8px';
  const detH2 = document.createElement('h2');
  detH2.textContent = '1. Đấu trường "Thám tử bắt lỗi AI" (5 tình huống kinh điển)';
  const detP = document.createElement('p');
  detP.textContent =
    'AI cố tình cài cắm ngộ nhận khoa học phổ biến. Em hãy đối chiếu SGK KHTN 6 và chỉ ra điểm sai của AI!';
  detSection.append(detH2, detP);

  const scoreBanner = document.createElement('div');
  scoreBanner.className = 'philo-banner';
  scoreBanner.id = 'detectiveScore';

  const syncScoreBanner = () => {
    const m = loadMetrics();
    const rate =
      m.aiDetectiveAttempts > 0
        ? Math.round((m.aiDetectiveCorrect / m.aiDetectiveAttempts) * 100)
        : 0;
    scoreBanner.textContent = `📊 Thành tích Thám tử của em: Đã bắt lỗi đúng ${m.aiDetectiveCorrect}/${m.aiDetectiveAttempts} lượt (${rate}%).`;
  };
  syncScoreBanner();

  const casesGrid = document.createElement('div');
  casesGrid.className = 'detective-grid';

  for (const c of DETECTIVE_CASES) {
    const card = document.createElement('article');
    card.className = 'panel detective-card';

    const tag = document.createElement('span');
    tag.className = 'cell-card-badge';
    tag.textContent = c.topic;

    const title = document.createElement('h3');
    title.textContent = c.title;

    const claim = document.createElement('blockquote');
    claim.className = 'ai-claim';
    claim.textContent = c.aiClaim;

    const optsBox = document.createElement('div');
    optsBox.className = 'detective-options';

    const fb = document.createElement('p');
    fb.className = 'quiz-result';
    fb.setAttribute('aria-live', 'polite');

    let answered = false;

    c.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'detective-opt-btn';
      btn.textContent = optText;
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const ok = idx === c.correctIndex;
        updateMetrics((m) => {
          m.aiDetectiveAttempts += 1;
          if (ok) m.aiDetectiveCorrect += 1;
        });
        syncScoreBanner();

        btn.setAttribute('aria-pressed', 'true');
        fb.className = ok ? 'quiz-result ok' : 'quiz-result no';
        fb.textContent = ok
          ? `✅ Bắt lỗi thành công! ${c.explanation}`
          : `❌ Chưa chính xác. ${c.explanation}`;
      });
      optsBox.append(btn);
    });

    card.append(tag, title, claim, optsBox, fb);
    casesGrid.append(card);
  }

  // ===== Part B: Xưởng Dạy AI Phân Loại Nấm & Bẫy Nấm Độc Trắng =====
  const trainHead = document.createElement('div');
  trainHead.className = 'section-head';
  const trainH2 = document.createElement('h2');
  trainH2.textContent = '2. Xưởng Tự Dạy AI Phân Loại Nấm & Trải Nghiệm "Bẫy Dữ Liệu"';
  const trainP = document.createElement('p');
  trainP.textContent =
    'Nạp các thẻ mẫu vật vào 3 nhóm để huấn luyện AI ngay trên trình duyệt, sau đó thử đưa "Nấm độc tán trắng" vào để chứng kiến giới hạn của AI!';
  trainHead.append(trainH2, trainP);

  const trainCard = document.createElement('section');
  trainCard.className = 'panel';

  const samples: SampleClassState = {
    edibleWhite: 4,
    mold: 3,
    toxicColorful: 3,
  };

  const trainGrid = document.createElement('div');
  trainGrid.className = 'train-grid';

  const counters = new Map<keyof SampleClassState, HTMLElement>();

  const classes: { key: keyof SampleClassState; name: string; desc: string; sampleName: string }[] =
    [
      {
        key: 'edibleWhite',
        name: '🍄 Nhóm 1: Nấm ăn thông dụng',
        desc: 'Nấm rơm, nấm bào ngư, nấm kim châm (đa số màu trắng / nâu nhạt)',
        sampleName: '+ Nạp thêm ảnh Nấm ăn màu trắng',
      },
      {
        key: 'mold',
        name: '🍞 Nhóm 2: Nấm mốc hỏng thực phẩm',
        desc: 'Bánh mì mốc xanh, trái cây mốc trắng sợi bông',
        sampleName: '+ Nạp thêm ảnh Nấm mốc',
      },
      {
        key: 'toxicColorful',
        name: '☠️ Nhóm 3: Nấm độc cảnh báo',
        desc: 'Nấm đỏ chấm trắng, nấm màu vàng cam sặc sỡ',
        sampleName: '+ Nạp thêm ảnh Nấm độc sặc sỡ',
      },
    ];

  for (const cls of classes) {
    const box = document.createElement('div');
    box.className = 'train-box';
    const h3 = document.createElement('h3');
    h3.textContent = cls.name;
    const p = document.createElement('p');
    p.className = 'small';
    p.textContent = cls.desc;

    const countEl = document.createElement('p');
    countEl.className = 'sim-readout';
    countEl.textContent = `Số mẫu đã dạy AI: ${samples[cls.key]} ảnh`;
    counters.set(cls.key, countEl);

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.textContent = cls.sampleName;
    addBtn.addEventListener('click', () => {
      samples[cls.key] += 1;
      countEl.textContent = `Số mẫu đã dạy AI: ${samples[cls.key]} ảnh`;
      updateMetrics((m) => {
        m.aiTrainSamples += 1;
      });
    });

    box.append(h3, p, countEl, addBtn);
    trainGrid.append(box);
  }

  const trapBox = document.createElement('div');
  trapBox.className = 'trap-box';

  const trapBtn = document.createElement('button');
  trapBtn.type = 'button';
  trapBtn.id = 'bRunTrap';
  trapBtn.className = 'cta-primary';
  trapBtn.textContent = '⚠️ Thử nghiệm Bẫy: Đưa ảnh "Nấm Độc Tán Trắng" vào AI vừa dạy';

  const trapResult = document.createElement('div');
  trapResult.id = 'trapResult';
  trapResult.className = 'ans';
  trapResult.setAttribute('aria-live', 'polite');

  trapBtn.addEventListener('click', () => {
    const total = samples.edibleWhite + samples.mold + samples.toxicColorful;
    const wrongConfidence = Math.min(
      96,
      Math.max(72, Math.round((samples.edibleWhite / Math.max(1, total)) * 100 + 48)),
    );
    trapResult.textContent = '';

    const alertP = document.createElement('p');
    alertP.className = 'no';
    alertP.textContent = `🤖 Dự đoán SAI của AI: "Nấm ăn thông dụng (độ tin cậy ${wrongConfidence}%)" — vì AI thấy nấm có màu trắng giống các mẫu Nấm ăn em đã dạy!`;

    const lessonP = document.createElement('p');
    lessonP.className = 'ok';
    lessonP.textContent =
      '💡 Bài học AI có trách nhiệm: AI chỉ so khớp màu sắc/hình dạng bề ngoài theo tập dữ liệu mẫu (dữ liệu bị lệch sẽ sinh kết luận sai chết người). TUYỆT ĐỐI không dùng app AI để nhận diện và hái nấm lạ ngoài tự nhiên!';

    trapResult.append(alertP, lessonP);
  });

  trapBox.append(trapBtn, trapResult);
  trainCard.append(trainGrid, trapBox);

  wrap.append(head, detSection, scoreBanner, casesGrid, trainHead, trainCard);
  container.append(wrap);
}
