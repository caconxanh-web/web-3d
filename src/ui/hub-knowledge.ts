import {
  CURRICULUM_MAP,
  EXTERNAL_PORTALS,
  FLASHCARDS_KHTN6,
  STRANDS,
  type GradeLevel,
  type StrandId,
} from '../data/curriculum';
import { updateMetrics } from '../data/progress-store';

export function renderKnowledgeHub(container: HTMLElement): void {
  updateMetrics((m) => {
    m.knowledgeViews += 1;
  });

  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';

  // ===== Hero Banner =====
  const hero = document.createElement('section');
  hero.className = 'hero';

  const heroLeft = document.createElement('div');
  const eyebrow = document.createElement('span');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = 'Cổng Học Tập Số KHTN • 4 Khối (6 – 7 – 8 – 9) • GDPT 2018';

  const h1 = document.createElement('h1');
  h1.textContent = 'Trạm Tri Thức & Hệ Sinh Thái Khoa Học Tự Nhiên 3D';

  const desc = document.createElement('p');
  desc.className = 'hero-desc';
  desc.textContent =
    'Hợp nhất kho học liệu 4 khối × 4 mạch nội dung, Phòng Lab Vẽ giấy → 3D, Thí nghiệm mô phỏng định lượng, Xưởng Dạy & Bắt lỗi AI, Trò chơi trực tiếp trên TV lớp học và Triển lãm STEM mã QR.';

  const actions = document.createElement('div');
  actions.className = 'hero-actions';

  const btnLab = document.createElement('a');
  btnLab.className = 'cta-primary';
  btnLab.href = '#lab-3d';
  btnLab.textContent = '🧬 Mở Phòng Lab 3D & Mô phỏng';

  const btnGame = document.createElement('a');
  btnGame.className = 'cta-secondary';
  btnGame.href = '#tro-choi';
  btnGame.textContent = '🎡 Vòng quay & Game Live trên TV';

  actions.append(btnLab, btnGame);
  heroLeft.append(eyebrow, h1, desc, actions);

  const heroRight = document.createElement('div');
  heroRight.className = 'hero-right-col';

  const statsGrid = document.createElement('div');
  statsGrid.className = 'hero-stats';
  const stats = [
    { value: '4×4', label: 'Khối lớp × Mạch KHTN' },
    { value: '4', label: 'Mô hình 3D xoay 360°' },
    { value: '4', label: 'Thí nghiệm mô phỏng' },
  ];
  for (const s of stats) {
    const card = document.createElement('div');
    card.className = 'stat-card';
    const v = document.createElement('span');
    v.className = 'stat-value';
    v.textContent = s.value;
    const l = document.createElement('span');
    l.className = 'stat-label';
    l.textContent = s.label;
    card.append(v, l);
    statsGrid.append(card);
  }

  const quickLaunch = document.createElement('div');
  quickLaunch.className = 'quick-launch';
  const qlTitle = document.createElement('span');
  qlTitle.className = 'small';
  qlTitle.style.fontWeight = '700';
  qlTitle.textContent = '✨ Truy cập nhanh hoạt động nổi bật:';

  const qlPills = document.createElement('div');
  qlPills.className = 'ql-pills';
  const shortcuts = [
    { href: '#cam-ung-thuc-vat', label: '🌱 Cảm ứng thực vật 3D (8 TN)' },
    { href: '#thuc-vat', label: '🌿 Tế bào Thực vật 3D' },
    { href: '#nam-dam', label: '🍄 Nấm đảm 3D' },
    { href: '#tro-choi', label: '🦆 Đua Vịt & UFO Live' },
    { href: '#lab-3d', label: '🧪 Lab pH & Mạch Ohm' },
    { href: '#ai-detective', label: '🕵️ Thám tử Bắt lỗi AI' },
  ];
  for (const sc of shortcuts) {
    const a = document.createElement('a');
    a.className = 'ql-pill';
    a.href = sc.href;
    a.textContent = sc.label;
    qlPills.append(a);
  }
  quickLaunch.append(qlTitle, qlPills);
  heroRight.append(statsGrid, quickLaunch);
  hero.append(heroLeft, heroRight);

  // ===== Pedagogical Philosophy Banner =====
  const philo = document.createElement('div');
  philo.className = 'philo-banner';
  const philoTitle = document.createElement('strong');
  philoTitle.textContent = 'Triết lý sư phạm: ';
  const philoText = document.createTextNode(
    'Không "ảo hóa" hoàn toàn KHTN và không để AI làm bài thay học sinh. 3D và thí nghiệm mô phỏng nâng tầm bản vẽ tay & mô hình STEM thật; học sinh chủ động dạy AI và bắt lỗi ngụy biện khoa học của AI.',
  );
  philo.append(philoTitle, philoText);

  // ===== Quick Links to Existing Teacher Portals =====
  const extHead = document.createElement('div');
  extHead.className = 'section-head';
  const extH2 = document.createElement('h2');
  extH2.textContent = 'Kho học liệu hợp nhất của Giáo viên';
  const extP = document.createElement('p');
  extP.textContent =
    'Liên kết trực tiếp kho bài ôn tập và sản phẩm trưng bày sẵn có để học sinh tra cứu tại một điểm duy nhất.';
  extHead.append(extH2, extP);

  const extGrid = document.createElement('div');
  extGrid.className = 'portal-link-grid';
  for (const p of EXTERNAL_PORTALS) {
    const a = document.createElement('a');
    a.className = 'portal-link-card';
    a.href = p.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';

    const t = document.createElement('h3');
    t.textContent = `${p.name} ↗`;
    const d = document.createElement('p');
    d.textContent = p.desc;
    const u = document.createElement('span');
    u.className = 'small';
    u.textContent = p.url;
    a.append(t, d, u);
    extGrid.append(a);
  }

  // ===== Filterable 4 Khối × 4 Mạch Matrix =====
  const mapHead = document.createElement('div');
  mapHead.className = 'section-head';
  const mapH2 = document.createElement('h2');
  mapH2.textContent = 'Bản đồ nội dung 4 Khối × 4 Mạch KHTN';
  const mapP = document.createElement('p');
  mapP.textContent = 'Chọn Khối lớp và Mạch nội dung để lọc nhanh bài học, thí nghiệm và trò chơi.';
  mapHead.append(mapH2, mapP);

  let selectedGrade: GradeLevel | 'all' = '6';
  let selectedStrand: StrandId | 'all' = 'all';

  const filterBar = document.createElement('div');
  filterBar.className = 'filter-bar';

  const gradeGroup = document.createElement('div');
  gradeGroup.className = 'filter-group';
  const gradeOptions: { id: GradeLevel | 'all'; label: string }[] = [
    { id: 'all', label: 'Tất cả 4 khối' },
    { id: '6', label: 'Lớp 6 (Mũi nhọn)' },
    { id: '7', label: 'Lớp 7' },
    { id: '8', label: 'Lớp 8' },
    { id: '9', label: 'Lớp 9' },
  ];

  const strandGroup = document.createElement('div');
  strandGroup.className = 'filter-group';
  const strandOptions: { id: StrandId | 'all'; label: string }[] = [
    { id: 'all', label: 'Tất cả 4 mạch' },
    ...STRANDS.map((s) => ({ id: s.id as StrandId | 'all', label: s.short })),
  ];

  const cardsContainer = document.createElement('div');
  cardsContainer.className = 'curriculum-grid';
  cardsContainer.id = 'curriculumGrid';

  const renderCards = () => {
    cardsContainer.textContent = '';
    const filtered = CURRICULUM_MAP.filter(
      (item) =>
        (selectedGrade === 'all' || item.grade === selectedGrade) &&
        (selectedStrand === 'all' || item.strand === selectedStrand),
    );

    for (const item of filtered) {
      const card = document.createElement('article');
      card.className = 'curriculum-card';

      const topRow = document.createElement('div');
      topRow.className = 'curriculum-meta';

      const gradeBadge = document.createElement('span');
      gradeBadge.className = 'cell-card-badge';
      gradeBadge.textContent = `KHTN Lớp ${item.grade} • ${item.strandName}`;

      const statusBadge = document.createElement('span');
      statusBadge.className =
        item.status === 'san-sang' ? 'status-pill ready' : 'status-pill roadmap';
      statusBadge.textContent =
        item.status === 'san-sang'
          ? 'Sẵn sàng'
          : item.status === 'giai-doan-2'
            ? 'Giai đoạn 2'
            : 'Giai đoạn 3';

      topRow.append(gradeBadge, statusBadge);

      const h3 = document.createElement('h3');
      h3.textContent = item.title;

      const ul = document.createElement('ul');
      ul.className = 'fb';
      for (const h of item.highlights) {
        const li = document.createElement('li');
        li.textContent = h;
        ul.append(li);
      }

      card.append(topRow, h3, ul);

      if (item.actionHref && item.actionLabel) {
        const link = document.createElement('a');
        link.className = 'card-link';
        link.href = item.actionHref;
        link.textContent = `${item.actionLabel} →`;
        card.append(link);
      }

      cardsContainer.append(card);
    }
  };

  const gradeButtons: HTMLButtonElement[] = [];
  for (const opt of gradeOptions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = opt.label;
    btn.setAttribute('aria-pressed', String(opt.id === selectedGrade));
    btn.addEventListener('click', () => {
      selectedGrade = opt.id;
      for (const b of gradeButtons) b.setAttribute('aria-pressed', String(b === btn));
      renderCards();
    });
    gradeButtons.push(btn);
    gradeGroup.append(btn);
  }

  const strandButtons: HTMLButtonElement[] = [];
  for (const opt of strandOptions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = opt.label;
    btn.setAttribute('aria-pressed', String(opt.id === selectedStrand));
    btn.addEventListener('click', () => {
      selectedStrand = opt.id;
      for (const b of strandButtons) b.setAttribute('aria-pressed', String(b === btn));
      renderCards();
    });
    strandButtons.push(btn);
    strandGroup.append(btn);
  }

  filterBar.append(gradeGroup, strandGroup);
  renderCards();

  // ===== Flashcards (Thẻ ghi nhớ nhanh KHTN 6) =====
  const fcHead = document.createElement('div');
  fcHead.className = 'section-head';
  const fcH2 = document.createElement('h2');
  fcH2.textContent = 'Thẻ ghi nhớ nhanh (KHTN 6 — Tế bào & Đa dạng Nấm)';
  const fcP = document.createElement('p');
  fcP.textContent = 'Chạm vào thẻ để lật xem đáp án chuẩn SGK.';
  fcHead.append(fcH2, fcP);

  const fcGrid = document.createElement('div');
  fcGrid.className = 'flashcard-grid';
  for (const fc of FLASHCARDS_KHTN6) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'flashcard';
    btn.setAttribute('aria-pressed', 'false');

    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = `${fc.topic} • Lớp ${fc.grade}`;

    const text = document.createElement('p');
    text.className = 'flashcard-text';
    text.textContent = fc.front;

    const hint = document.createElement('span');
    hint.className = 'small';
    hint.textContent = 'Chạm để lật xem đáp án ↻';

    btn.append(tag, text, hint);
    btn.addEventListener('click', () => {
      const flipped = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(flipped));
      text.textContent = flipped ? fc.back : fc.front;
      hint.textContent = flipped ? 'Đáp án chuẩn SGK (chạm để quay lại)' : 'Chạm để lật xem đáp án ↻';
    });
    fcGrid.append(btn);
  }

  wrap.append(hero, philo, extHead, extGrid, mapHead, filterBar, cardsContainer, fcHead, fcGrid);
  container.append(wrap);
}
