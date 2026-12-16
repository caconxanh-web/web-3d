import {
  loadMetrics,
  recordWrongQuestion,
  updateMetrics,
} from '../data/progress-store';

interface LiveQuestion {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
}

const LIVE_BANK: readonly LiveQuestion[] = [
  {
    id: 'lq-1',
    topic: 'Đa dạng nấm',
    question: 'Cơ quan nào của nấm đảm chứa các bào tử giúp nấm sinh sản?',
    options: ['Cuống nấm', 'Phiến nấm ở mặt dưới mũ nấm', 'Vòng cuống nấm', 'Hệ sợi nấm'],
    correctIndex: 1,
  },
  {
    id: 'lq-2',
    topic: 'Đa dạng nấm',
    question: 'Vì sao nấm KHÔNG thuộc giới Thực vật?',
    options: [
      'Nấm không sống được trên mặt đất',
      'Nấm không có tế bào',
      'Nấm không có lục lạp, không quang hợp mà sống dị dưỡng',
      'Nấm di chuyển rất nhanh',
    ],
    correctIndex: 2,
  },
  {
    id: 'lq-3',
    topic: 'Đa dạng nấm',
    question: 'Nhiệt độ nước nào tối ưu nhất khi pha nấm men (Saccharomyces) để ủ bột làm bánh?',
    options: ['5°C (nước đá lạnh)', '30–38°C (nước ấm vừa)', '90°C (nước sôi)', '100°C (đun sôi mạnh)'],
    correctIndex: 1,
  },
  {
    id: 'lq-4',
    topic: 'An toàn thực phẩm',
    question: 'Khi thấy lát bánh mì bị mốc một đốm xanh nhỏ, cách xử lí an toàn nhất là gì?',
    options: [
      'Cắt bỏ đốm xanh rồi ăn phần còn lại',
      'Nướng lại cho giòn rồi ăn',
      'Bỏ cả lát bánh mì vì sợi nấm và độc tố đã lan sâu bên trong',
      'Rửa qua nước muối rồi ăn',
    ],
    correctIndex: 2,
  },
  {
    id: 'lq-5',
    topic: 'Tế bào',
    question: 'Đặc điểm nào khẳng định Vi khuẩn là tế bào nhân sơ?',
    options: [
      'Có lục lạp màu xanh',
      'Vật chất di truyền nằm ở vùng nhân, không có màng nhân',
      'Có kích thước lớn hơn tế bào thực vật',
      'Có không bào trung tâm rất lớn',
    ],
    correctIndex: 1,
  },
  {
    id: 'lq-6',
    topic: 'Tế bào',
    question: 'Bào quan nào chỉ có ở tế bào thực vật giúp cây quang hợp tạo chất hữu cơ?',
    options: ['Ti thể', 'Bộ máy Golgi', 'Lục lạp', 'Trung thể'],
    correctIndex: 2,
  },
  {
    id: 'lq-7',
    topic: 'Tế bào',
    question: 'Bộ phận nào bao bọc ngoài cùng ở tế bào thực vật giúp giữ hình dạng ổn định?',
    options: ['Thành tế bào (cellulose)', 'Màng nhân', 'Không bào nhỏ', 'Roi (tiên mao)'],
    correctIndex: 0,
  },
  {
    id: 'lq-8',
    topic: 'Chất & Biến đổi',
    question: 'Quá trình nào sau đây là biến đổi hóa học?',
    options: [
      'Nước đá tan chảy thành nước lỏng',
      'Hòa tan muối ăn vào nước',
      'Nấm men lên men đường tạo khí CO₂ và rượu ethylic',
      'Bẻ đôi viên phấn trắng',
    ],
    correctIndex: 2,
  },
];

const CHALLENGES = [
  '⚡ Trả lời nhanh trong 15 giây',
  '🔬 Giải thích hiện tượng thực tế',
  '🕵️ Bắt 1 lỗi sai khoa học của AI',
  '🌟 Cộng điểm thưởng +2 cho tổ!',
] as const;

