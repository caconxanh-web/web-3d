import { updateMetrics } from '../data/progress-store';

interface PhPreset {
  name: string;
  ph: number;
  note: string;
}

const PH_PRESETS: readonly PhPreset[] = [
  { name: '🍋 Nước chanh', ph: 2.2, note: 'Acid mạnh tự nhiên (acid citric) — vị chua, làm quỳ tím hoá đỏ.' },
  { name: '🧴 Giấm ăn', ph: 3.0, note: 'Dung dịch acetic acid ~5% — vị chua, dùng trong chế biến thực phẩm.' },
  { name: '💧 Nước tinh khiết', ph: 7.0, note: 'Môi trường trung tính — không làm đổi màu giấy quỳ tím.' },
  { name: '🧁 Baking soda', ph: 8.4, note: 'Base yếu (NaHCO₃) — dùng làm bánh và trung hoà acid dạ dày.' },
  { name: '🧼 Nước xà phòng', ph: 10.5, note: 'Môi trường kiềm (base) — nhờn tay, làm quỳ tím hoá xanh.' },
  { name: '⚠️ Dung dịch NaOH', ph: 13.0, note: 'Base mạnh — ăn mòn da, cần đeo găng tay & kính bảo hộ khi làm thí nghiệm!' },
];

function phToColor(ph: number): { hex: string; env: string; cabbage: string } {
  if (ph < 3) return { hex: '#ef4444', env: 'Acid mạnh', cabbage: 'Đỏ tươi' };
  if (ph < 5) return { hex: '#f97316', env: 'Acid vừa', cabbage: 'Hồng đỏ' };
  if (ph < 6.5) return { hex: '#eab308', env: 'Acid yếu', cabbage: 'Tím hồng' };
  if (ph <= 7.5) return { hex: '#8b5cf6', env: 'Trung tính (pH ≈ 7)', cabbage: 'Tím nguyên bản' };
  if (ph < 9.5) return { hex: '#3b82f6', env: 'Base yếu', cabbage: 'Xanh lam' };
  if (ph < 11.5) return { hex: '#10b981', env: 'Base vừa', cabbage: 'Xanh lục ngọc' };
  return { hex: '#84cc16', env: 'Base mạnh (Kiềm mạnh)', cabbage: 'Vàng xanh' };
}

