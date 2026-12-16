import { loadMetrics, updateMetrics } from '../../data/progress-store';

interface DuckEntity {
  name: string;
  shortName: string;
  x: number;
  y: number;
  baseY: number;
  startX: number;
  bodyColor: string;
  wingColor: string;
  capColor: string;
  wobblePhase: number;
  speedMul: number;
  burst: number;
  isWinner: boolean;
}

interface RiverDecor {
  x: number;
  y: number;
  type: 'lotus' | 'lily' | 'ripple';
  size: number;
  phase: number;
}

interface ConfettiDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rot: number;
  vr: number;
}

const DUCK_PALETTES = [
  { body: '#fde047', wing: '#facc15', cap: '#ef4444' },
  { body: '#fef08a', wing: '#eab308', cap: '#3b82f6' },
  { body: '#fcd34d', wing: '#f59e0b', cap: '#10b981' },
  { body: '#ffedd5', wing: '#fb923c', cap: '#ec4899' },
  { body: '#fef9c3', wing: '#facc15', cap: '#8b5cf6' },
  { body: '#fde68a', wing: '#d97706', cap: '#06b6d4' },
];

const CHALLENGES = [
  '⚡ Trả lời nhanh trong 15 giây',
  '🔬 Giải thích hiện tượng thực tế',
  '🕵️ Bắt 1 lỗi sai khoa học của AI',
  '🌟 Cộng điểm thưởng +2 cho tổ!',
] as const;

function playTone(freq: number, duration: number, type: OscillatorType = 'triangle', vol = 0.1): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio restrictions
  }
}

function playFanfare(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    window.setTimeout(() => playTone(f, 0.32, 'triangle', 0.12), idx * 110);
  });
}

function shortenName(full: string): string {
  const parts = full.trim().split(/\s+/);
  return parts.length > 2 ? parts.slice(-2).join(' ') : full.trim();
}

export interface DuckRaceController {
  element: HTMLElement;
  refreshRoster: () => void;
  dispose: () => void;
}

