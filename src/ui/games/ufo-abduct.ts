import { loadMetrics, updateMetrics } from '../../data/progress-store';

interface StudentWalker {
  name: string;
  shortName: string;
  x: number;
  y: number;
  vx: number;
  shirtColor: string;
  hairColor: string;
  bobPhase: number;
  abducted: boolean;
  scale: number;
}

interface StarDot {
  nx: number;
  ny: number;
  r: number;
  phase: number;
}

interface BeamSpark {
  x: number;
  y: number;
  vy: number;
  alpha: number;
}

const SHIRT_COLORS = ['#38bdf8', '#f472b6', '#34d399', '#fbbf24', '#a78bfa', '#fb7185', '#60a5fa'];
const HAIR_COLORS = ['#1e293b', '#451a03', '#334155', '#78350f'];

const CHALLENGES = [
  '⚡ Trả lời nhanh trong 15 giây',
  '🔬 Giải thích hiện tượng thực tế',
  '🕵️ Bắt 1 lỗi sai khoa học của AI',
  '🌟 Cộng điểm thưởng +2 cho tổ!',
] as const;

function shortenName(full: string): string {
  const parts = full.trim().split(/\s+/);
  return parts.length > 2 ? parts.slice(-2).join(' ') : full.trim();
}

function playUfoSound(kind: 'scan' | 'abduct'): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (kind === 'scan') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1180, ctx.currentTime + 0.9);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.96);
    }
  } catch {
    // Ignore audio restrictions
  }
}

export interface UfoAbductController {
  element: HTMLElement;
  refreshRoster: () => void;
  dispose: () => void;
}

