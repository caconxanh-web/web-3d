import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  TROPISM_EXPERIMENTS,
  TROPISM_KNOWLEDGE,
  TROPISM_QUIZ,
  type QuizTopic,
  type TropismExpId,
  type TropismExpMeta,
} from '../data/plant-tropism';
import {
  CAMERA_PRESETS,
  buildTropismScene,
  type TropismSceneHandle,
  type TropismSimState,
} from '../three/tropism-scenes';

export interface TropismLabController {
  element: HTMLElement;
  dispose: () => void;
}

export function createPlantTropismLab(): TropismLabController {
  const root = document.createElement('div');
  root.className = 'tropism-lab-wrap';

  // ===== Top Sub-Header (matches the video layout) =====
  const topHeader = document.createElement('div');
  topHeader.className = 'tropism-header';

  const titleArea = document.createElement('div');
  const pill = document.createElement('span');
  pill.className = 'cell-card-badge';
  pill.textContent = 'SINH HỌC • THỰC VẬT 3D 360°';
  const h1 = document.createElement('h1');
  h1.textContent = 'Cảm ứng ở thực vật — Phòng thí nghiệm 3D 360°';
  titleArea.append(pill, h1);

  const modeTabs = document.createElement('div');
  modeTabs.className = 'tropism-mode-tabs';
  modeTabs.setAttribute('role', 'tablist');

  const stageThemeGroup = document.createElement('div');
  stageThemeGroup.className = 'tropism-stage-theme';

  let darkStage = false;
  const btnBright = document.createElement('button');
  btnBright.type = 'button';
  btnBright.textContent = '☀️ Phòng sáng';
  btnBright.setAttribute('aria-pressed', 'true');

  const btnDark = document.createElement('button');
  btnDark.type = 'button';
  btnDark.textContent = '🌙 Phòng tối';
  btnDark.setAttribute('aria-pressed', 'false');

  stageThemeGroup.append(btnBright, btnDark);
  topHeader.append(titleArea, modeTabs, stageThemeGroup);

  // ===== 3 Views: Thí nghiệm 3D | Kiến thức | Trắc nghiệm =====
  const viewLab = document.createElement('div');
  viewLab.className = 'tropism-view-lab';

  const viewKnow = document.createElement('div');
  viewKnow.className = 'tropism-view-knowledge';
  viewKnow.hidden = true;

  const viewQuiz = document.createElement('div');
  viewQuiz.className = 'tropism-view-quiz';
  viewQuiz.hidden = true;

  const modeBtns: { id: 'lab' | 'know' | 'quiz'; el: HTMLButtonElement }[] = [];
  for (const def of [
    { id: 'lab' as const, label: '🧊 Thí nghiệm 3D' },
    { id: 'know' as const, label: '📖 Kiến thức' },
    { id: 'quiz' as const, label: `📝 Trắc nghiệm (${TROPISM_QUIZ.length})` },
  ]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = `tropism-tab-${def.id}`;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(def.id === 'lab'));
    b.textContent = def.label;
    b.addEventListener('click', () => {
      modeBtns.forEach((m) => m.el.setAttribute('aria-selected', String(m.id === def.id)));
      viewLab.hidden = def.id !== 'lab';
      viewKnow.hidden = def.id !== 'know';
      viewQuiz.hidden = def.id !== 'quiz';
      if (def.id === 'lab') {
        resize();
      }
    });
    modeBtns.push({ id: def.id, el: b });
    modeTabs.append(b);
  }

  // ===== Main 3D Lab Shell (Left Sidebar + Center Stage + Right Analysis + Bottom Dock) =====
  const labGrid = document.createElement('div');
  labGrid.className = 'tropism-grid';

  // Left Sidebar: 8 experiments
  const leftNav = document.createElement('aside');
  leftNav.className = 'tropism-sidebar';
  const leftHead = document.createElement('div');
  leftHead.className = 'tropism-sidebar-head';
  leftHead.textContent = '🧪 8 THÍ NGHIỆM 3D';
  leftNav.append(leftHead);

  const expButtons = new Map<TropismExpId, HTMLButtonElement>();
  const addGroupLabel = (text: string) => {
    const lbl = document.createElement('div');
    lbl.className = 'tropism-group-label';
    lbl.textContent = text;
    leftNav.append(lbl);
  };

  addGroupLabel('I. TÍNH HƯỚNG ĐỘNG');
  for (const exp of TROPISM_EXPERIMENTS.filter((e) => e.category === 'huong-dong')) {
    const btn = makeExpBtn(exp);
    expButtons.set(exp.id, btn);
    leftNav.append(btn);
  }
  addGroupLabel('II. ỨNG ĐỘNG KHÔNG SINH TRƯỞNG');
  for (const exp of TROPISM_EXPERIMENTS.filter((e) => e.category === 'ung-dong-khong-st')) {
    const btn = makeExpBtn(exp);
    expButtons.set(exp.id, btn);
    leftNav.append(btn);
  }
  addGroupLabel('II. ỨNG ĐỘNG SINH TRƯỞNG');
  for (const exp of TROPISM_EXPERIMENTS.filter((e) => e.category === 'ung-dong-st')) {
    const btn = makeExpBtn(exp);
    expButtons.set(exp.id, btn);
    leftNav.append(btn);
  }

  function makeExpBtn(exp: TropismExpMeta): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tropism-exp-btn';
    btn.dataset.exp = exp.id;

    const ic = document.createElement('span');
    ic.className = 'tropism-exp-icon';
    ic.textContent = exp.icon;

    const txt = document.createElement('span');
    txt.className = 'tropism-exp-text';
    const t = document.createElement('strong');
    t.textContent = exp.shortTitle;
    const sub = document.createElement('small');
    sub.textContent = exp.subtitle;
    txt.append(t, sub);

    btn.append(ic, txt);
    btn.addEventListener('click', () => selectExperiment(exp.id));
    return btn;
  }

  // Center 3D Viewport
  const stageCard = document.createElement('section');
  stageCard.className = 'tropism-stage';
  stageCard.id = 'tropism-stage';

  const potLabels = document.createElement('div');
  potLabels.className = 'tropism-pot-labels';
  const lblLeft = document.createElement('span');
  lblLeft.className = 'tropism-pot-label';
  const lblRight = document.createElement('span');
  lblRight.className = 'tropism-pot-label';
  potLabels.append(lblLeft, lblRight);
  stageCard.append(potLabels);

  // Right Sidebar: Live telemetry & Mechanism analysis
  const rightCard = document.createElement('aside');
  rightCard.className = 'tropism-analysis';

  const rightTitle = document.createElement('h2');
  rightTitle.id = 'tropismRightTitle';

  const metricsRow = document.createElement('div');
  metricsRow.className = 'tropism-metrics-row';

  const mBox1 = document.createElement('div');
  mBox1.className = 'tropism-metric-box';
  const mLbl1 = document.createElement('span');
  mLbl1.className = 'tropism-metric-lbl';
  const mVal1 = document.createElement('strong');
  mVal1.className = 'tropism-metric-val';
  mBox1.append(mLbl1, mVal1);

  const mBox2 = document.createElement('div');
  mBox2.className = 'tropism-metric-box accent';
  const mLbl2 = document.createElement('span');
  mLbl2.className = 'tropism-metric-lbl';
  const mVal2 = document.createElement('strong');
  mVal2.className = 'tropism-metric-val';
  mBox2.append(mLbl2, mVal2);

  metricsRow.append(mBox1, mBox2);

  const analysisBox = document.createElement('div');
  analysisBox.className = 'tropism-analysis-body';
  const analysisHead = document.createElement('div');
  analysisHead.className = 'tropism-analysis-head';
  analysisHead.textContent = 'PHÂN TÍCH CƠ CHẾ & DIỄN BIẾN (SGK)';
  const analysisText = document.createElement('p');
  analysisBox.append(analysisHead, analysisText);

  rightCard.append(rightTitle, metricsRow, analysisBox);

  labGrid.append(leftNav, stageCard, rightCard);

  // ===== Bottom Control Dock =====
  const dock = document.createElement('div');
  dock.className = 'tropism-dock';

  // Row 1: Play/Pause, Reset, Speed, Timeline
  const dockRow1 = document.createElement('div');
  dockRow1.className = 'tropism-dock-row';

  const btnPlay = document.createElement('button');
  btnPlay.type = 'button';
  btnPlay.id = 'tropismPlayBtn';
  btnPlay.className = 'tropism-play-btn';
  btnPlay.textContent = '⏸ Tạm dừng';

  const btnReset = document.createElement('button');
  btnReset.type = 'button';
  btnReset.textContent = '↺ Đặt lại';

  const speedWrap = document.createElement('div');
  speedWrap.className = 'tropism-speed-group';
  let simSpeed = 1;
  const speedBtns: HTMLButtonElement[] = [];
  for (const s of [0.5, 1, 2, 3]) {
    const sb = document.createElement('button');
    sb.type = 'button';
    sb.textContent = `${s}x`;
    sb.setAttribute('aria-pressed', String(s === 1));
    sb.addEventListener('click', () => {
      simSpeed = s;
      speedBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === sb)));
    });
    speedBtns.push(sb);
    speedWrap.append(sb);
  }

  const timeLabel = document.createElement('span');
  timeLabel.className = 'tropism-time-lbl';
  timeLabel.id = 'tropismTimeLabel';
  timeLabel.textContent = 'Ngày 0.0 / 5.0';

  const slider = document.createElement('input');
  slider.type = 'range';
  slider.className = 'tropism-timeline';
  slider.min = '0';
  slider.max = '1';
  slider.step = '0.005';
  slider.value = '0.25';

  dockRow1.append(btnPlay, btnReset, speedWrap, timeLabel, slider);

  // Row 2: Experiment-specific action controls + Overlay toggle
  const dockRow2 = document.createElement('div');
  dockRow2.className = 'tropism-dock-row tropism-exp-controls';

  const specificControls = document.createElement('div');
  specificControls.className = 'tropism-specific-controls';

  const overlayToggle = document.createElement('label');
  overlayToggle.className = 'tropism-toggle-chip';
  const overlayCb = document.createElement('input');
  overlayCb.type = 'checkbox';
  overlayCb.checked = true;
  const overlayText = document.createElement('span');
  overlayToggle.append(overlayCb, overlayText);

  dockRow2.append(specificControls, overlayToggle);

  // Row 3: Auto-rotate & Camera Presets
  const dockRow3 = document.createElement('div');
  dockRow3.className = 'tropism-dock-row tropism-cam-row';

  const camLabel = document.createElement('span');
  camLabel.className = 'small';
  camLabel.textContent = '🎥 Góc máy 360°:';

  const btnAutoRot = document.createElement('button');
  btnAutoRot.type = 'button';
  btnAutoRot.textContent = '↻ Xoay tự động';
  btnAutoRot.setAttribute('aria-pressed', 'false');

  const presetWrap = document.createElement('div');
  presetWrap.className = 'tropism-presets';

  dockRow3.append(camLabel, btnAutoRot, presetWrap);

  dock.append(dockRow1, dockRow2, dockRow3);
  viewLab.append(labGrid, dock);

  // ===== Build Knowledge Tab =====
  const knowGrid = document.createElement('div');
  knowGrid.className = 'tropism-know-grid';
  for (const card of TROPISM_KNOWLEDGE) {
    const el = document.createElement('article');
    el.className = 'panel';
    const b = document.createElement('span');
    b.className = 'cell-card-badge';
    b.textContent = card.badge;
    const h3 = document.createElement('h3');
    h3.style.margin = '10px 0 8px';
    h3.textContent = card.title;
    const ul = document.createElement('ul');
    ul.className = 'fb';
    for (const pt of card.points) {
      const li = document.createElement('li');
      li.textContent = pt;
      ul.append(li);
    }
    el.append(b, h3, ul);
    knowGrid.append(el);
  }
  viewKnow.append(knowGrid);

  // ===== Build Quiz Tab (15 Questions with topic filters & live accuracy) =====
  buildQuizView(viewQuiz);

  root.append(topHeader, viewLab, viewKnow, viewQuiz);

  // ===== Three.js 3D Engine Setup =====
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  stageCard.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 2.6, 8.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 3.2;
  controls.maxDistance = 16;
  controls.target.set(0, 1.0, 0);
  controls.autoRotateSpeed = 1.4;

  const hemi = new THREE.HemisphereLight(0xffffff, 0x3b5c49, 1.05);
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xffffff, 0.85);
  dir.position.set(5, 8, 6);
  scene.add(dir);
  const rim = new THREE.DirectionalLight(0xbae6fd, 0.35);
  rim.position.set(-5, 4, -6);
  scene.add(rim);

  const applyStageTheme = (dark: boolean) => {
    darkStage = dark;
    stageCard.classList.toggle('is-dark', dark);
    btnBright.setAttribute('aria-pressed', String(!dark));
    btnDark.setAttribute('aria-pressed', String(dark));
    hemi.intensity = dark ? 0.55 : 1.05;
    dir.intensity = dark ? 0.65 : 0.85;
  };
  btnBright.addEventListener('click', () => applyStageTheme(false));
  btnDark.addEventListener('click', () => applyStageTheme(true));

  const presetBtns: HTMLButtonElement[] = [];
  CAMERA_PRESETS.forEach((p, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.label;
    b.setAttribute('aria-pressed', String(idx === 0));
    b.addEventListener('click', () => {
      camera.position.set(...p.position);
      controls.target.set(...p.target);
      controls.update();
      presetBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    presetBtns.push(b);
    presetWrap.append(b);
  });

  btnAutoRot.addEventListener('click', () => {
    const next = btnAutoRot.getAttribute('aria-pressed') !== 'true';
    btnAutoRot.setAttribute('aria-pressed', String(next));
    controls.autoRotate = next;
  });

  // ===== Simulation State =====
  const simState: TropismSimState = {
    expId: 'huong-sang',
    progress: 0.25,
    showOverlays: true,
    lightSide: 'right',
    chemMode: 'mineral',
    gravityMode: '90',
    mimosaState: 0,
    flytrapState: 0,
    wavePulse: 0,
  };
  let targetMimosa = 0;
  let targetFlytrap = 0;
  let playing = true;
  let currentHandle: TropismSceneHandle | null = null;
  let currentMeta: TropismExpMeta = TROPISM_EXPERIMENTS[0];

  const syncPlayBtn = () => {
    btnPlay.textContent = playing ? '⏸ Tạm dừng' : '▶ Chạy';
    btnPlay.setAttribute('aria-pressed', String(playing));
  };

  btnPlay.addEventListener('click', () => {
    playing = !playing;
    syncPlayBtn();
  });

  btnReset.addEventListener('click', () => {
    simState.progress = 0;
    slider.value = '0';
    targetMimosa = 0;
    targetFlytrap = 0;
    simState.mimosaState = 0;
    simState.flytrapState = 0;
  });

  slider.addEventListener('input', () => {
    simState.progress = Number(slider.value);
  });

  overlayCb.addEventListener('change', () => {
    simState.showOverlays = overlayCb.checked;
  });

  function renderSpecificControls(meta: TropismExpMeta): void {
    specificControls.textContent = '';

    if (meta.id === 'huong-sang') {
      addSegmented('Khe sáng:', [
        { label: 'Lỗ phải', active: simState.lightSide === 'right', onClick: () => { simState.lightSide = 'right'; renderSpecificControls(meta); } },
        { label: 'Lỗ trái', active: simState.lightSide === 'left', onClick: () => { simState.lightSide = 'left'; renderSpecificControls(meta); } },
        { label: 'Hộp kín', active: simState.lightSide === 'closed', onClick: () => { simState.lightSide = 'closed'; renderSpecificControls(meta); } },
      ]);
    } else if (meta.id === 'huong-hoa') {
      addSegmented('Kích thích:', [
        { label: 'Phân khoáng (+)', active: simState.chemMode === 'mineral', onClick: () => { simState.chemMode = 'mineral'; renderSpecificControls(meta); } },
        { label: 'Chất độc (-)', active: simState.chemMode === 'toxic', onClick: () => { simState.chemMode = 'toxic'; renderSpecificControls(meta); } },
        { label: 'Đối chứng (ĐC)', active: simState.chemMode === 'control', onClick: () => { simState.chemMode = 'control'; renderSpecificControls(meta); } },
      ]);
    } else if (meta.id === 'huong-trong-luc') {
      addSegmented('Góc đặt:', [
        { label: 'Thẳng đứng 0°', active: simState.gravityMode === '0', onClick: () => { simState.gravityMode = '0'; renderSpecificControls(meta); } },
        { label: 'Nằm ngang 90°', active: simState.gravityMode === '90', onClick: () => { simState.gravityMode = '90'; renderSpecificControls(meta); } },
        { label: 'Lộn ngược 180°', active: simState.gravityMode === '180', onClick: () => { simState.gravityMode = '180'; renderSpecificControls(meta); } },
        { label: 'Quay Clinostat', active: simState.gravityMode === 'clinostat', onClick: () => { simState.gravityMode = 'clinostat'; renderSpecificControls(meta); } },
      ]);
    } else if (meta.id === 'trinh-nu') {
      const bTouch = document.createElement('button');
      bTouch.type = 'button';
      bTouch.className = 'tropism-trigger-btn';
      bTouch.textContent = '🌸 Chạm kích thích cơ học (Cụp lá)';
      bTouch.addEventListener('click', () => { targetMimosa = 1; });

      const bHeal = document.createElement('button');
      bHeal.type = 'button';
      bHeal.textContent = '💧 Phục hồi sức trương (Mở lá)';
      bHeal.addEventListener('click', () => { targetMimosa = 0; });
      specificControls.append(bTouch, bHeal);
    } else if (meta.id === 'bat-ruoi') {
      const bTrap = document.createElement('button');
      bTrap.type = 'button';
      bTrap.className = 'tropism-trigger-btn danger';
      bTrap.textContent = '🪲 Thả côn trùng / Chạm lông cảm giác';
      bTrap.addEventListener('click', () => { targetFlytrap = 1; });

      const bOpen = document.createElement('button');
      bOpen.type = 'button';
      bOpen.textContent = '🔓 Mở lại bẫy';
      bOpen.addEventListener('click', () => { targetFlytrap = 0; });
      specificControls.append(bTrap, bOpen);
    } else if (meta.id === 'bo-cong-anh') {
      addSegmented('Thời điểm:', [
        { label: '☀️ Trưa nắng (12h)', active: simState.progress > 0.3 && simState.progress < 0.7, onClick: () => { simState.progress = 0.5; slider.value = '0.5'; } },
        { label: '🌙 Chạng vạng (20h)', active: simState.progress >= 0.75 || simState.progress <= 0.2, onClick: () => { simState.progress = 0.85; slider.value = '0.85'; } },
      ]);
    } else {
      const note = document.createElement('span');
      note.className = 'small';
      note.textContent = 'Bấm "Chạy" hoặc kéo thanh tiến trình để quan sát 2 chậu đối chứng – thí nghiệm.';
      specificControls.append(note);
    }
  }

  function addSegmented(
    prefix: string,
    opts: { label: string; active: boolean; onClick: () => void }[],
  ): void {
    const lbl = document.createElement('span');
    lbl.className = 'small';
    lbl.textContent = prefix;
    specificControls.append(lbl);
    for (const o of opts) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = o.label;
      b.setAttribute('aria-pressed', String(o.active));
      b.addEventListener('click', o.onClick);
      specificControls.append(b);
    }
  }

  function selectExperiment(id: TropismExpId): void {
    const meta = TROPISM_EXPERIMENTS.find((e) => e.id === id) ?? TROPISM_EXPERIMENTS[0];
    currentMeta = meta;
    simState.expId = meta.id;
    simState.progress = meta.id === 'bo-cong-anh' ? 0.5 : 0.25;
    slider.value = String(simState.progress);
    targetMimosa = 0;
    targetFlytrap = 0;
    simState.mimosaState = 0;
    simState.flytrapState = 0;
    playing = meta.hasTimeline;
    syncPlayBtn();

    expButtons.forEach((btn, key) => {
      btn.setAttribute('aria-pressed', String(key === id));
    });

    if (currentHandle) {
      scene.remove(currentHandle.group);
      currentHandle.dispose();
    }
    currentHandle = buildTropismScene(id);
    scene.add(currentHandle.group);

    // Update labels & right card
    rightTitle.textContent = meta.title;
    mLbl1.textContent = meta.metric1Label;
    mLbl2.textContent = meta.metric2Label;
    analysisText.textContent = meta.analysis;
    overlayText.textContent = meta.toggleLabel;

    potLabels.hidden = !meta.controlLabel && !meta.experimentLabel;
    lblLeft.textContent = meta.controlLabel;
    lblRight.textContent = meta.experimentLabel;

    dockRow1.hidden = !meta.hasTimeline;
    renderSpecificControls(meta);

    // Smoothly frame single-pot vs dual-pot experiments
    camera.position.set(0, meta.controlLabel ? 2.6 : 2.9, meta.controlLabel ? 8.6 : 6.4);
    controls.target.set(0, meta.controlLabel ? 1.0 : 1.55, 0);
    controls.update();
  }

  function resize(): void {
    const w = Math.max(1, stageCard.clientWidth);
    const h = Math.max(1, stageCard.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(stageCard);

  selectExperiment('huong-sang');
  resize();
  applyStageTheme(darkStage);

  let rafId = 0;
  let disposed = false;
  let lastTs = performance.now();

  const loop = (ts: number) => {
    if (disposed) return;
    rafId = window.requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (playing && currentMeta.hasTimeline) {
      simState.progress += dt * 0.08 * simSpeed;
      if (simState.progress > 1) simState.progress = 1;
      slider.value = simState.progress.toFixed(3);
    }

    // Smooth trigger transitions for Mimosa and Venus flytrap
    simState.mimosaState += (targetMimosa - simState.mimosaState) * Math.min(1, dt * 6);
    simState.flytrapState += (targetFlytrap - simState.flytrapState) * Math.min(1, dt * 10);

    if (currentHandle) {
      const m = currentHandle.update(simState, ts / 1000);
      mVal1.textContent = m.metric1;
      mVal2.textContent = m.metric2;
      timeLabel.textContent = m.timeText;
    }

    controls.update();
    renderer.render(scene, camera);
  };
  rafId = window.requestAnimationFrame(loop);

  return {
    element: root,
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      if (currentHandle) currentHandle.dispose();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

function buildQuizView(container: HTMLElement): void {
  const card = document.createElement('section');
  card.className = 'panel tropism-quiz-shell';

  const head = document.createElement('div');
  head.className = 'tropism-quiz-head';

  const titleBox = document.createElement('div');
  const ey = document.createElement('span');
  ey.className = 'small';
  ey.textContent = 'HỌC LIỆU CỦNG CỐ • CẢM ỨNG Ở THỰC VẬT';
  const h2 = document.createElement('h2');
  h2.textContent = 'Trắc Nghiệm Cảm Ứng Ở Thực Vật';
  titleBox.append(ey, h2);

  const scoreBox = document.createElement('div');
  scoreBox.className = 'tropism-quiz-score';
  const scoreLbl = document.createElement('span');
  scoreLbl.className = 'small';
  scoreLbl.textContent = 'ĐIỂM SỐ';
  const scoreVal = document.createElement('strong');
  scoreVal.id = 'tropismQuizScore';
  scoreBox.append(scoreLbl, scoreVal);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = '↺ Làm lại';

  head.append(titleBox, scoreBox, resetBtn);

  const filterRow = document.createElement('div');
  filterRow.className = 'filter-group';

  const progressBar = document.createElement('div');
  progressBar.className = 'tropism-quiz-progress';
  const progressMeta = document.createElement('div');
  progressMeta.className = 'slider-head';
  const answeredSpan = document.createElement('span');
  const accSpan = document.createElement('span');
  progressMeta.append(answeredSpan, accSpan);
  const track = document.createElement('div');
  track.className = 'tropism-prog-track';
  const fill = document.createElement('div');
  fill.className = 'tropism-prog-fill';
  track.append(fill);
  progressBar.append(progressMeta, track);

  const list = document.createElement('div');
  list.className = 'tropism-quiz-list';

  let activeTopic: QuizTopic = 'all';
  const answers = new Map<string, number>();

  const topicDefs: { id: QuizTopic; label: string }[] = [
    { id: 'all', label: `Tất cả (${TROPISM_QUIZ.length})` },
    { id: 'khai-niem', label: 'Khái niệm & Đặc điểm' },
    { id: 'huong-dong', label: 'Hướng động & Auxin' },
    { id: 'ung-dong', label: 'Ứng động & Cơ chế' },
    { id: 'ung-dung', label: 'Ứng dụng thực tiễn' },
  ];

  const filterBtns: HTMLButtonElement[] = [];
  for (const t of topicDefs) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t.label;
    b.setAttribute('aria-pressed', String(t.id === 'all'));
    b.addEventListener('click', () => {
      activeTopic = t.id;
      filterBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderQuestions();
    });
    filterBtns.push(b);
    filterRow.append(b);
  }

  function syncStats(): void {
    const total = TROPISM_QUIZ.length;
    const answered = answers.size;
    let correct = 0;
    for (const q of TROPISM_QUIZ) {
      if (answers.get(q.id) === q.correctIndex) correct += 1;
    }
    const pct = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    scoreVal.textContent = `${correct} / ${total}`;
    answeredSpan.textContent = `Đã trả lời: ${answered} / ${total} câu`;
    accSpan.textContent = `Độ chính xác: ${pct}%`;
    fill.style.width = `${Math.round((answered / total) * 100)}%`;
  }

  function renderQuestions(): void {
    list.textContent = '';
    const items =
      activeTopic === 'all'
        ? TROPISM_QUIZ
        : TROPISM_QUIZ.filter((q) => q.topic === activeTopic);

    items.forEach((q, idx) => {
      const qc = document.createElement('article');
      qc.className = 'tropism-q-card';

      const qHead = document.createElement('div');
      qHead.className = 'slider-head';
      const qNum = document.createElement('span');
      qNum.className = 'small';
      qNum.style.fontWeight = '700';
      qNum.textContent = `CÂU ${idx + 1}`;
      const qTag = document.createElement('span');
      qTag.className = 'tag';
      qTag.textContent = q.topicLabel;
      qHead.append(qNum, qTag);

      const qText = document.createElement('p');
      qText.className = 'quiz-question';
      qText.textContent = q.question;

      const opts = document.createElement('div');
      opts.className = 'tropism-q-opts';

      const expBox = document.createElement('div');
      expBox.className = 'tropism-q-exp';
      const picked = answers.get(q.id);
      expBox.hidden = picked === undefined;

      q.options.forEach((optText, oIdx) => {
        const ob = document.createElement('button');
        ob.type = 'button';
        ob.className = 'tropism-q-opt';
        const badge = document.createElement('span');
        badge.className = 'opt-letter';
        badge.textContent = String.fromCharCode(65 + oIdx);
        ob.append(badge, document.createTextNode(optText));

        if (picked !== undefined) {
          if (oIdx === q.correctIndex) ob.classList.add('is-correct');
          else if (oIdx === picked) ob.classList.add('is-wrong');
        }

        ob.addEventListener('click', () => {
          answers.set(q.id, oIdx);
          syncStats();
          renderQuestions();
        });
        opts.append(ob);
      });

      if (picked !== undefined) {
        const ok = picked === q.correctIndex;
        expBox.className = ok ? 'tropism-q-exp ok-bg' : 'tropism-q-exp no-bg';
        expBox.textContent = `${ok ? '✅ Chính xác! ' : '❌ Chưa đúng. '}Giải thích: ${q.explanation}`;
      }

      qc.append(qHead, qText, opts, expBox);
      list.append(qc);
    });
  }

  resetBtn.addEventListener('click', () => {
    answers.clear();
    syncStats();
    renderQuestions();
  });

  syncStats();
  renderQuestions();
  card.append(head, filterRow, progressBar, list);
  container.append(card);
}
