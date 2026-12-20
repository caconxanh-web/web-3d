import { getCellContent, type CellId } from '../content';
import { updateMetrics } from '../data/progress-store';
import { createExtraSimulationsGrid } from './simulations-extra';
import { UI_STRINGS } from './strings';

function computeMoldDamagePercent(tempC: number, humidityPct: number, days: number): number {
  // Optimal mold growth around 25-32°C and high humidity (>70%)
  const tempFactor =
    tempC <= 8 ? 0.08 : tempC <= 28 ? 0.12 + ((tempC - 8) / 20) * 0.88 : 1.0 - (tempC - 28) * 0.03;
  const humidFactor = Math.max(0.05, Math.pow(humidityPct / 100, 1.8));
  const growth = 100 * (1 - Math.exp(-0.42 * tempFactor * humidFactor * days));
  return Math.max(0, Math.min(99, Math.round(growth)));
}

function computeFermentationRate(sugarG: number, yeastG: number, tempC: number): {
  co2Ml: number;
  status: string;
} {
  if (tempC >= 65) {
    return {
      co2Ml: 0,
      status: 'Nước quá nóng (> 65°C) đã làm CHẾT tế bào nấm men — không sinh khí CO₂!',
    };
  }
  if (yeastG === 0 || sugarG === 0) {
    return {
      co2Ml: 0,
      status: 'Thiếu đường hoặc men nở — nấm men không đủ nguyên liệu để lên men.',
    };
  }
  const tempEff =
    tempC < 15
      ? 0.2
      : tempC <= 38
        ? 0.2 + ((tempC - 15) / 23) * 0.8
        : Math.max(0.1, 1 - (tempC - 38) / 27);
  const co2 = Math.round(Math.min(180, sugarG * 2.4 + yeastG * 8.5) * tempEff);
  const status =
    tempC >= 28 && tempC <= 40
      ? 'Nhiệt độ ấm tối ưu (30–38°C): nấm men hô hấp kị khí mạnh, sủi bọt khí CO₂ làm căng bóng bay!'
      : tempC < 20
        ? 'Nước lạnh làm nấm men hoạt động rất chậm, bọt khí CO₂ ít.'
        : 'Nhiệt độ bắt đầu quá cao, nấm men yếu dần.';
  return { co2Ml: co2, status };
}

function createSliderRow(
  id: string,
  label: string,
  min: number,
  max: number,
  value: number,
  unit: string,
  onChange: (val: number) => void,
): { row: HTMLElement; input: HTMLInputElement; valSpan: HTMLSpanElement } {
  const row = document.createElement('label');
  row.className = 'slider-row';

  const head = document.createElement('div');
  head.className = 'slider-head';
  const lbl = document.createElement('span');
  lbl.textContent = label;
  const valSpan = document.createElement('strong');
  valSpan.textContent = `${value}${unit}`;
  head.append(lbl, valSpan);

  const input = document.createElement('input');
  input.type = 'range';
  input.id = id;
  input.min = String(min);
  input.max = String(max);
  input.value = String(value);
  input.addEventListener('input', () => {
    const v = Number(input.value);
    valSpan.textContent = `${v}${unit}`;
    onChange(v);
  });

  row.append(head, input);
  return { row, input, valSpan };
}

