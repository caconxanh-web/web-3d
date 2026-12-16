import {
  exportMetricsCsv,
  loadMetrics,
  updateMetrics,
  type StemProjectItem,
} from '../data/progress-store';
import { triggerBlobDownload } from '../three/export';
import { UI_STRINGS } from './strings';

function buildQrImageUrl(targetUrl: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=8&data=${encodeURIComponent(
    targetUrl,
  )}`;
}

export function renderStemExhibition(container: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';

  const head = document.createElement('div');
  head.className = 'viewer-header';
  const titleBox = document.createElement('div');
  const h1 = document.createElement('h1');
  h1.textContent = 'Triển Lãm STEM, Mã QR & Dữ Liệu SKKN';
  const sub = document.createElement('p');
  sub.textContent =
    'Số hóa sản phẩm mô hình STEM vật lí của các nhóm, tự động tạo mã QR in dán trưng bày lớp học và xuất bảng số liệu thực nghiệm phục vụ viết Sáng kiến kinh nghiệm.';
  titleBox.append(h1, sub);
  head.append(titleBox);

  // ===== Part 1: Teacher SKKN Quantitative Dashboard =====
  const dashHead = document.createElement('div');
  dashHead.className = 'section-head';
  dashHead.style.marginTop = '8px';
  const dashH2 = document.createElement('h2');
  dashH2.textContent = '1. Bảng tổng hợp dữ liệu thực nghiệm (Minh chứng SKKN)';
  dashHead.append(dashH2);

  const metrics = loadMetrics();
  const aiAcc =
    metrics.aiDetectiveAttempts > 0
      ? Math.round((metrics.aiDetectiveCorrect / metrics.aiDetectiveAttempts) * 100)
      : 0;
  const quizAcc =
    metrics.liveQuizPlayed > 0
      ? Math.round((metrics.liveQuizCorrect / metrics.liveQuizPlayed) * 100)
      : 0;

  const statGrid = document.createElement('div');
  statGrid.className = 'feature-grid';
  const statItems = [
    { val: `${metrics.knowledgeViews}`, lbl: 'Lượt học Trạm Tri Thức' },
    { val: `${metrics.simRuns}`, lbl: 'Lượt chạy Thí nghiệm mô phỏng' },
    { val: `${metrics.wheelSpins}`, lbl: 'Lượt Vòng quay gọi tên' },
    { val: `${quizAcc}% (${metrics.liveQuizPlayed} câu)`, lbl: 'Trắc nghiệm Live tại lớp' },
    { val: `${aiAcc}% (${metrics.aiDetectiveAttempts} lượt)`, lbl: 'Tỷ lệ Thám tử bắt lỗi AI' },
    { val: `${metrics.stemProjects.length}`, lbl: 'Sản phẩm STEM gắn mã QR' },
  ];
  for (const s of statItems) {
    const card = document.createElement('div');
    card.className = 'stat-card';
    const v = document.createElement('span');
    v.className = 'stat-value';
    v.textContent = s.val;
    const l = document.createElement('span');
    l.className = 'stat-label';
    l.textContent = s.lbl;
    card.append(v, l);
    statGrid.append(card);
  }

  const csvBar = document.createElement('div');
  csvBar.className = 'drop';
  const csvBtn = document.createElement('button');
  csvBtn.type = 'button';
  csvBtn.id = 'bExportCsv';
  csvBtn.textContent = '📥 Xuất báo cáo số liệu SKKN (.csv cho Excel / Google Sheets)';
  csvBtn.addEventListener('click', () => {
    const csv = exportMetricsCsv(loadMetrics());
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    triggerBlobDownload(blob, 'bao-cao-skkn-khtn.csv');
  });
  csvBar.append(csvBtn);

  // ===== Part 2: Submit STEM Model & Generate QR Code =====
  const formHead = document.createElement('div');
  formHead.className = 'section-head';
  const formH2 = document.createElement('h2');
  formH2.textContent = '2. Đăng ký Sản phẩm STEM & Xuất Mã QR Dán Mô Hình';
  formHead.append(formH2);

  const formCard = document.createElement('form');
  formCard.className = 'panel stem-form';

  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.id = 'stemTitle';
  titleInput.required = true;
  titleInput.placeholder = 'VD: Mô hình Nấm đảm bằng giấy tái chế (tỷ lệ 100×)';

  const groupInput = document.createElement('input');
  groupInput.type = 'text';
  groupInput.id = 'stemGroup';
  groupInput.required = true;
  groupInput.placeholder = 'VD: Nhóm 3 — Bào Tử Xanh';

  const classInput = document.createElement('input');
  classInput.type = 'text';
  classInput.id = 'stemClass';
  classInput.required = true;
  classInput.value = '6A1';

  const modelSelect = document.createElement('select');
  modelSelect.id = 'stemModel';
  for (const id of ['nam-dam', 'thuc-vat', 'dong-vat', 'vi-khuan'] as const) {
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = UI_STRINGS.cellTypes[id];
    modelSelect.append(opt);
  }

  const descArea = document.createElement('textarea');
  descArea.id = 'stemDesc';
  descArea.rows = 3;
  descArea.placeholder = 'Mô tả vật liệu tái chế, tỷ lệ phóng đại hoặc nhật ký sinh trưởng nấm…';

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.id = 'bAddStem';
  submitBtn.className = 'cta-primary';
  submitBtn.textContent = '🏷️ Tạo thẻ Triển lãm & Mã QR';

  const wrapField = (label: string, el: HTMLElement) => {
    const lbl = document.createElement('label');
    lbl.className = 'field-box';
    lbl.textContent = label;
    lbl.append(el);
    return lbl;
  };

  formCard.append(
    wrapField('Tên sản phẩm STEM:', titleInput),
    wrapField('Tên nhóm thực hiện:', groupInput),
    wrapField('Lớp:', classInput),
    wrapField('Liên kết mô hình 3D khi quét mã QR:', modelSelect),
    wrapField('Thuyết minh & số liệu thực nghiệm:', descArea),
    submitBtn,
  );

  // ===== Part 3: QR Exhibition Gallery =====
  const galHead = document.createElement('div');
  galHead.className = 'section-head';
  const galH2 = document.createElement('h2');
  galH2.textContent = '3. Phòng Trưng Bày Sản Phẩm STEM Gắn Mã QR';
  galHead.append(galH2);

  const gallery = document.createElement('div');
  gallery.className = 'stem-gallery';
  gallery.id = 'stemGallery';

  const renderGallery = () => {
    gallery.textContent = '';
    const items = loadMetrics().stemProjects;
    const origin = window.location.origin + window.location.pathname;

    for (const item of items) {
      const card = document.createElement('article');
      card.className = 'panel stem-card';

      const info = document.createElement('div');
      const badge = document.createElement('span');
      badge.className = 'cell-card-badge';
      badge.textContent = `Lớp ${item.className} • ${item.groupName}`;

      const h3 = document.createElement('h3');
      h3.style.marginTop = '8px';
      h3.textContent = item.title;

      const p = document.createElement('p');
      p.textContent = item.description;

      const link = document.createElement('a');
      link.className = 'card-link';
      link.href = `#${item.modelRoute}`;
      link.textContent = `Mở 3D: ${UI_STRINGS.cellTypes[item.modelRoute]} →`;

      info.append(badge, h3, p, link);

      const qrBox = document.createElement('div');
      qrBox.className = 'qr-box';
      const targetUrl = `${origin}#${item.modelRoute}`;
      const qrImg = document.createElement('img');
      qrImg.src = buildQrImageUrl(targetUrl);
      qrImg.alt = `Mã QR mở mô hình 3D cho ${item.title}`;
      qrImg.width = 128;
      qrImg.height = 128;
      qrImg.loading = 'lazy';

      const qrCap = document.createElement('span');
      qrCap.className = 'small';
      qrCap.textContent = 'Quét QR mở 3D';

      qrBox.append(qrImg, qrCap);
      card.append(info, qrBox);
      gallery.append(card);
    }
  };

  formCard.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const groupName = groupInput.value.trim();
    if (!title || !groupName) return;

    const item: StemProjectItem = {
      id: `stem-${Date.now()}`,
      title,
      groupName,
      className: classInput.value.trim() || '6A1',
      modelRoute: modelSelect.value as StemProjectItem['modelRoute'],
      description: descArea.value.trim() || 'Sản phẩm thực hành STEM lớp học KHTN.',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    updateMetrics((m) => {
      m.stemProjects.unshift(item);
    });
    titleInput.value = '';
    groupInput.value = '';
    descArea.value = '';
    renderGallery();
  });

  renderGallery();

  wrap.append(head, dashHead, statGrid, csvBar, formHead, formCard, galHead, gallery);
  container.append(wrap);
}
