import { shrinkImageToJpeg } from '../ai/image';
import {
  exportMetricsCsv,
  loadMetrics,
  updateMetrics,
  type StemProjectItem,
} from '../data/progress-store';
import { triggerBlobDownload } from '../three/export';
import { UI_STRINGS } from './strings';

function buildQrImageUrl(targetUrl: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data=${encodeURIComponent(
    targetUrl,
  )}`;
}

function openPrintableQrCard(item: StemProjectItem, qrUrl: string): void {
  const win = window.open('', '_blank', 'width=520,height=640');
  if (!win) return;

  const doc = win.document;
  doc.title = `Phiếu QR STEM — ${item.title}`;

  const style = doc.createElement('style');
  style.textContent = `
    body { font-family: system-ui, sans-serif; margin: 24px; color: #0f172a; text-align: center; }
    .card { border: 3px dashed #0f9f76; border-radius: 20px; padding: 24px; max-width: 420px; margin: 0 auto; }
    .school { font-size: 13px; font-weight: 700; color: #0f9f76; text-transform: uppercase; letter-spacing: 0.04em; }
    h1 { font-size: 20px; margin: 10px 0 6px; }
    .meta { font-size: 14px; color: #475569; margin: 0 0 14px; }
    img { border: 2px solid #cbd5e1; border-radius: 12px; padding: 8px; background: #fff; }
    .hint { font-size: 13px; color: #334155; margin-top: 12px; }
    button { margin-top: 16px; padding: 10px 18px; border-radius: 10px; border: 0; background: #0f9f76; color: #fff; font-weight: 700; cursor: pointer; }
    @media print { button { display: none; } }
  `;

  const card = doc.createElement('div');
  card.className = 'card';

  const school = doc.createElement('div');
  school.className = 'school';
  school.textContent = 'Trường THCS Nguyễn An Khương • Triển Lãm STEM KHTN';

  const h1 = doc.createElement('h1');
  h1.textContent = item.title;

  const meta = doc.createElement('p');
  meta.className = 'meta';
  meta.textContent = `Lớp ${item.className} • ${item.groupName}`;

  const img = doc.createElement('img');
  img.src = qrUrl;
  img.width = 180;
  img.height = 180;
  img.alt = 'Mã QR mở mô hình 3D';

  const hint = doc.createElement('p');
  hint.className = 'hint';
  hint.textContent = `Quét mã QR bằng điện thoại để mở mô hình 3D: ${UI_STRINGS.cellTypes[item.modelRoute]}`;

  const btn = doc.createElement('button');
  btn.textContent = '🖨️ In phiếu QR dán lên mô hình';
  btn.onclick = () => win.print();

  card.append(school, h1, meta, img, hint, btn);
  doc.head.append(style);
  doc.body.append(card);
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
    'Chụp ảnh sản phẩm STEM vật lí, tự động tạo & in phiếu mã QR dán trưng bày lớp học và xuất bảng số liệu định lượng phục vụ viết Sáng kiến kinh nghiệm.';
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
    { val: `${metrics.wheelSpins}`, lbl: 'Lượt Đua Vịt / UFO / Vòng quay' },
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

  // ===== Part 2: Submit STEM Model + Photo + QR Code =====
  const formHead = document.createElement('div');
  formHead.className = 'section-head';
  const formH2 = document.createElement('h2');
  formH2.textContent = '2. Đăng ký Sản phẩm STEM, Chụp Ảnh & Xuất Mã QR';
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

  let pendingPhotoDataUrl: string | undefined;
  const photoInput = document.createElement('input');
  photoInput.type = 'file';
  photoInput.id = 'stemPhoto';
  photoInput.accept = 'image/*';
  photoInput.setAttribute('capture', 'environment');
  photoInput.addEventListener('change', async () => {
    const f = photoInput.files?.[0];
    if (!f) return;
    try {
      const shrunk = await shrinkImageToJpeg(f, 480, 0.72);
      pendingPhotoDataUrl = `data:image/jpeg;base64,${shrunk.base64}`;
    } catch {
      pendingPhotoDataUrl = undefined;
    }
  });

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
    wrapField('📷 Ảnh chụp sản phẩm thật (tuỳ chọn):', photoInput),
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

      if (item.photoDataUrl) {
        const photo = document.createElement('img');
        photo.src = item.photoDataUrl;
        photo.alt = item.title;
        photo.className = 'stem-thumb';
        info.append(badge, h3, photo, p);
      } else {
        info.append(badge, h3, p);
      }

      const actions = document.createElement('div');
      actions.className = 'drop';

      const link = document.createElement('a');
      link.className = 'card-link';
      link.href = `#${item.modelRoute}`;
      link.textContent = `Mở 3D: ${UI_STRINGS.cellTypes[item.modelRoute]} →`;

      const targetUrl = `${origin}#${item.modelRoute}`;
      const qrUrl = buildQrImageUrl(targetUrl);

      const printBtn = document.createElement('button');
      printBtn.type = 'button';
      printBtn.textContent = '🖨️ In phiếu QR';
      printBtn.addEventListener('click', () => openPrintableQrCard(item, qrUrl));

      actions.append(link, printBtn);
      info.append(actions);

      const qrBox = document.createElement('div');
      qrBox.className = 'qr-box';
      const qrImg = document.createElement('img');
      qrImg.src = qrUrl;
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
      photoDataUrl: pendingPhotoDataUrl,
    };

    updateMetrics((m) => {
      m.stemProjects.unshift(item);
    });
    titleInput.value = '';
    groupInput.value = '';
    descArea.value = '';
    photoInput.value = '';
    pendingPhotoDataUrl = undefined;
    renderGallery();
  });

  renderGallery();

  wrap.append(head, dashHead, statGrid, csvBar, formHead, formCard, galHead, gallery);
  container.append(wrap);
}