export function createUfoAbductCanvasArena(onRosterChanged: () => void): UfoAbductController {
  const section = document.createElement('section');
  section.className = 'panel canvas-game-panel';
  section.id = 'gameUfoSection';

  const topBar = document.createElement('div');
  topBar.className = 'game-toolbar';

  const scanBtn = document.createElement('button');
  scanBtn.type = 'button';
  scanBtn.id = 'bStartUfoRace';
  scanBtn.className = 'cta-primary';
  scanBtn.textContent = '🛸 QUÉT TIA SÁNG BẮT CÓC!';

  let soundEnabled = true;
  const soundBtn = document.createElement('button');
  soundBtn.type = 'button';
  soundBtn.textContent = '🔊 Âm thanh';
  soundBtn.setAttribute('aria-pressed', 'true');
  soundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundBtn.setAttribute('aria-pressed', String(soundEnabled));
    soundBtn.textContent = soundEnabled ? '🔊 Âm thanh' : '🔇 Tắt tiếng';
  });

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = '🔄 Lượt mới (cả lớp)';

  const fullBtn = document.createElement('button');
  fullBtn.type = 'button';
  fullBtn.textContent = '📺 Toàn màn hình TV';

  topBar.append(scanBtn, soundBtn, resetBtn, fullBtn);

  const stage = document.createElement('div');
  stage.className = 'arena-stage ufo-stage';
  stage.id = 'ufo-abduct-stage-container';

  const hudStatus = document.createElement('div');
  hudStatus.className = 'arena-hud-status ufo-hud';
  hudStatus.id = 'ufo-abduct-status';

  const winnerCard = document.createElement('div');
  winnerCard.className = 'arena-winner-overlay';
  winnerCard.id = 'ufoWinnerBanner';
  winnerCard.hidden = true;

  const canvas = document.createElement('canvas');
  canvas.id = 'ufo-abduct-canvas';
  canvas.className = 'arena-canvas';

  stage.append(canvas, hudStatus, winnerCard);
  section.append(topBar, stage);

  fullBtn.addEventListener('click', () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (stage.requestFullscreen) {
      void stage.requestFullscreen();
    }
  });

  const ctx = canvas.getContext('2d');
  const stars: StarDot[] = Array.from({ length: 70 }, (_, i) => ({
    nx: ((i * 37) % 100) / 100,
    ny: ((i * 23) % 52) / 100,
    r: 1 + (i % 3) * 0.7,
    phase: i * 0.7,
  }));

  let walkers: StudentWalker[] = [];
  let sparks: BeamSpark[] = [];
  let state: 'idle' | 'scanning' | 'abducting' | 'done' = 'idle';
  let ufoX = 300;
  let ufoY = 115;
  let targetWalker: StudentWalker | null = null;
  let phaseStart = 0;
  let rafId = 0;
  let disposed = false;

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(360, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  };

  const buildScene = () => {
    const { w, h } = resize();
    const m = loadMetrics();
    let pool = m.classRoster.filter((n) => !m.calledStudents.includes(n));
    if (pool.length === 0) {
      updateMetrics((draft) => {
        draft.calledStudents = [];
      });
      pool = [...m.classRoster];
    }

    const groundTop = h * 0.65;
    const groundH = h * 0.28;
    const count = Math.min(pool.length, 18);
    const active = pool.slice(0, count);

    walkers = active.map((name, i) => ({
      name,
      shortName: shortenName(name),
      x: 55 + ((i + 0.5) / count) * (w - 110),
      y: groundTop + 20 + ((i * 29) % Math.max(40, groundH - 30)),
      vx: (i % 2 === 0 ? 1 : -1) * (0.35 + (i % 4) * 0.14),
      shirtColor: SHIRT_COLORS[i % SHIRT_COLORS.length],
      hairColor: HAIR_COLORS[i % HAIR_COLORS.length],
      bobPhase: i * 0.8,
      abducted: false,
      scale: 1,
    }));

    ufoX = w * 0.5;
    ufoY = Math.max(84, h * 0.22);
    targetWalker = null;
    sparks = [];
    state = 'idle';
    winnerCard.hidden = true;
    scanBtn.disabled = false;
    hudStatus.textContent = `🛸 Đĩa bay UFO đang lơ lửng trên sân trường! (${walkers.length} bạn sẵn sàng — bấm QUÉT TIA SÁNG)`;
  };

  const drawBackground = (c: CanvasRenderingContext2D, w: number, h: number, now: number) => {
    // Deep night sky
    const sky = c.createLinearGradient(0, 0, 0, h * 0.66);
    sky.addColorStop(0, '#020617');
    sky.addColorStop(0.55, '#0f172a');
    sky.addColorStop(1, '#1e1b4b');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h * 0.66);

    // Twinkling stars
    for (const s of stars) {
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(now * 0.002 + s.phase));
      c.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
      c.beginPath();
      c.arc(s.nx * w, s.ny * h, s.r, 0, Math.PI * 2);
      c.fill();
    }

    // Glowing moon
    c.save();
    c.fillStyle = '#fef08a';
    c.shadowColor = '#facc15';
    c.shadowBlur = 24;
    c.beginPath();
    c.arc(w - 72, 68, 22, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Distant hills & school silhouette
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.moveTo(0, h * 0.62);
    c.quadraticCurveTo(w * 0.25, h * 0.5, w * 0.5, h * 0.6);
    c.quadraticCurveTo(w * 0.78, h * 0.51, w, h * 0.61);
    c.lineTo(w, h * 0.66);
    c.lineTo(0, h * 0.66);
    c.closePath();
    c.fill();

    // Grass strip & paved night schoolyard
    c.fillStyle = '#14532d';
    c.fillRect(0, h * 0.62, w, h * 0.07);

    const yard = c.createLinearGradient(0, h * 0.68, 0, h);
    yard.addColorStop(0, '#1e293b');
    yard.addColorStop(1, '#0f172a');
    c.fillStyle = yard;
    c.fillRect(0, h * 0.68, w, h * 0.32);

    // Street lampposts + trees along top edge of yard
    const treePositions = [0.08, 0.28, 0.52, 0.74, 0.92];
    for (const nx of treePositions) {
      const px = nx * w;
      const py = h * 0.64;
      c.fillStyle = '#78350f';
      c.fillRect(px - 4, py - 24, 8, 26);
      c.fillStyle = '#15803d';
      c.beginPath();
      c.arc(px, py - 34, 20, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#22c55e';
      c.beginPath();
      c.arc(px - 6, py - 38, 10, 0, Math.PI * 2);
      c.fill();
    }

    for (const nx of [0.18, 0.63, 0.84]) {
      const px = nx * w;
      const py = h * 0.65;
      c.fillStyle = '#475569';
      c.fillRect(px - 2.5, py - 46, 5, 48);
      // Warm lamp glow
      const glow = c.createRadialGradient(px, py - 46, 2, px, py - 10, 52);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      c.fillStyle = glow;
      c.beginPath();
      c.moveTo(px, py - 46);
      c.lineTo(px - 34, py + 24);
      c.lineTo(px + 34, py + 24);
      c.closePath();
      c.fill();

      c.fillStyle = '#fef08a';
      c.beginPath();
      c.arc(px, py - 46, 5, 0, Math.PI * 2);
      c.fill();
    }
  };

  const drawStudent = (c: CanvasRenderingContext2D, st: StudentWalker, now: number) => {
    const bob = st.abducted
      ? Math.sin(now * 0.025) * 4
      : Math.abs(Math.sin(now * 0.008 + st.bobPhase)) * 3;
    c.save();
    c.translate(st.x, st.y - bob);
    c.scale(st.scale, st.scale);

    // Shadow on ground if not abducted
    if (!st.abducted) {
      c.fillStyle = 'rgba(2, 6, 23, 0.45)';
      c.beginPath();
      c.ellipse(0, 18 + bob, 11, 4, 0, 0, Math.PI * 2);
      c.fill();
    }

    // Legs
    c.strokeStyle = '#cbd5e1';
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    const legSwing = st.abducted ? 5 : Math.sin(now * 0.01 + st.bobPhase) * 4;
    c.beginPath();
    c.moveTo(-3, 9);
    c.lineTo(-4 - legSwing * 0.4, 17);
    c.moveTo(3, 9);
    c.lineTo(4 + legSwing * 0.4, 17);
    c.stroke();

    // Shirt body
    c.fillStyle = st.shirtColor;
    c.beginPath();
    c.roundRect(-8, -3, 16, 13, 5);
    c.fill();

    // Head
    c.fillStyle = '#fde68a';
    c.beginPath();
    c.arc(0, -10, 8, 0, Math.PI * 2);
    c.fill();

    // Hair cap
    c.fillStyle = st.hairColor;
    c.beginPath();
    c.arc(0, -12, 8.2, Math.PI, Math.PI * 2);
    c.fill();

    // Eyes
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.arc(-2.6, -9.5, 1.3, 0, Math.PI * 2);
    c.arc(2.6, -9.5, 1.3, 0, Math.PI * 2);
    c.fill();

    // Floating name label
    c.font = '700 11.5px "Be Vietnam Pro", sans-serif';
    const tw = c.measureText(st.shortName).width;
    const pw = tw + 12;
    c.fillStyle = st.abducted ? '#34d399' : 'rgba(15, 23, 42, 0.85)';
    c.strokeStyle = st.abducted ? '#ecfdf5' : st.shirtColor;
    c.lineWidth = 1.4;
    c.beginPath();
    c.roundRect(-pw / 2, -37, pw, 18, 9);
    c.fill();
    c.stroke();

    c.fillStyle = st.abducted ? '#022c22' : '#f8fafc';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(st.shortName, 0, -28);

    c.restore();
  };

  const drawUfoShip = (c: CanvasRenderingContext2D, x: number, y: number, h: number, now: number) => {
    const hover = Math.sin(now * 0.005) * 6;
    const uy = y + hover;

    // Tractor beam when scanning or abducting
    if (state === 'scanning' || state === 'abducting') {
      const beamAlpha = state === 'abducting' ? 0.5 : 0.32;
      const beamW = state === 'abducting' ? 68 : 54;
      const beamGrad = c.createLinearGradient(x, uy + 14, x, h * 0.94);
      beamGrad.addColorStop(0, `rgba(52, 211, 153, ${beamAlpha})`);
      beamGrad.addColorStop(0.7, `rgba(16, 185, 129, ${(beamAlpha * 0.45).toFixed(2)})`);
      beamGrad.addColorStop(1, 'rgba(16, 185, 129, 0.04)');

      c.fillStyle = beamGrad;
      c.beginPath();
      c.moveTo(x - 18, uy + 14);
      c.lineTo(x + 18, uy + 14);
      c.lineTo(x + beamW, h * 0.93);
      c.lineTo(x - beamW, h * 0.93);
      c.closePath();
      c.fill();

      // Glowing ground ring
      c.strokeStyle = 'rgba(52, 211, 153, 0.8)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(x, h * 0.91, beamW * 0.85, 12, 0, 0, Math.PI * 2);
      c.stroke();
    }

    c.save();
    c.translate(x, uy);

    // Outer glow
    c.shadowColor = '#34d399';
    c.shadowBlur = 22;

    // Glass dome
    const domeGrad = c.createRadialGradient(-6, -16, 4, 0, -8, 28);
    domeGrad.addColorStop(0, '#a7f3d0');
    domeGrad.addColorStop(0.6, '#10b981');
    domeGrad.addColorStop(1, '#064e3b');
    c.fillStyle = domeGrad;
    c.beginPath();
    c.ellipse(0, -6, 26, 20, 0, Math.PI, Math.PI * 2);
    c.fill();

    // Metallic saucer body
    const bodyGrad = c.createLinearGradient(-54, -4, 54, 14);
    bodyGrad.addColorStop(0, '#64748b');
    bodyGrad.addColorStop(0.5, '#e2e8f0');
    bodyGrad.addColorStop(1, '#475569');
    c.fillStyle = bodyGrad;
    c.strokeStyle = '#34d399';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0, 4, 54, 16, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    c.shadowBlur = 0;

    // Rotating neon lights around rim
    const lightCount = 7;
    for (let i = 0; i < lightCount; i++) {
      const lx = -38 + (i / (lightCount - 1)) * 76;
      const ly = 5 + Math.sin((i / (lightCount - 1)) * Math.PI) * 5;
      const active = Math.floor(now / 140 + i) % 3 === 0;
      c.fillStyle = active ? '#fde047' : '#34d399';
      c.beginPath();
      c.arc(lx, ly, active ? 4.2 : 3, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  };

  const renderFrame = (now: number) => {
    if (disposed || !ctx) return;
    const rect = stage.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(360, Math.floor(rect.height));

    // Update student walking
    for (const st of walkers) {
      if (!st.abducted) {
        st.x += st.vx;
        if (st.x < 44 || st.x > w - 44) st.vx *= -1;
      }
    }

    // Update UFO state machine
    if (state === 'idle') {
      ufoX = w * 0.5 + Math.sin(now * 0.0012) * (w * 0.22);
    } else if (state === 'scanning' && targetWalker) {
      const elapsed = now - phaseStart;
      if (elapsed < 3400) {
        // Dramatic sweeping patrol across the schoolyard
        const sweep = Math.sin(elapsed * 0.0048) * (w * 0.36);
        ufoX += (w * 0.5 + sweep - ufoX) * 0.14;
      } else {
        // Lock onto target student
        ufoX += (targetWalker.x - ufoX) * 0.16;
        if (Math.abs(ufoX - targetWalker.x) < 10 && elapsed > 4000) {
          state = 'abducting';
          phaseStart = now;
          targetWalker.abducted = true;
          if (soundEnabled) playUfoSound('abduct');
          hudStatus.textContent = `✨ ĐÃ KHÓA MỤC TIÊU! Đang hút ${targetWalker.name} lên đĩa bay UFO!`;
        }
      }
    } else if (state === 'abducting' && targetWalker) {
      ufoX += (targetWalker.x - ufoX) * 0.2;
      targetWalker.y += (ufoY + 18 - targetWalker.y) * 0.055;
      targetWalker.scale = Math.max(0.35, targetWalker.scale - 0.008);

      // Rising emerald sparkles
      sparks.push({
        x: targetWalker.x + (Math.random() - 0.5) * 44,
        y: targetWalker.y + 16,
        vy: -2.2 - Math.random() * 2,
        alpha: 1,
      });

      if (Math.abs(targetWalker.y - (ufoY + 18)) < 18) {
        state = 'done';
        scanBtn.disabled = false;
        const chosen = targetWalker;
        const challenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
        updateMetrics((draft) => {
          draft.wheelSpins += 1;
          draft.calledStudents.push(chosen.name);
        });
        onRosterChanged();

        hudStatus.textContent = `🛸 Đã hút thành công ${chosen.name} lên phi thuyền!`;
        winnerCard.hidden = false;
        winnerCard.textContent = '';
        const winH = document.createElement('div');
        winH.className = 'wheel-winner';
        winH.textContent = `🛸 Người được chọn: ${chosen.name}!`;
        const winC = document.createElement('div');
        winC.className = 'wheel-challenge';
        winC.textContent = `Thử thách: ${challenge}`;
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.textContent = 'Đóng & Quét lượt tiếp theo';
        closeBtn.addEventListener('click', () => {
          buildScene();
        });
        winnerCard.append(winH, winC, closeBtn);
      }
    }

    drawBackground(ctx, w, h, now);

    // Draw students
    const sorted = [...walkers].sort((a, b) => a.y - b.y);
    for (const st of sorted) {
      if (state === 'done' && st === targetWalker) continue;
      drawStudent(ctx, st, now);
    }

    // Draw tractor beam & UFO ship on top
    drawUfoShip(ctx, ufoX, ufoY, h, now);

    // Draw rising emerald sparkles
    for (const sp of sparks) {
      sp.y += sp.vy;
      sp.alpha -= 0.025;
      ctx.fillStyle = `rgba(167, 243, 208, ${Math.max(0, sp.alpha).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    sparks = sparks.filter((sp) => sp.alpha > 0);

    rafId = window.requestAnimationFrame(renderFrame);
  };

  scanBtn.addEventListener('click', () => {
    if (state === 'scanning' || state === 'abducting') return;
    if (state === 'done') buildScene();
    if (walkers.length === 0) return;

    targetWalker = walkers[Math.floor(Math.random() * walkers.length)];
    state = 'scanning';
    phaseStart = performance.now();
    scanBtn.disabled = true;
    winnerCard.hidden = true;
    if (soundEnabled) playUfoSound('scan');
    hudStatus.textContent = '🛸 UFO đang quét tia sáng neon khắp sân trường tìm bạn may mắn…';
  });

  resetBtn.addEventListener('click', () => {
    updateMetrics((m) => {
      m.calledStudents = [];
    });
    onRosterChanged();
    buildScene();
  });

  const ro = new ResizeObserver(() => {
    if (state === 'idle' || state === 'done') {
      buildScene();
    } else {
      resize();
    }
  });
  ro.observe(stage);

  buildScene();
  rafId = window.requestAnimationFrame(renderFrame);

  return {
    element: section,
    refreshRoster() {
      if (state === 'idle' || state === 'done') buildScene();
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    },
  };
}
