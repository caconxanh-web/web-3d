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
    'Tổ chức trực tiếp trên TV lớp học không cần ứng dụng ngoài: Vòng quay gọi tên kép tự động loại trừ, Đấu trường Trắc nghiệm Live có đồng hồ đếm ngược, Top 3 câu sai & Sổ tay khắc phục lỗi.';
  titleBox.append(h1, sub);
  head.append(titleBox);

  const modeTabs = document.createElement('div');
  modeTabs.className = 'filter-group';
  modeTabs.style.marginBottom = '18px';

  const wheelSection = document.createElement('section');
  wheelSection.className = 'panel';
  wheelSection.id = 'gameWheelSection';

  const duckSection = document.createElement('section');
  duckSection.className = 'panel';
  duckSection.id = 'gameDuckSection';
  duckSection.hidden = true;

  const battleSection = document.createElement('section');
  battleSection.className = 'panel';
  battleSection.id = 'gameBattleSection';
  battleSection.hidden = true;

  const btnModeWheel = document.createElement('button');
  btnModeWheel.type = 'button';
  btnModeWheel.id = 'bTabWheel';
  btnModeWheel.textContent = '🎡 1. Vòng Quay Gọi Tên Kép';
  btnModeWheel.setAttribute('aria-pressed', 'true');

  const btnModeDuck = document.createElement('button');
  btnModeDuck.type = 'button';
  btnModeDuck.id = 'bTabDuck';
  btnModeDuck.textContent = '🦆 2. Đua Vịt Gọi Tên Lên Bảng';
  btnModeDuck.setAttribute('aria-pressed', 'false');

  const btnModeBattle = document.createElement('button');
  btnModeBattle.type = 'button';
  btnModeBattle.id = 'bTabBattle';
  btnModeBattle.textContent = '🏆 3. Trắc Nghiệm Live & Chẩn Đoán Lỗi';
  btnModeBattle.setAttribute('aria-pressed', 'false');

  const activateTab = (tab: 'wheel' | 'duck' | 'battle') => {
    btnModeWheel.setAttribute('aria-pressed', String(tab === 'wheel'));
    btnModeDuck.setAttribute('aria-pressed', String(tab === 'duck'));
    btnModeBattle.setAttribute('aria-pressed', String(tab === 'battle'));
    wheelSection.hidden = tab !== 'wheel';
    duckSection.hidden = tab !== 'duck';
    battleSection.hidden = tab !== 'battle';
  };

  btnModeWheel.addEventListener('click', () => activateTab('wheel'));
  btnModeDuck.addEventListener('click', () => activateTab('duck'));
  btnModeBattle.addEventListener('click', () => activateTab('battle'));

  modeTabs.append(btnModeWheel, btnModeDuck, btnModeBattle);

  // =========================================================================
  // GAME 1: VÒNG QUAY GỌI TÊN KÉP THÔNG MINH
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
  rosterLabel.textContent = 'Danh sách lớp (dán từ Excel/Sheets, mỗi dòng 1 học sinh):';

  const rosterArea = document.createElement('textarea');
  rosterArea.id = 'rosterInput';
  rosterArea.rows = 10;
  rosterArea.value = loadMetrics().classRoster.join('\n');

  const saveRosterBtn = document.createElement('button');
  saveRosterBtn.type = 'button';
  saveRosterBtn.style.marginTop = '8px';
  saveRosterBtn.textContent = '💾 Lưu danh sách lớp';

  const syncWheelStatus = () => {
    const m = loadMetrics();
    const remaining = m.classRoster.filter((n) => !m.calledStudents.includes(n));
    wheelStatus.textContent = `Còn lại chưa gọi trong lượt này: ${remaining.length}/${m.classRoster.length} học sinh (đảm bảo mọi em đều được tham gia công bằng).`;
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
    wheelDisplay.textContent = `Đã lưu danh sách ${names.length} học sinh!`;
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
  // GAME 1B: ĐUA VỊT GỌI TÊN LÊN BẢNG (LIVE TV — DÙNG CHUNG DANH SÁCH LỚP)
  // =========================================================================
  const duckHeader = document.createElement('div');
  duckHeader.className = 'duck-header';

  const duckTitle = document.createElement('h2');
  duckTitle.textContent = '🦆 Đường Đua Vịt Gọi Tên Lên Bảng';

  const duckSub = document.createElement('p');
  duckSub.className = 'small';
  duckSub.id = 'duckSub';

  const duckControls = document.createElement('div');
  duckControls.className = 'drop';

  const duckStartBtn = document.createElement('button');
  duckStartBtn.type = 'button';
  duckStartBtn.id = 'bStartDuckRace';
  duckStartBtn.className = 'cta-primary';
  duckStartBtn.textContent = '🏁 Xuất phát Đua Vịt!';

  const duckResetBtn = document.createElement('button');
  duckResetBtn.type = 'button';
  duckResetBtn.id = 'bResetDuckRace';
  duckResetBtn.textContent = '🔄 Lượt mới (gọi lại cả lớp)';

  const duckLaneSelect = document.createElement('select');
  duckLaneSelect.id = 'duckLaneCount';
  duckLaneSelect.className = 'duck-select';
  for (const n of [6, 8, 10]) {
    const opt = document.createElement('option');
    opt.value = String(n);
    opt.textContent = `${n} chú vịt / lượt đua`;
    if (n === 8) opt.selected = true;
    duckLaneSelect.append(opt);
  }

  duckControls.append(duckStartBtn, duckLaneSelect, duckResetBtn);

  const duckBanner = document.createElement('div');
  duckBanner.className = 'duck-banner';
  duckBanner.id = 'duckWinnerBanner';
  duckBanner.textContent =
    'Bấm "Xuất phát Đua Vịt!" — chú vịt về đích đầu tiên sẽ được mời lên bảng kèm thử thách!';

  const duckRiver = document.createElement('div');
  duckRiver.className = 'duck-river';
  duckRiver.id = 'duckRiver';

  let duckRacing = false;
  let duckRafId = 0;

  interface DuckRacer {
    name: string;
    progress: number;
    speed: number;
    el: HTMLElement;
  }

  const pickDuckRacers = (): string[] => {
    const m = loadMetrics();
    let pool = m.classRoster.filter((n) => !m.calledStudents.includes(n));
    if (pool.length === 0) {
      updateMetrics((draft) => {
        draft.calledStudents = [];
      });
      pool = [...m.classRoster];
    }
    const maxLanes = Math.min(Number(duckLaneSelect.value) || 8, pool.length);
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, maxLanes);
  };

  const renderDuckLanes = (names: string[]): DuckRacer[] => {
    duckRiver.textContent = '';
    const finishLine = document.createElement('div');
    finishLine.className = 'duck-finish-line';
    finishLine.textContent = '🏁';
    duckRiver.append(finishLine);

    const racers: DuckRacer[] = [];
    names.forEach((name, idx) => {
      const lane = document.createElement('div');
      lane.className = 'duck-lane';

      const laneNum = document.createElement('span');
      laneNum.className = 'duck-lane-num';
      laneNum.textContent = `${idx + 1}`;

      const sprite = document.createElement('div');
      sprite.className = 'duck-sprite';
      sprite.style.left = '2%';

      const tag = document.createElement('span');
      tag.className = 'duck-tag';
      tag.textContent = name;

      const emoji = document.createElement('span');
      emoji.className = 'duck-emoji';
      emoji.textContent = '🦆';

      sprite.append(tag, emoji);
      lane.append(laneNum, sprite);
      duckRiver.append(lane);

      racers.push({
        name,
        progress: 2,
        speed: 0.25 + Math.random() * 0.25,
        el: sprite,
      });
    });

    const m = loadMetrics();
    const rem = m.classRoster.filter((n) => !m.calledStudents.includes(n)).length;
    duckSub.textContent = `Dùng chung danh sách lớp (${m.classRoster.length} HS • Còn ${rem} em chưa lên bảng trong lượt này).`;
    return racers;
  };

  renderDuckLanes(pickDuckRacers());

  duckLaneSelect.addEventListener('change', () => {
    if (!duckRacing) {
      renderDuckLanes(pickDuckRacers());
    }
  });

  duckResetBtn.addEventListener('click', () => {
    window.cancelAnimationFrame(duckRafId);
    duckRacing = false;
    duckStartBtn.disabled = false;
    updateMetrics((m) => {
      m.calledStudents = [];
    });
    syncWheelStatus();
    duckBanner.textContent = 'Đã làm mới danh sách — tất cả chú vịt đã sẵn sàng ở vạch xuất phát!';
    renderDuckLanes(pickDuckRacers());
  });

  duckStartBtn.addEventListener('click', () => {
    if (duckRacing) return;
    duckRacing = true;
    duckStartBtn.disabled = true;

    const racers = renderDuckLanes(pickDuckRacers());
    duckBanner.textContent = '📣 CÁC CHÚ VỊT ĐANG BỨT TỐC VỀ ĐÍCH…';

    const step = () => {
      if (!duckRacing) return;
      let winner: DuckRacer | null = null;

      for (const r of racers) {
        // Dramatic speed bursts so the race stays exciting
        if (Math.random() < 0.08) {
          r.speed = 0.22 + Math.random() * 0.52;
        }
        r.progress = Math.min(86, r.progress + r.speed);
        r.el.style.left = `${r.progress.toFixed(1)}%`;
        if (r.progress >= 86 && !winner) {
          winner = r;
        }
      }

      if (winner) {
        duckRacing = false;
        duckStartBtn.disabled = false;
        const challenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
        updateMetrics((draft) => {
          draft.wheelSpins += 1;
          draft.calledStudents.push(winner!.name);
        });
        syncWheelStatus();

        duckBanner.textContent = '';
        const winTitle = document.createElement('div');
        winTitle.className = 'wheel-winner';
        winTitle.textContent = `🏆 Mời lên bảng: ${winner.name}!`;
        const winChal = document.createElement('div');
        winChal.className = 'wheel-challenge';
        winChal.textContent = `Thử thách: ${challenge}`;
        duckBanner.append(winTitle, winChal);

        const m = loadMetrics();
        const rem = m.classRoster.filter((n) => !m.calledStudents.includes(n)).length;
        duckSub.textContent = `Dùng chung danh sách lớp (${m.classRoster.length} HS • Còn ${rem} em chưa lên bảng trong lượt này).`;
        return;
      }

      duckRafId = window.requestAnimationFrame(step);
    };

    duckRafId = window.requestAnimationFrame(step);
  });

  duckHeader.append(duckTitle, duckSub, duckControls);
  duckSection.append(duckHeader, duckBanner, duckRiver);

  // =========================================================================
  // GAME 2: ĐẤU TRƯỜNG TRẮC NGHIỆM LIVE + TOP 3 CÂU SAI + SỔ TAY LỖI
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

  wrap.append(head, modeTabs, wheelSection, duckSection, battleSection);
  container.append(wrap);
}