export function createExtraSimulationsGrid(): HTMLElement {
  const grid = document.createElement('div');
  grid.className = 'sim-grid';
  grid.style.marginTop = '18px';

  // =========================================================================
  // SIM 3: PHÒNG LAB THANG pH & CHỈ THỊ BẮP CẢI TÍM (KHTN 8)
  // =========================================================================
  const phCard = document.createElement('section');
  phCard.className = 'panel sim-card';
  phCard.id = 'simPhCard';

  const phBadge = document.createElement('span');
  phBadge.className = 'cell-card-badge';
  phBadge.textContent = 'KHTN Lớp 8 • Chất và sự biến đổi';

  const phH3 = document.createElement('h3');
  phH3.textContent = '🧪 Thí nghiệm 3: Đo thang pH & Chỉ thị màu Bắp cải tím';

  const presetRow = document.createElement('div');
  presetRow.className = 'filter-group';

  let currentPh = 7.0;

  const phSliderWrap = document.createElement('label');
  phSliderWrap.className = 'slider-row';
  const phHead = document.createElement('div');
  phHead.className = 'slider-head';
  const phLbl = document.createElement('span');
  phLbl.textContent = 'Giá trị pH dung dịch (0 → 14)';
  const phValEl = document.createElement('strong');
  phValEl.id = 'phValueText';
  phHead.append(phLbl, phValEl);

  const phInput = document.createElement('input');
  phInput.type = 'range';
  phInput.id = 'phSlider';
  phInput.min = '0';
  phInput.max = '14';
  phInput.step = '0.1';
  phInput.value = '7.0';
  phSliderWrap.append(phHead, phInput);

  // Visual pH Beaker + Spectrum bar
  const beakerStage = document.createElement('div');
  beakerStage.className = 'ph-stage';

  const beaker = document.createElement('div');
  beaker.className = 'ph-beaker';
  const liquid = document.createElement('div');
  liquid.className = 'ph-liquid';
  liquid.id = 'phLiquid';
  beaker.append(liquid);

  const phScale = document.createElement('div');
  phScale.className = 'ph-scale-bar';
  const phMarker = document.createElement('div');
  phMarker.className = 'ph-scale-marker';
  phScale.append(phMarker);

  beakerStage.append(beaker, phScale);

  const phReadout = document.createElement('p');
  phReadout.className = 'sim-readout';
  phReadout.id = 'phReadout';

  const updatePh = (val: number, customNote?: string, track = false) => {
    currentPh = val;
    phInput.value = val.toFixed(1);
    phValEl.textContent = `pH = ${val.toFixed(1)}`;
    const info = phToColor(val);
    liquid.style.background = `linear-gradient(180deg, color-mix(in srgb, ${info.hex} 75%, #fff), ${info.hex})`;
    liquid.textContent = `pH ${val.toFixed(1)}`;
    phMarker.style.left = `${(val / 14) * 100}%`;
    phReadout.textContent = customNote
      ? `${info.env} • Màu bắp cải tím: ${info.cabbage}. ${customNote}`
      : `${info.env} • Màu chỉ thị bắp cải tím: ${info.cabbage}.`;
    if (track) {
      updateMetrics((m) => {
        m.simRuns += 1;
      });
    }
  };

  for (const preset of PH_PRESETS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = preset.name;
    b.addEventListener('click', () => updatePh(preset.ph, preset.note, true));
    presetRow.append(b);
  }

  phInput.addEventListener('input', () => updatePh(Number(phInput.value), undefined, true));
  updatePh(currentPh);

  phCard.append(phBadge, phH3, presetRow, phSliderWrap, beakerStage, phReadout);

  // =========================================================================
  // SIM 4: MẠCH ĐIỆN ĐỊNH LUẬT OHM I = U / R (KHTN 8–9)
  // =========================================================================
  const ohmCard = document.createElement('section');
  ohmCard.className = 'panel sim-card';
  ohmCard.id = 'simOhmCard';

  const ohmBadge = document.createElement('span');
  ohmBadge.className = 'cell-card-badge';
  ohmBadge.textContent = 'KHTN Lớp 8–9 • Năng lượng & Điện học';

  const ohmH3 = document.createElement('h3');
  ohmH3.textContent = '⚡ Thí nghiệm 4: Mạch điện Định luật Ohm (I = U / R)';

  let uVal = 6.0;
  let rVal = 10;

  const makeRange = (
    id: string,
    label: string,
    min: number,
    max: number,
    step: number,
    init: number,
    unit: string,
    onInput: (v: number) => void,
  ) => {
    const row = document.createElement('label');
    row.className = 'slider-row';
    const h = document.createElement('div');
    h.className = 'slider-head';
    const s = document.createElement('span');
    s.textContent = label;
    const vEl = document.createElement('strong');
    vEl.textContent = `${init} ${unit}`;
    h.append(s, vEl);
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.id = id;
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(init);
    inp.addEventListener('input', () => {
      const v = Number(inp.value);
      vEl.textContent = `${v} ${unit}`;
      onInput(v);
    });
    row.append(h, inp);
    return row;
  };

  const circuitStage = document.createElement('div');
  circuitStage.className = 'ohm-stage';

  const bulbEl = document.createElement('div');
  bulbEl.className = 'ohm-bulb';
  bulbEl.id = 'ohmBulb';
  bulbEl.textContent = '💡';

  const metersRow = document.createElement('div');
  metersRow.className = 'ohm-meters';

  const voltMeter = document.createElement('div');
  voltMeter.className = 'meter-box';
  const ampMeter = document.createElement('div');
  ampMeter.className = 'meter-box';
  const powMeter = document.createElement('div');
  powMeter.className = 'meter-box';

  metersRow.append(voltMeter, ampMeter, powMeter);
  circuitStage.append(bulbEl, metersRow);

  const ohmReadout = document.createElement('p');
  ohmReadout.className = 'sim-readout';
  ohmReadout.id = 'ohmReadout';

  const updateOhm = (track = false) => {
    const iVal = uVal / rVal;
    const pVal = uVal * iVal;
    const glow = Math.min(1, pVal / 18);

    bulbEl.style.boxShadow = `0 0 ${Math.round(12 + glow * 44)}px rgba(250, 204, 21, ${(0.25 + glow * 0.75).toFixed(2)})`;
    bulbEl.style.background = `radial-gradient(circle, rgba(254, 240, 138, ${(0.35 + glow * 0.65).toFixed(2)}), rgba(245, 158, 11, ${(0.18 + glow * 0.5).toFixed(2)}))`;

    voltMeter.textContent = `Vôn kế: ${uVal.toFixed(1)} V`;
    ampMeter.textContent = `Ampe kế: ${iVal.toFixed(2)} A`;
    powMeter.textContent = `Công suất: ${pVal.toFixed(2)} W`;

    ohmReadout.textContent = `Theo Định luật Ohm: I = U / R = ${uVal.toFixed(1)} / ${rVal} = ${iVal.toFixed(2)} A. ${
      iVal > 1.5
        ? 'Cường độ dòng điện lớn — đèn sáng rực!'
        : iVal < 0.35
          ? 'Điện trở lớn hoặc hiệu điện thế nhỏ — đèn sáng yếu.'
          : 'Mạch điện hoạt động ổn định, đèn sáng bình thường.'
    }`;

    if (track) {
      updateMetrics((m) => {
        m.simRuns += 1;
      });
    }
  };

  const sU = makeRange('ohmU', 'Hiệu điện thế nguồn U', 1.5, 12, 0.5, uVal, 'V', (v) => {
    uVal = v;
    updateOhm(true);
  });
  const sR = makeRange('ohmR', 'Điện trở R', 2, 24, 1, rVal, 'Ω', (v) => {
    rVal = v;
    updateOhm(true);
  });

  updateOhm(false);
  ohmCard.append(ohmBadge, ohmH3, sU, sR, circuitStage, ohmReadout);

  grid.append(phCard, ohmCard);
  return grid;
}