export function createDuckRaceCanvasArena(onRosterChanged: () => void): DuckRaceController {
  const section = document.createElement('section');
  section.className = 'panel canvas-game-panel';
  section.id = 'gameDuckSection';

  // Top controls bar
  const topBar = document.createElement('div');
  topBar.className = 'game-toolbar';

  const startBtn = document.createElement('button');
  startBtn.type = 'button';
  startBtn.id = 'bStartDuckRace';
  startBtn.className = 'cta-primary';
  startBtn.textContent = '🦆 XUẤT PHÁT ĐUA VỊT!';

  const durSelect = document.createElement('select');
  durSelect.className = 'duck-select';
  for (const sec of [6, 9, 12]) {
    const opt = document.createElement('option');
    opt.value = String(sec);
    opt.textContent = `Thời lượng: ${sec} giây`;
    if (sec === 9) opt.selected = true;
    durSelect.append(opt);
  }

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

  topBar.append(startBtn, durSelect, soundBtn, resetBtn, fullBtn);

  // Canvas stage wrapper
  const stage = document.createElement('div');
  stage.className = 'arena-stage duck-stage';
  stage.id = 'duck-race-container';

  const hudStatus = document.createElement('div');
  hudStatus.className = 'arena-hud-status';
  hudStatus.id = 'duck-race-status';

  const leaderboard = document.createElement('div');
  leaderboard.className = 'arena-leaderboard';
  leaderboard.id = 'duck-leaderboard';
  leaderboard.hidden = true;

  const countdownEl = document.createElement('div');
  countdownEl.className = 'arena-countdown';
  countdownEl.hidden = true;

  const winnerCard = document.createElement('div');
  winnerCard.className = 'arena-winner-overlay';
  winnerCard.id = 'duckWinnerBanner';
  winnerCard.hidden = true;

  const canvas = document.createElement('canvas');
  canvas.id = 'duck-race-canvas';
  canvas.className = 'arena-canvas';

  stage.append(canvas, hudStatus, leaderboard, countdownEl, winnerCard);
  section.append(topBar, stage);

  fullBtn.addEventListener('click', () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (stage.requestFullscreen) {
      void stage.requestFullscreen();
    }
  });

  const ctx = canvas.getContext('2d');
  let ducks: DuckEntity[] = [];
  let decors: RiverDecor[] = [];
  let confetti: ConfettiDot[] = [];
  let state: 'idle' | 'countdown' | 'racing' | 'finished' = 'idle';
  let cameraX = 0;
  let trackLength = 3000;
  let finishX = 2780;
  let raceStartTime = 0;
  let raceDurationMs = 9000;
  let winnerDuck: DuckEntity | null = null;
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

  const buildDucks = () => {
    const { w, h } = resize();
    const m = loadMetrics();
    let pool = m.classRoster.filter((n) => !m.calledStudents.includes(n));
    if (pool.length === 0) {
      updateMetrics((draft) => {
        draft.calledStudents = [];
      });
      pool = [...m.classRoster];
    }

    const durSec = Number(durSelect.value) || 9;
    trackLength = Math.max(2400, Math.round(w * 2.4 * (durSec / 6)));
    finishX = trackLength - 180;

    const topBankH = Math.max(66, Math.floor(h * 0.16));
    const botBankH = Math.max(58, Math.floor(h * 0.14));
    const waterH = h - topBankH - botBankH;
    const count = Math.min(pool.length, 20);
    const activeNames = pool.slice(0, count);

    const cols = count > 10 ? 2 : 1;
    const rowsPerCol = Math.ceil(count / cols);
    const padY = 26;
    const usableH = Math.max(80, waterH - padY * 2);
    const stepY = rowsPerCol > 1 ? usableH / (rowsPerCol - 1) : 0;

    ducks = activeNames.map((name, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const pal = DUCK_PALETTES[i % DUCK_PALETTES.length];
      const baseY = topBankH + padY + (rowsPerCol > 1 ? row * stepY : usableH / 2) + (col === 1 ? stepY * 0.35 : 0);
      const startX = 145 - col * 62;
      return {
        name,
        shortName: shortenName(name),
        x: startX,
        y: baseY,
        baseY,
        startX,
        bodyColor: pal.body,
        wingColor: pal.wing,
        capColor: pal.cap,
        wobblePhase: i * 0.9,
        speedMul: 0.92 + Math.random() * 0.14,
        burst: 0,
        isWinner: false,
      };
    });

    decors = [];
    for (let rx = 160; rx < trackLength - 120; rx += 135) {
      decors.push({
        x: rx + (rx % 37),
        y: topBankH + 22 + ((rx * 19) % Math.max(40, waterH - 44)),
        type: rx % 3 === 0 ? 'lotus' : rx % 2 === 0 ? 'lily' : 'ripple',
        size: 13 + (rx % 6) * 2,
        phase: rx * 0.1,
      });
    }

    cameraX = 0;
    confetti = [];
    winnerDuck = null;
    state = 'idle';
    leaderboard.hidden = true;
    winnerCard.hidden = true;
    countdownEl.hidden = true;
    startBtn.disabled = false;
    hudStatus.textContent = `🦆 Sẵn sàng xuất phát (${ducks.length} chú vịt • Còn ${pool.length}/${m.classRoster.length} HS chưa gọi)`;
  };

  const drawBankTrees = (c: CanvasRenderingContext2D, w: number, topH: number, h: number, botH: number) => {
    // Sky + Top grass bank
    const grassTop = c.createLinearGradient(0, 0, 0, topH);
    grassTop.addColorStop(0, '#4ade80');
    grassTop.addColorStop(0.72, '#22c55e');
    grassTop.addColorStop(1, '#a16207');
    c.fillStyle = grassTop;
    c.fillRect(0, 0, w, topH);

    // Bottom grass bank
    const grassBot = c.createLinearGradient(0, h - botH, 0, h);
    grassBot.addColorStop(0, '#a16207');
    grassBot.addColorStop(0.22, '#22c55e');
    grassBot.addColorStop(1, '#15803d');
    c.fillStyle = grassBot;
    c.fillRect(0, h - botH, w, botH);

    // Scrolling bushes & trees along top bank
    const spacing = 130;
    const first = Math.floor(cameraX / spacing) * spacing;
    for (let tx = first - spacing; tx < cameraX + w + spacing; tx += spacing) {
      const sx = tx - cameraX;
      c.fillStyle = '#15803d';
      c.beginPath();
      c.arc(sx + 25, topH - 28, 22, 0, Math.PI * 2);
      c.arc(sx + 48, topH - 22, 16, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#86efac';
      c.beginPath();
      c.arc(sx + 22, topH - 34, 10, 0, Math.PI * 2);
      c.fill();

      // Cute flowers on bottom bank
      c.fillStyle = tx % 260 === 0 ? '#fde047' : '#f472b6';
      c.beginPath();
      c.arc(sx + 60, h - botH + 26, 4.5, 0, Math.PI * 2);
      c.fill();
    }
  };

  const drawDuckSprite = (c: CanvasRenderingContext2D, d: DuckEntity, now: number) => {
    const sx = d.x - cameraX;
    const bob = Math.sin(now * 0.008 + d.wobblePhase) * (state === 'racing' ? 3.5 : 1.8);
    const sy = d.y + bob;

    c.save();
    c.translate(sx, sy);

    // Water wake ripples behind duck when racing
    if (state === 'racing' || state === 'finished') {
      c.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-18, 6);
      c.lineTo(-34 - Math.sin(now * 0.02 + d.wobblePhase) * 6, 13);
      c.moveTo(-18, 2);
      c.lineTo(-36, -3);
      c.stroke();
    }

    // Shadow under duck
    c.fillStyle = 'rgba(12, 74, 110, 0.28)';
    c.beginPath();
    c.ellipse(0, 12, 18, 6, 0, 0, Math.PI * 2);
    c.fill();

    // Body
    c.fillStyle = d.bodyColor;
    c.strokeStyle = '#92400e';
    c.lineWidth = 1.8;
    c.beginPath();
    c.ellipse(-2, 4, 17, 11, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Animated wing
    const wingAngle = Math.sin(now * 0.018 + d.wobblePhase) * (state === 'racing' ? 0.35 : 0.08);
    c.save();
    c.translate(-5, 3);
    c.rotate(wingAngle);
    c.fillStyle = d.wingColor;
    c.beginPath();
    c.ellipse(0, 0, 9, 5, -0.2, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Head
    c.fillStyle = d.bodyColor;
    c.beginPath();
    c.arc(11, -7, 9.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Swim cap
    c.fillStyle = d.capColor;
    c.beginPath();
    c.arc(10, -10, 8.5, Math.PI * 1.05, Math.PI * 1.95);
    c.closePath();
    c.fill();

    // Orange beak
    c.fillStyle = '#f97316';
    c.beginPath();
    c.moveTo(19, -8);
    c.lineTo(27, -5.5);
    c.lineTo(19, -2.5);
    c.closePath();
    c.fill();
    c.stroke();

    // Eye
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.arc(14.5, -8.5, 2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(15.2, -9.2, 0.7, 0, Math.PI * 2);
    c.fill();

    // Winner crown
    if (d.isWinner && state === 'finished') {
      c.fillStyle = '#facc15';
      c.strokeStyle = '#a16207';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(4, -18);
      c.lineTo(7, -26);
      c.lineTo(11, -20);
      c.lineTo(15, -26);
      c.lineTo(18, -18);
      c.closePath();
      c.fill();
      c.stroke();
    }

    // Crisp floating name pill
    c.font = '700 12px "Be Vietnam Pro", sans-serif';
    const textW = c.measureText(d.shortName).width;
    const pillW = textW + 14;
    c.fillStyle = d.isWinner && state === 'finished' ? '#fef08a' : 'rgba(255,255,255,0.92)';
    c.strokeStyle = d.capColor;
    c.lineWidth = 1.6;
    c.beginPath();
    c.roundRect(-pillW / 2 - 22, -26, pillW, 20, 10);
    c.fill();
    c.stroke();

    c.fillStyle = '#0f172a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(d.shortName, -22, -16);

    c.restore();
  };

  const renderFrame = (now: number) => {
    if (disposed || !ctx) return;
    const rect = stage.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(360, Math.floor(rect.height));

    const topBankH = Math.max(66, Math.floor(h * 0.16));
    const botBankH = Math.max(58, Math.floor(h * 0.14));
    const waterH = h - topBankH - botBankH;

    // 1. Update racing physics
    if (state === 'racing' && winnerDuck) {
      const elapsed = now - raceStartTime;
      const t = Math.min(1, elapsed / raceDurationMs);

      let leaderX = 0;
      for (const d of ducks) {
        if (Math.random() < 0.04) {
          d.burst = (Math.random() - 0.35) * 4.2;
        }
        const targetEnd = d.isWinner ? finishX + 18 : finishX - 28 - (d.wobblePhase % 7) * 26;
        // Dramatic rubber-band curve with late photo-finish surge for winner
        const ease =
          d.isWinner && t > 0.72
            ? t + (t - 0.72) * 0.25
            : t * (0.94 + Math.sin(t * Math.PI * 3 + d.wobblePhase) * 0.06);
        const desiredX = d.startX + (targetEnd - d.startX) * Math.min(1, ease) + d.burst * 8;
        d.x += (desiredX - d.x) * 0.12;
        if (d.x > leaderX) leaderX = d.x;
      }

      const desiredCam = Math.max(0, Math.min(trackLength - w, leaderX - w * 0.65));
      cameraX += (desiredCam - cameraX) * 0.14;

      // Update live Top 3 HUD
      const sorted = [...ducks].sort((a, b) => b.x - a.x);
      leaderboard.textContent = '';
      const lbHead = document.createElement('div');
      lbHead.className = 'lb-title';
      lbHead.textContent = '🏆 TOP 3 DẪN ĐẦU';
      leaderboard.append(lbHead);
      sorted.slice(0, 3).forEach((d, idx) => {
        const row = document.createElement('div');
        row.className = 'lb-row';
        row.textContent = `${['🥇', '🥈', '🥉'][idx]} ${d.shortName}`;
        leaderboard.append(row);
      });

      if (t >= 1) {
        state = 'finished';
        startBtn.disabled = false;
        if (soundEnabled) playFanfare();

        const challenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
        updateMetrics((draft) => {
          draft.wheelSpins += 1;
          draft.calledStudents.push(winnerDuck!.name);
        });
        onRosterChanged();

        hudStatus.textContent = `🏁 Về đích! Chúc mừng ${winnerDuck.name}!`;

        // Spawn confetti burst
        confetti = [];
        const cols = ['#facc15', '#34d399', '#38bdf8', '#f472b6', '#a78bfa', '#fb923c'];
        for (let i = 0; i < 85; i++) {
          confetti.push({
            x: w / 2 + (Math.random() - 0.5) * 260,
            y: h * 0.35 + (Math.random() - 0.5) * 80,
            vx: (Math.random() - 0.5) * 9,
            vy: -Math.random() * 8 - 2,
            color: cols[i % cols.length],
            size: 5 + Math.random() * 6,
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.25,
          });
        }

        winnerCard.hidden = false;
        winnerCard.textContent = '';
        const winH = document.createElement('div');
        winH.className = 'wheel-winner';
        winH.textContent = `🏆 Chú vịt vô địch: ${winnerDuck.name}!`;
        const winC = document.createElement('div');
        winC.className = 'wheel-challenge';
        winC.textContent = `Thử thách: ${challenge}`;
        const againBtn = document.createElement('button');
        againBtn.type = 'button';
        againBtn.textContent = 'Đóng bảng kết quả';
        againBtn.addEventListener('click', () => {
          winnerCard.hidden = true;
        });
        winnerCard.append(winH, winC, againBtn);
      }
    }

    // 2. Draw sparkling river water
    const waterGrad = ctx.createLinearGradient(0, topBankH, 0, h - botBankH);
    waterGrad.addColorStop(0, '#0284c7');
    waterGrad.addColorStop(0.5, '#0ea5e9');
    waterGrad.addColorStop(1, '#0369a1');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, topBankH, w, waterH);

    // Animated water wave lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    const waveOffset = (now * 0.04 + cameraX) % 90;
    for (let wy = topBankH + 22; wy < h - botBankH - 12; wy += 32) {
      for (let wx = -waveOffset; wx < w + 90; wx += 90) {
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 22, wy - 5, wx + 44, wy);
        ctx.stroke();
      }
    }

    // Riverbanks & foliage
    drawBankTrees(ctx, w, topBankH, h, botBankH);

    // River decorations (lily pads & lotus flowers)
    for (const dec of decors) {
      const sx = dec.x - cameraX;
      if (sx < -40 || sx > w + 40) continue;
      if (dec.type === 'lily' || dec.type === 'lotus') {
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(sx, dec.y, dec.size, 0.2, Math.PI * 1.9);
        ctx.lineTo(sx, dec.y);
        ctx.fill();
        if (dec.type === 'lotus') {
          ctx.fillStyle = '#f472b6';
          ctx.beginPath();
          ctx.arc(sx, dec.y - 2, dec.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Checkered Finish Line across the river
    const fx = finishX - cameraX;
    if (fx > -40 && fx < w + 60) {
      const sq = 14;
      for (let fy = topBankH; fy < h - botBankH; fy += sq) {
        const alt = Math.floor((fy - topBankH) / sq) % 2 === 0;
        ctx.fillStyle = alt ? '#ffffff' : '#0f172a';
        ctx.fillRect(fx, fy, sq, sq);
        ctx.fillStyle = alt ? '#0f172a' : '#ffffff';
        ctx.fillRect(fx + sq, fy, sq, sq);
      }
      // Finish flag banner
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(fx - 4, topBankH - 36, 6, 40);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(fx + 2, topBankH - 36, 42, 20);
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 11px sans-serif';
      ctx.fillText('ĐÍCH', fx + 8, topBankH - 22);
    }

    // Draw ducks sorted by Y for natural depth
    const orderedByY = [...ducks].sort((a, b) => a.y - b.y);
    for (const d of orderedByY) {
      drawDuckSprite(ctx, d, now);
    }

    // Confetti particles
    if (confetti.length > 0) {
      for (const p of confetti) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
      confetti = confetti.filter((p) => p.y < h + 40);
    }

    rafId = window.requestAnimationFrame(renderFrame);
  };

  startBtn.addEventListener('click', () => {
    if (state === 'countdown' || state === 'racing') return;
    buildDucks();
    if (ducks.length === 0) return;

    state = 'countdown';
    startBtn.disabled = true;
    winnerCard.hidden = true;
    raceDurationMs = (Number(durSelect.value) || 9) * 1000;

    // Pick fair random winner upfront so photo-finish is thrilling
    winnerDuck = ducks[Math.floor(Math.random() * ducks.length)];
    winnerDuck.isWinner = true;

    let count = 3;
    countdownEl.hidden = false;
    countdownEl.textContent = String(count);
    if (soundEnabled) playTone(440, 0.14);

    const timer = window.setInterval(() => {
      count -= 1;
      if (count > 0) {
        countdownEl.textContent = String(count);
        if (soundEnabled) playTone(440 + (3 - count) * 90, 0.14);
      } else {
        window.clearInterval(timer);
        countdownEl.textContent = 'XUẤT PHÁT!';
        if (soundEnabled) playTone(880, 0.25);
        window.setTimeout(() => {
          countdownEl.hidden = true;
          state = 'racing';
          raceStartTime = performance.now();
          leaderboard.hidden = false;
          hudStatus.textContent = '🌊 Các chú vịt đang bứt phá ngoạn mục trên sông!';
        }, 420);
      }
    }, 650);
  });

  resetBtn.addEventListener('click', () => {
    updateMetrics((m) => {
      m.calledStudents = [];
    });
    onRosterChanged();
    buildDucks();
  });

  durSelect.addEventListener('change', () => {
    if (state === 'idle' || state === 'finished') buildDucks();
  });

  const ro = new ResizeObserver(() => {
    if (state === 'idle' || state === 'finished') {
      buildDucks();
    } else {
      resize();
    }
  });
  ro.observe(stage);

  buildDucks();
  rafId = window.requestAnimationFrame(renderFrame);

  return {
    element: section,
    refreshRoster() {
      if (state === 'idle' || state === 'finished') buildDucks();
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    },
  };
}