const DUCK_COLORS = ['#facc15', '#fde047', '#fbbf24', '#f59e0b', '#fcd34d', '#fef08a'];
const UFO_DOMES = ['#38bdf8', '#f472b6', '#34d399', '#fbbf24', '#a78bfa', '#fb7185'];

function createDuckSvg(bodyColor: string): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '46');
  svg.setAttribute('height', '36');
  svg.setAttribute('viewBox', '0 0 46 36');
  svg.setAttribute('aria-hidden', 'true');

  // Body
  const body = document.createElementNS(ns, 'ellipse');
  body.setAttribute('cx', '20');
  body.setAttribute('cy', '24');
  body.setAttribute('rx', '14');
  body.setAttribute('ry', '9');
  body.setAttribute('fill', bodyColor);
  body.setAttribute('stroke', '#b45309');
  body.setAttribute('stroke-width', '1.6');

  // Wing
  const wing = document.createElementNS(ns, 'path');
  wing.setAttribute('d', 'M12 23 Q19 19 25 24 Q19 28 12 23 Z');
  wing.setAttribute('fill', '#f59e0b');
  wing.setAttribute('opacity', '0.55');

  // Head
  const head = document.createElementNS(ns, 'circle');
  head.setAttribute('cx', '31');
  head.setAttribute('cy', '13');
  head.setAttribute('r', '8.5');
  head.setAttribute('fill', bodyColor);
  head.setAttribute('stroke', '#b45309');
  head.setAttribute('stroke-width', '1.6');

  // Beak
  const beak = document.createElementNS(ns, 'path');
  beak.setAttribute('d', 'M38 12 L45 14.5 L38 17 Z');
  beak.setAttribute('fill', '#f97316');
  beak.setAttribute('stroke', '#9a3412');
  beak.setAttribute('stroke-width', '1');

  // Eye
  const eye = document.createElementNS(ns, 'circle');
  eye.setAttribute('cx', '33.5');
  eye.setAttribute('cy', '11.5');
  eye.setAttribute('r', '1.8');
  eye.setAttribute('fill', '#0f172a');

  const glint = document.createElementNS(ns, 'circle');
  glint.setAttribute('cx', '34.1');
  glint.setAttribute('cy', '10.9');
  glint.setAttribute('r', '0.6');
  glint.setAttribute('fill', '#ffffff');

  svg.append(body, wing, head, beak, eye, glint);
  return svg;
}

function createUfoSvg(domeColor: string): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '50');
  svg.setAttribute('height', '34');
  svg.setAttribute('viewBox', '0 0 50 34');
  svg.setAttribute('aria-hidden', 'true');

  // Engine flame on left
  const flame = document.createElementNS(ns, 'path');
  flame.setAttribute('d', 'M2 19 L11 15 L11 23 Z');
  flame.setAttribute('fill', '#38bdf8');
  flame.setAttribute('opacity', '0.85');

  // Glass dome
  const dome = document.createElementNS(ns, 'path');
  dome.setAttribute('d', 'M17 17 C17 7, 37 7, 37 17 Z');
  dome.setAttribute('fill', domeColor);
  dome.setAttribute('stroke', '#e0f2fe');
  dome.setAttribute('stroke-width', '1.4');

  // Saucer disc
  const disc = document.createElementNS(ns, 'ellipse');
  disc.setAttribute('cx', '27');
  disc.setAttribute('cy', '19');
  disc.setAttribute('rx', '18');
  disc.setAttribute('ry', '6.5');
  disc.setAttribute('fill', '#cbd5e1');
  disc.setAttribute('stroke', '#334155');
  disc.setAttribute('stroke-width', '1.5');

  svg.append(flame, dome, disc);

  // Lights along saucer rim
  for (const cx of [16, 23, 31, 38]) {
    const light = document.createElementNS(ns, 'circle');
    light.setAttribute('cx', String(cx));
    light.setAttribute('cy', '19.5');
    light.setAttribute('r', '2');
    light.setAttribute('fill', cx % 2 === 0 ? '#fde047' : domeColor);
    svg.append(light);
  }

  return svg;
}

function playWinChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.36);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

interface RaceArenaOptions {
  mode: 'duck' | 'ufo';
  onRosterUpdated: () => void;
}

function createRaceArena({ mode, onRosterUpdated }: RaceArenaOptions): {
  element: HTMLElement;
  refreshPool: () => void;
} {
  const isUfo = mode === 'ufo';
  const section = document.createElement('section');
  section.className = 'panel';
  section.id = isUfo ? 'gameUfoSection' : 'gameDuckSection';

  const header = document.createElement('div');
  header.className = 'duck-header';

  const title = document.createElement('h2');
  title.textContent = isUfo
    ? '🛸 Đua Phi Thuyền UFO — Gọi Tên Lên Bảng'
    : '🦆 Đua Vịt Trên Sông — Gọi Tên Lên Bảng';

  const sub = document.createElement('p');
  sub.className = 'small';

  const controls = document.createElement('div');
  controls.className = 'drop';

  const startBtn = document.createElement('button');
  startBtn.type = 'button';
  startBtn.id = isUfo ? 'bStartUfoRace' : 'bStartDuckRace';
  startBtn.className = 'cta-primary';
  startBtn.textContent = isUfo ? '🚀 Phóng Phi Thuyền!' : '🏁 Xuất phát Đua Vịt!';

  const laneSelect = document.createElement('select');
  laneSelect.className = 'duck-select';
  for (const n of [6, 8, 10]) {
    const opt = document.createElement('option');
    opt.value = String(n);
    opt.textContent = isUfo ? `${n} phi thuyền / lượt` : `${n} chú vịt / lượt`;
    if (n === 8) opt.selected = true;
    laneSelect.append(opt);
  }

  const durSelect = document.createElement('select');
  durSelect.className = 'duck-select';
  for (const sec of [5, 8, 12]) {
    const opt = document.createElement('option');
    opt.value = String(sec);
    opt.textContent = `Đua ${sec} giây`;
    if (sec === 6 || sec === 8) opt.selected = sec === 8;
    durSelect.append(opt);
  }

  let soundOn = true;
  const soundBtn = document.createElement('button');
  soundBtn.type = 'button';
  soundBtn.textContent = '🔊 Âm thanh';
  soundBtn.setAttribute('aria-pressed', 'true');
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.textContent = soundOn ? '🔊 Âm thanh' : '🔇 Tắt tiếng';
  });

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = '🔄 Lượt mới (cả lớp)';

  controls.append(startBtn, laneSelect, durSelect, soundBtn, resetBtn);

  const banner = document.createElement('div');
  banner.className = isUfo ? 'duck-banner ufo-banner' : 'duck-banner';
  banner.id = isUfo ? 'ufoWinnerBanner' : 'duckWinnerBanner';
  banner.textContent = isUfo
    ? 'Bấm "Phóng Phi Thuyền!" — phi thuyền chạm cổng vũ trụ đầu tiên sẽ được mời lên bảng!'
    : 'Bấm "Xuất phát Đua Vịt!" — chú vịt về đích đầu tiên sẽ được mời lên bảng kèm thử thách!';

  const track = document.createElement('div');
  track.className = isUfo ? 'ufo-space-track' : 'duck-river';
  track.id = isUfo ? 'ufoTrack' : 'duckRiver';

  interface Racer {
    name: string;
    progress: number;
    speed: number;
    el: HTMLElement;
    laneEl: HTMLElement;
  }

  let racing = false;
  let rafId = 0;

  const pickRacers = (): string[] => {
    const m = loadMetrics();
    let pool = m.classRoster.filter((n) => !m.calledStudents.includes(n));
    if (pool.length === 0) {
      updateMetrics((draft) => {
        draft.calledStudents = [];
      });
      pool = [...m.classRoster];
    }
    const maxLanes = Math.min(Number(laneSelect.value) || 8, pool.length);
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, maxLanes);
  };

  const renderLanes = (names: string[]): Racer[] => {
    track.textContent = '';

    const finishLine = document.createElement('div');
    finishLine.className = isUfo ? 'duck-finish-line ufo-finish' : 'duck-finish-line';
    finishLine.textContent = isUfo ? '⚡' : '🏁';
    track.append(finishLine);

    const racers: Racer[] = [];
    names.forEach((name, idx) => {
      const lane = document.createElement('div');
      lane.className = isUfo ? 'duck-lane ufo-lane' : 'duck-lane';

      const laneNum = document.createElement('span');
      laneNum.className = 'duck-lane-num';
      laneNum.textContent = `${idx + 1}`;

      const sprite = document.createElement('div');
      sprite.className = isUfo ? 'duck-sprite ufo-sprite' : 'duck-sprite';
      sprite.style.left = '2%';

      const tag = document.createElement('span');
      tag.className = isUfo ? 'duck-tag ufo-tag' : 'duck-tag';
      tag.textContent = name;

      const icon = isUfo
        ? createUfoSvg(UFO_DOMES[idx % UFO_DOMES.length])
        : createDuckSvg(DUCK_COLORS[idx % DUCK_COLORS.length]);

      sprite.append(tag, icon);
      lane.append(laneNum, sprite);
      track.append(lane);

      racers.push({
        name,
        progress: 2,
        speed: 0.25,
        el: sprite,
        laneEl: lane,
      });
    });

    const m = loadMetrics();
    const rem = m.classRoster.filter((n) => !m.calledStudents.includes(n)).length;
    sub.textContent = `Danh sách lớp hiện tại: ${m.classRoster.length} HS • Còn ${rem} em chưa lên bảng trong lượt này.`;
    return racers;
  };

  renderLanes(pickRacers());

  laneSelect.addEventListener('change', () => {
    if (!racing) renderLanes(pickRacers());
  });

  resetBtn.addEventListener('click', () => {
    window.cancelAnimationFrame(rafId);
    racing = false;
    startBtn.disabled = false;
    updateMetrics((m) => {
      m.calledStudents = [];
    });
    onRosterUpdated();
    banner.textContent = isUfo
      ? 'Đã làm mới lượt gọi — toàn bộ phi đội UFO sẵn sàng!'
      : 'Đã làm mới lượt gọi — tất cả chú vịt đã sẵn sàng!';
    renderLanes(pickRacers());
  });

  startBtn.addEventListener('click', () => {
    if (racing) return;
    racing = true;
    startBtn.disabled = true;

    const racers = renderLanes(pickRacers());
    const durationMs = (Number(durSelect.value) || 8) * 1000;
    const baseStepPerFrame = 82 / ((durationMs / 1000) * 60);

    for (const r of racers) {
      r.speed = baseStepPerFrame * (0.7 + Math.random() * 0.6);
    }

    banner.textContent = isUfo
      ? '🚀 CÁC PHI THUYỀN UFO ĐANG TĂNG TỐC XUYÊN VŨ TRỤ…'
      : '📣 CÁC CHÚ VỊT ĐANG BỨT TỐC VỀ ĐÍCH…';

    const step = () => {
      if (!racing) return;
      let winner: Racer | null = null;

      for (const r of racers) {
        if (Math.random() < 0.06) {
          r.speed = baseStepPerFrame * (0.55 + Math.random() * 1.15);
        }
        r.progress = Math.min(84, r.progress + r.speed);
        r.el.style.left = `${r.progress.toFixed(1)}%`;
        if (r.progress >= 84 && !winner) {
          winner = r;
        }
      }

      if (winner) {
        racing = false;
        startBtn.disabled = false;
        winner.laneEl.classList.add('winner-lane');
        if (soundOn) playWinChime();

        const challenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
        updateMetrics((draft) => {
          draft.wheelSpins += 1;
          draft.calledStudents.push(winner!.name);
        });
        onRosterUpdated();

        banner.textContent = '';
        const winTitle = document.createElement('div');
        winTitle.className = 'wheel-winner';
        winTitle.textContent = isUfo
          ? `🛸 Phi thuyền về đích: ${winner.name}!`
          : `🏆 Chú vịt vô địch: ${winner.name}!`;
        const winChal = document.createElement('div');
        winChal.className = 'wheel-challenge';
        winChal.textContent = `Thử thách: ${challenge}`;
        banner.append(winTitle, winChal);

        const m = loadMetrics();
        const rem = m.classRoster.filter((n) => !m.calledStudents.includes(n)).length;
        sub.textContent = `Danh sách lớp hiện tại: ${m.classRoster.length} HS • Còn ${rem} em chưa lên bảng trong lượt này.`;
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
  });

  header.append(title, sub, controls);
  section.append(header, banner, track);

  return {
    element: section,
    refreshPool: () => {
      if (!racing) renderLanes(pickRacers());
    },
  };
}

export function renderGamesHub(container: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';

  const head = document.createElement('div');
  head.className = 'viewer-header';
  const titleBox = document.createElement('div');
  const h1 = document.createElement('h1');
  h1.textContent = 'Đấu Trường Trò Chơi (Live TV & Tự Luyện)';
  const sub = document.createElement('p');
  sub.textContent =
    'Gọi tên lên bảng cực vui trên TV lớp học với Đua Vịt, Đua Phi Thuyền UFO, Vòng Quay Kép, Chia nhóm ngẫu nhiên và Đấu Trường Trắc Nghiệm Live.';
  titleBox.append(h1, sub);
  head.append(titleBox);

  const modeTabs = document.createElement('div');
  modeTabs.className = 'filter-group';
  modeTabs.style.marginBottom = '18px';

  const wheelSection = document.createElement('section');
  wheelSection.className = 'panel';
  wheelSection.id = 'gameWheelSection';
  wheelSection.hidden = true;

  const battleSection = document.createElement('section');
  battleSection.className = 'panel';
  battleSection.id = 'gameBattleSection';
  battleSection.hidden = true;

  let syncWheelStatus = () => {};

  const duckArena = createRaceArena({
    mode: 'duck',
    onRosterUpdated: () => {
      syncWheelStatus();
      ufoArena.refreshPool();
    },
  });

  const ufoArena = createRaceArena({
    mode: 'ufo',
    onRosterUpdated: () => {
      syncWheelStatus();
      duckArena.refreshPool();
    },
  });
  ufoArena.element.hidden = true;

  const btnModeDuck = document.createElement('button');
  btnModeDuck.type = 'button';
  btnModeDuck.id = 'bTabDuck';
  btnModeDuck.textContent = '🦆 1. Đua Vịt Gọi Tên';
  btnModeDuck.setAttribute('aria-pressed', 'true');

  const btnModeUfo = document.createElement('button');
  btnModeUfo.type = 'button';
  btnModeUfo.id = 'bTabUfo';
  btnModeUfo.textContent = '🛸 2. Phi Thuyền UFO';
  btnModeUfo.setAttribute('aria-pressed', 'false');

  const btnModeWheel = document.createElement('button');
  btnModeWheel.type = 'button';
  btnModeWheel.id = 'bTabWheel';
  btnModeWheel.textContent = '🎡 3. Vòng Quay & Danh Sách Lớp';
  btnModeWheel.setAttribute('aria-pressed', 'false');

  const btnModeBattle = document.createElement('button');
  btnModeBattle.type = 'button';
  btnModeBattle.id = 'bTabBattle';
  btnModeBattle.textContent = '🏆 4. Trắc Nghiệm Live';
  btnModeBattle.setAttribute('aria-pressed', 'false');

  const activateTab = (tab: 'duck' | 'ufo' | 'wheel' | 'battle') => {
    btnModeDuck.setAttribute('aria-pressed', String(tab === 'duck'));
    btnModeUfo.setAttribute('aria-pressed', String(tab === 'ufo'));
    btnModeWheel.setAttribute('aria-pressed', String(tab === 'wheel'));
    btnModeBattle.setAttribute('aria-pressed', String(tab === 'battle'));
    duckArena.element.hidden = tab !== 'duck';
    ufoArena.element.hidden = tab !== 'ufo';
    wheelSection.hidden = tab !== 'wheel';
    battleSection.hidden = tab !== 'battle';
  };

  btnModeDuck.addEventListener('click', () => activateTab('duck'));
  btnModeUfo.addEventListener('click', () => activateTab('ufo'));
  btnModeWheel.addEventListener('click', () => activateTab('wheel'));
  btnModeBattle.addEventListener('click', () => activateTab('battle'));

  modeTabs.append(btnModeDuck, btnModeUfo, btnModeWheel, btnModeBattle);

  // =========================================================================
  // GAME 3: VÒNG QUAY GỌI TÊN KÉP & QUẢN LÝ DANH SÁCH LỚP
  // =========================================================================
  const wheelGrid = document.createElement('div');
  wheelGrid.className = 'wheel-grid';

  const wheelLeft = document.createElement('div');
  const wheelDisplay = document.createElement('div');
  wheelDisplay.className = 'wheel-stage';
  wheelDisplay.id = 'wheelResult';
  wheelDisplay.textContent = 'Bấm "Quay gọi tên kép" để chọn ngẫu nhiên học sinh & thử thách!';

  const wheelStatus = document.createElement('p');
  wheelStatus.className = 'small';
  wheelStatus.id = 'wheelStatus';

  const wheelActions = document.createElement('div');
  wheelActions.className = 'drop';

  const spinBtn = document.createElement('button');
  spinBtn.type = 'button';
  spinBtn.id = 'bSpinWheel';
  spinBtn.className = 'cta-primary';
  spinBtn.textContent = '🎡 Quay gọi tên kép';

  const resetCalledBtn = document.createElement('button');
  resetCalledBtn.type = 'button';
  resetCalledBtn.id = 'bResetWheel';
  resetCalledBtn.textContent = '🔄 Bắt đầu lượt mới (gọi lại tất cả)';

  const groupBtn = document.createElement('button');
  groupBtn.type = 'button';
  groupBtn.id = 'bSplitGroups';
  groupBtn.textContent = '👥 Chia 4 nhóm ngẫu nhiên';

  wheelActions.append(spinBtn, resetCalledBtn, groupBtn);

  const groupsOutput = document.createElement('div');
  groupsOutput.className = 'groups-output';
  groupsOutput.id = 'groupsOutput';

  wheelLeft.append(wheelDisplay, wheelStatus, wheelActions, groupsOutput);

  const wheelRight = document.createElement('div');
  const rosterLabel = document.createElement('label');
  rosterLabel.className = 'field-box';
  rosterLabel.textContent = 'Danh sách lớp (dùng chung cho Đua Vịt, UFO & Vòng quay — mỗi dòng 1 HS):';

  const rosterArea = document.createElement('textarea');
  rosterArea.id = 'rosterInput';
  rosterArea.rows = 10;
  rosterArea.value = loadMetrics().classRoster.join('\n');

  const saveRosterBtn = document.createElement('button');
  saveRosterBtn.type = 'button';
  saveRosterBtn.style.marginTop = '8px';
  saveRosterBtn.textContent = '💾 Lưu danh sách lớp';

  syncWheelStatus = () => {
    const m = loadMetrics();
    const remaining = m.classRoster.filter((n) => !m.calledStudents.includes(n));
    wheelStatus.textContent = `Còn lại chưa gọi trong lượt này: ${remaining.length}/${m.classRoster.length} học sinh.`;
  };

  saveRosterBtn.addEventListener('click', () => {
    const names = rosterArea.value
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (names.length === 0) return;
    updateMetrics((m) => {
      m.classRoster = names;
      m.calledStudents = m.calledStudents.filter((c) => names.includes(c));
    });
    syncWheelStatus();
    duckArena.refreshPool();
    ufoArena.refreshPool();
    wheelDisplay.textContent = `Đã lưu danh sách ${names.length} học sinh cho cả Đua Vịt, UFO & Vòng quay!`;
  });

  spinBtn.addEventListener('click', () => {
    const m = loadMetrics();
    let pool = m.classRoster.filter((n) => !m.calledStudents.includes(n));
    if (pool.length === 0) {
      updateMetrics((draft) => {
        draft.calledStudents = [];
      });
      pool = [...m.classRoster];
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const challenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];

    updateMetrics((draft) => {
      draft.wheelSpins += 1;
      draft.calledStudents.push(chosen);
    });
    duckArena.refreshPool();
    ufoArena.refreshPool();

    wheelDisplay.textContent = '';
    const nameEl = document.createElement('div');
    nameEl.className = 'wheel-winner';
    nameEl.textContent = `🎯 ${chosen}`;
    const chalEl = document.createElement('div');
    chalEl.className = 'wheel-challenge';
    chalEl.textContent = `Thử thách: ${challenge}`;
    wheelDisplay.append(nameEl, chalEl);
    syncWheelStatus();
  });

  resetCalledBtn.addEventListener('click', () => {
    updateMetrics((m) => {
      m.calledStudents = [];
    });
    syncWheelStatus();
    duckArena.refreshPool();
    ufoArena.refreshPool();
    wheelDisplay.textContent = 'Đã làm mới lượt gọi — toàn bộ lớp sẵn sàng!';
  });

  groupBtn.addEventListener('click', () => {
    const names = [...loadMetrics().classRoster];
    for (let i = names.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [names[i], names[j]] = [names[j], names[i]];
    }
    const groups: string[][] = [[], [], [], []];
    names.forEach((n, idx) => groups[idx % 4].push(n));

    groupsOutput.textContent = '';
    groups.forEach((members, i) => {
      const card = document.createElement('div');
      card.className = 'group-card';
      const h4 = document.createElement('strong');
      h4.textContent = `Tổ ${i + 1} (${members.length} HS)`;
      const p = document.createElement('p');
      p.className = 'small';
      p.textContent = members.join(', ');
      card.append(h4, p);
      groupsOutput.append(card);
    });
  });

  rosterLabel.append(rosterArea);
  wheelRight.append(rosterLabel, saveRosterBtn);
  wheelGrid.append(wheelLeft, wheelRight);
  wheelSection.append(wheelGrid);
  syncWheelStatus();

  // =========================================================================
  // GAME 4: ĐẤU TRƯỜNG TRẮC NGHIỆM LIVE + TOP 3 CÂU SAI + SỔ TAY LỖI
  // =========================================================================
  const teamScores = [0, 0, 0, 0];
  let activeTeam = 0;
  let qIndex = 0;
  let roundAnswered = false;
  const sessionWrongMap = new Map<string, { q: LiveQuestion; count: number }>();

  const teamBar = document.createElement('div');
  teamBar.className = 'team-bar';
  const teamBtns: HTMLButtonElement[] = [];

  const syncTeamBar = () => {
    teamBtns.forEach((btn, i) => {
      btn.textContent = `Tổ ${i + 1}: ${teamScores[i]}đ`;
      btn.setAttribute('aria-pressed', String(i === activeTeam));
    });
  };

  for (let i = 0; i < 4; i++) {
    const tb = document.createElement('button');
    tb.type = 'button';
    tb.addEventListener('click', () => {
      activeTeam = i;
      syncTeamBar();
    });
    teamBtns.push(tb);
    teamBar.append(tb);
  }
  syncTeamBar();

  const qMeta = document.createElement('p');
  qMeta.className = 'small';

  const qTitle = document.createElement('h2');
  qTitle.id = 'battleQuestion';
  qTitle.style.margin = '8px 0 14px';

  const qOptions = document.createElement('div');
  qOptions.className = 'battle-options';

  const qFeedback = document.createElement('p');
  qFeedback.className = 'quiz-result';
  qFeedback.id = 'battleFeedback';

  const battleControls = document.createElement('div');
  battleControls.className = 'drop';

  const nextQBtn = document.createElement('button');
  nextQBtn.type = 'button';
  nextQBtn.id = 'bBattleNext';
  nextQBtn.textContent = 'Câu tiếp theo →';

  const finishBtn = document.createElement('button');
  finishBtn.type = 'button';
  finishBtn.id = 'bBattleFinish';
  finishBtn.textContent = '📊 Chốt lượt & Xem Top 3 câu sai';

  battleControls.append(nextQBtn, finishBtn);

  const diagBox = document.createElement('div');
  diagBox.className = 'confirm-box';
  diagBox.id = 'battleDiagnosis';
  diagBox.hidden = true;

  const renderBattleQuestion = () => {
    const q = LIVE_BANK[qIndex % LIVE_BANK.length];
    roundAnswered = false;
    qMeta.textContent = `Câu ${(qIndex % LIVE_BANK.length) + 1}/${LIVE_BANK.length} • Chủ đề: ${q.topic} • Đang tính điểm cho Tổ ${activeTeam + 1}`;
    qTitle.textContent = q.question;
    qFeedback.textContent = '';
    qOptions.textContent = '';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'battle-opt-btn';
      btn.textContent = `${String.fromCharCode(65 + idx)}. ${opt}`;
      btn.addEventListener('click', () => {
        if (roundAnswered) return;
        roundAnswered = true;
        const ok = idx === q.correctIndex;
        updateMetrics((m) => {
          m.liveQuizPlayed += 1;
          if (ok) m.liveQuizCorrect += 1;
        });

        if (ok) {
          teamScores[activeTeam] += 10;
          syncTeamBar();
          qFeedback.className = 'quiz-result ok';
          qFeedback.textContent = `✅ Chính xác! +10 điểm cho Tổ ${activeTeam + 1}.`;
        } else {
          const prev = sessionWrongMap.get(q.id);
          sessionWrongMap.set(q.id, { q, count: (prev?.count ?? 0) + 1 });
          recordWrongQuestion({
            id: q.id,
            question: q.question,
            correctAnswer: q.options[q.correctIndex],
            topic: q.topic,
          });
          qFeedback.className = 'quiz-result no';
          qFeedback.textContent = `❌ Chưa đúng! Đáp án đúng: ${q.options[q.correctIndex]}. (Đã lưu vào Sổ tay khắc phục lỗi)`;
        }
      });
      qOptions.append(btn);
    });
  };

  nextQBtn.addEventListener('click', () => {
    qIndex += 1;
    renderBattleQuestion();
  });

  finishBtn.addEventListener('click', () => {
    diagBox.hidden = false;
    diagBox.textContent = '';

    const h3 = document.createElement('h3');
    h3.textContent = '🩺 Chẩn đoán lỗ hổng kiến thức tức thì (Top 3 câu cần chốt cuối tiết)';

    const topWrong = [...sessionWrongMap.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);

    diagBox.append(h3);
    if (topWrong.length === 0) {
      const p = document.createElement('p');
      p.className = 'ok';
      p.textContent = 'Tuyệt vời! Chưa có câu hỏi nào trả lời sai trong lượt này.';
      diagBox.append(p);
    } else {
      const ul = document.createElement('ul');
      ul.className = 'fb';
      for (const item of topWrong) {
        const li = document.createElement('li');
        li.textContent = `[Sai ${item.count} lần] ${item.q.question} → Đáp án đúng: ${item.q.options[item.q.correctIndex]}`;
        ul.append(li);
      }
      diagBox.append(ul);
    }

    const notebook = loadMetrics().wrongNotebook;
    if (notebook.length > 0) {
      const nbTitle = document.createElement('h3');
      nbTitle.style.marginTop = '12px';
      nbTitle.textContent = `📒 Sổ tay khắc phục lỗi cá nhân (${notebook.length} câu đã lưu)`;
      const ul = document.createElement('ul');
      ul.className = 'fb';
      for (const entry of notebook.slice(0, 5)) {
        const li = document.createElement('li');
        li.textContent = `${entry.question} → ${entry.correctAnswer}`;
        ul.append(li);
      }
      diagBox.append(nbTitle, ul);
    }
  });

  renderBattleQuestion();
  battleSection.append(teamBar, qMeta, qTitle, qOptions, qFeedback, battleControls, diagBox);

  wrap.append(head, modeTabs, duckArena.element, ufoArena.element, wheelSection, battleSection);
  container.append(wrap);
}