export function renderLabHub(container: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';

  const head = document.createElement('div');
  head.className = 'viewer-header';
  const titleBox = document.createElement('div');
  const h1 = document.createElement('h1');
  h1.textContent = 'Phòng Lab 3D & Thí Nghiệm Mô Phỏng';
  const sub = document.createElement('p');
  sub.textContent =
    'Chuyển bản vẽ giấy thành mô hình 3D xoay 360°, chạy thí nghiệm mô phỏng định lượng bài Đa dạng Nấm và tính tỷ lệ mô hình STEM.';
  titleBox.append(h1, sub);
  head.append(titleBox);

  // ===== Section 1: 4 Interactive 3D Models (3 Cells + Mushroom) =====
  const mHead = document.createElement('div');
  mHead.className = 'section-head';
  mHead.style.marginTop = '12px';
  const mH2 = document.createElement('h2');
  mH2.textContent = '1. Kho Mô hình 3D & Vẽ giấy → 3D (KHTN 6)';
  const mP = document.createElement('p');
  mP.textContent =
    'Mỗi mô hình đều hỗ trợ cắt lát 3D, bấm chọn từng bộ phận, chụp bản vẽ tay, đố vui, hỏi AI và tải file .glb / HTML offline.';
  mHead.append(mH2, mP);

  const modelGrid = document.createElement('div');
  modelGrid.className = 'cell-grid four-col';

  const modelIds: readonly CellId[] = ['thuc-vat', 'dong-vat', 'vi-khuan', 'nam-dam'];
  const modelIcons: Record<CellId, string> = {
    'thuc-vat': '🌿',
    'dong-vat': '🧬',
    'vi-khuan': '🦠',
    'nam-dam': '🍄',
  };

  for (const id of modelIds) {
    const content = getCellContent(id);
    const card = document.createElement('article');
    card.className = 'cell-card';

    const badge = document.createElement('span');
    badge.className = 'cell-card-badge';
    badge.textContent = UI_STRINGS.cellBadges[id];

    const h3 = document.createElement('h3');
    h3.textContent = `${modelIcons[id]} ${UI_STRINGS.cellTypes[id]}`;

    const p = document.createElement('p');
    p.textContent = content.gioi_thieu;

    const foot = document.createElement('div');
    foot.className = 'cell-card-footer';
    const count = document.createElement('span');
    count.className = 'part-count';
    count.textContent = `${content.bo_phan.length} bộ phận 3D`;

    const link = document.createElement('a');
    link.className = 'card-link';
    link.href = `#${id}`;
    link.textContent = 'Mở 3D →';

    foot.append(count, link);
    card.append(badge, h3, p, foot);
    modelGrid.append(card);
  }

  const compareLink = document.createElement('div');
  compareLink.style.marginTop = '12px';
  const cmpBtn = document.createElement('a');
  cmpBtn.className = 'cta-secondary';
  cmpBtn.href = '#so-sanh';
  cmpBtn.textContent = '📊 Xem bảng So sánh 3 loại tế bào →';
  compareLink.append(cmpBtn);

  // ===== Section 2: Two Interactive Simulations for Bài Đa dạng Nấm =====
  const simHead = document.createElement('div');
  simHead.className = 'section-head';
  const simH2 = document.createElement('h2');
  simH2.textContent = '2. Thí nghiệm Mô phỏng Định lượng (Lớp 6, 8 & 9)';
  const simP = document.createElement('p');
  simP.textContent =
    'Kéo thanh trượt thay đổi các biến số để quan sát hiện tượng theo thời gian thực và rút ra kết luận khoa học.';
  simHead.append(simH2, simP);

  const simGrid = document.createElement('div');
  simGrid.className = 'sim-grid';

  // --- Sim 1: Nuôi cấy nấm mốc trên thực phẩm ---
  const moldCard = document.createElement('section');
  moldCard.className = 'panel sim-card';
  const moldH3 = document.createElement('h3');
  moldH3.textContent = '🍞 Thí nghiệm 1: Nuôi cấy nấm mốc trên lát bánh mì';

  let mTemp = 28;
  let mHumid = 80;
  let mDays = 4;

  const breadVisual = document.createElement('div');
  breadVisual.className = 'bread-visual';
  breadVisual.id = 'moldVisual';

  const moldReadout = document.createElement('p');
  moldReadout.className = 'sim-readout';
  moldReadout.id = 'moldReadout';

  const moldChart = document.createElement('div');
  moldChart.className = 'mold-chart';

  const updateMoldSim = (track = false) => {
    if (track) {
      updateMetrics((m) => {
        m.simRuns += 1;
      });
    }
    const pct = computeMoldDamagePercent(mTemp, mHumid, mDays);
    moldReadout.textContent = `Diện tích lát bánh mì bị nấm mốc hỏng sau ${mDays} ngày: ${pct}% — ${
      pct < 15
        ? 'Bảo quản tốt (nhiệt độ thấp / khô ráo ức chế nấm mốc).'
        : pct < 50
          ? 'Nấm mốc bắt đầu lan rộng — TUYỆT ĐỐI không cắt bỏ góc mốc để ăn tiếp!'
          : 'Bánh mì bị hư hỏng nặng do ẩm ấm thuận lợi cho hệ sợi nấm phát triển.'
    }`;

    // Render simple visual spots
    breadVisual.textContent = '';
    const spotCount = Math.round((pct / 100) * 26);
    for (let i = 0; i < spotCount; i++) {
      const dot = document.createElement('span');
      dot.className = 'mold-spot';
      const x = 12 + ((i * 37) % 76);
      const y = 14 + ((i * 53) % 72);
      const size = 12 + ((i * 19) % 24);
      dot.style.left = `${x}%`;
      dot.style.top = `${y}%`;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      breadVisual.append(dot);
    }

    // Mini bar chart for Days 1..7
    moldChart.textContent = '';
    for (let d = 1; d <= 7; d++) {
      const dp = computeMoldDamagePercent(mTemp, mHumid, d);
      const col = document.createElement('div');
      col.className = d === mDays ? 'chart-col active' : 'chart-col';
      const bar = document.createElement('div');
      bar.className = 'chart-bar';
      bar.style.height = `${Math.max(4, dp)}%`;
      const lbl = document.createElement('span');
      lbl.textContent = `N${d}`;
      col.append(bar, lbl);
      moldChart.append(col);
    }
  };

  const sTemp = createSliderRow('moldTemp', 'Nhiệt độ (5°C tủ lạnh → 32°C phòng)', 5, 32, mTemp, '°C', (v) => {
    mTemp = v;
    updateMoldSim(true);
  });
  const sHum = createSliderRow('moldHumid', 'Độ ẩm không khí', 10, 95, mHumid, '%', (v) => {
    mHumid = v;
    updateMoldSim(true);
  });
  const sDay = createSliderRow('moldDays', 'Thời gian bảo quản', 1, 7, mDays, ' ngày', (v) => {
    mDays = v;
    updateMoldSim(true);
  });

  moldCard.append(moldH3, sTemp.row, sHum.row, sDay.row, breadVisual, moldChart, moldReadout);
  updateMoldSim(false);

  // --- Sim 2: Bếp lên men với nấm men (Saccharomyces) ---
  const yeastCard = document.createElement('section');
  yeastCard.className = 'panel sim-card';
  const yeastH3 = document.createElement('h3');
  yeastH3.textContent = '🎈 Thí nghiệm 2: Bếp lên men với nấm men (Saccharomyces)';

  let ySugar = 15;
  let yYeast = 8;
  let yTemp = 35;

  const balloonWrap = document.createElement('div');
  balloonWrap.className = 'balloon-stage';

  const balloon = document.createElement('div');
  balloon.className = 'balloon-orb';
  balloon.id = 'yeastBalloon';

  const flask = document.createElement('div');
  flask.className = 'flask-base';
  flask.textContent = 'Bình lên men';
  balloonWrap.append(balloon, flask);

  const yeastReadout = document.createElement('p');
  yeastReadout.className = 'sim-readout';
  yeastReadout.id = 'yeastReadout';

  const updateYeastSim = (track = false) => {
    if (track) {
      updateMetrics((m) => {
        m.simRuns += 1;
      });
    }
    const { co2Ml, status } = computeFermentationRate(ySugar, yYeast, yTemp);
    const scale = 0.45 + (co2Ml / 180) * 0.9;
    balloon.style.transform = `scale(${scale.toFixed(2)})`;
    balloon.textContent = `${co2Ml} ml CO₂`;
    yeastReadout.textContent = status;
  };

  const sySugar = createSliderRow('yeastSugar', 'Lượng đường', 0, 30, ySugar, ' g', (v) => {
    ySugar = v;
    updateYeastSim(true);
  });
  const syYeast = createSliderRow('yeastAmount', 'Lượng men nở', 0, 15, yYeast, ' g', (v) => {
    yYeast = v;
    updateYeastSim(true);
  });
  const syTemp = createSliderRow('yeastTemp', 'Nhiệt độ nước pha (10°C lạnh / 35°C ấm / 90°C sôi)', 10, 90, yTemp, '°C', (v) => {
    yTemp = v;
    updateYeastSim(true);
  });

  yeastCard.append(yeastH3, sySugar.row, syYeast.row, syTemp.row, balloonWrap, yeastReadout);
  updateYeastSim(false);

  simGrid.append(moldCard, yeastCard);

  // ===== Section 3: STEM Magnification Calculator =====
  const calcHead = document.createElement('div');
  calcHead.className = 'section-head';
  const calcH2 = document.createElement('h2');
  calcH2.textContent = '3. Công cụ Toán học STEM — Máy tính tỷ lệ phóng đại';
  const calcP = document.createElement('p');
  calcP.textContent =
    'Quy đổi kích thước mẫu thật (micromet / milimet) sang kích thước mô hình vật lí (centimet) trước khi chế tạo mô hình STEM.';
  calcHead.append(calcH2, calcP);

  const calcCard = document.createElement('section');
  calcCard.className = 'panel calc-grid';

  const realInput = document.createElement('input');
  realInput.type = 'number';
  realInput.id = 'calcReal';
  realInput.min = '0.1';
  realInput.step = '0.1';
  realInput.value = '10';

  const unitSelect = document.createElement('select');
  unitSelect.id = 'calcUnit';
  for (const [val, lbl] of [
    ['um', 'micromet (µm) — VD: tế bào, bào tử nấm'],
    ['mm', 'milimet (mm) — VD: phiến nấm, hạt nhỏ'],
  ]) {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = lbl;
    unitSelect.append(opt);
  }

  const modelInput = document.createElement('input');
  modelInput.type = 'number';
  modelInput.id = 'calcModel';
  modelInput.min = '0.5';
  modelInput.step = '0.5';
  modelInput.value = '5';

  const calcResult = document.createElement('p');
  calcResult.className = 'sim-readout';
  calcResult.id = 'calcResult';

  const updateCalc = () => {
    const realVal = Math.max(0.001, Number(realInput.value) || 0);
    const modelCm = Math.max(0.1, Number(modelInput.value) || 0);
    const realCm = unitSelect.value === 'um' ? realVal / 10_000 : realVal / 10;
    const ratio = Math.round(modelCm / realCm);
    calcResult.textContent = `Tỷ lệ phóng đại mô hình STEM: ${ratio.toLocaleString('vi-VN')} lần (${realVal} ${
      unitSelect.value === 'um' ? 'µm' : 'mm'
    } → ${modelCm} cm).`;
  };

  realInput.addEventListener('input', updateCalc);
  unitSelect.addEventListener('change', updateCalc);
  modelInput.addEventListener('input', updateCalc);
  updateCalc();

  const f1 = document.createElement('label');
  f1.className = 'field-box';
  f1.textContent = 'Kích thước mẫu thật:';
  f1.append(realInput);

  const f2 = document.createElement('label');
  f2.className = 'field-box';
  f2.textContent = 'Đơn vị mẫu thật:';
  f2.append(unitSelect);

  const f3 = document.createElement('label');
  f3.className = 'field-box';
  f3.textContent = 'Kích thước mô hình vật lí dự kiến (cm):';
  f3.append(modelInput);

  calcCard.append(f1, f2, f3, calcResult);

  const extraSims = createExtraSimulationsGrid();

  // Featured Banner: Cảm ứng ở thực vật — Phòng thí nghiệm 3D 360° (8 Experiments)
  const featured = document.createElement('section');
  featured.className = 'panel tropism-featured-banner';
  const fLeft = document.createElement('div');
  const fBadge = document.createElement('span');
  fBadge.className = 'cell-card-badge';
  fBadge.textContent = '✨ MỚI • PHÒNG THÍ NGHIỆM 3D 360°';
  const fTitle = document.createElement('h2');
  fTitle.style.marginTop = '8px';
  fTitle.textContent = '🌱 Cảm ứng ở thực vật (8 Thí nghiệm 3D + Kiến thức + 15 câu Trắc nghiệm)';
  const fDesc = document.createElement('p');
  fDesc.className = 'small';
  fDesc.textContent =
    'Gồm đủ 5 thí nghiệm Hướng động (Hướng sáng Auxin, Hướng hóa, Hướng nước, Hướng trọng lực Clinostat, Hướng tiếp xúc) và 3 thí nghiệm Ứng động (Trinh nữ cụp lá, Bắt ruồi săn mồi, Hoa Bồ công anh nở/khép).';
  fLeft.append(fBadge, fTitle, fDesc);

  const fBtn = document.createElement('a');
  fBtn.className = 'cta-primary';
  fBtn.href = '#cam-ung-thuc-vat';
  fBtn.textContent = 'Mở Phòng Lab 3D 360° →';
  featured.append(fLeft, fBtn);

  wrap.append(head, featured, mHead, modelGrid, compareLink, simHead, simGrid, extraSims, calcHead, calcCard);
  container.append(wrap);
}
