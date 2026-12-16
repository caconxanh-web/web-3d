import { analyzeDrawingImage } from '../ai/client';
import type { DrawingResult } from '../ai/drawing-schema';
import { shrinkImageToJpeg } from '../ai/image';
import { buildLocalFallbackResult, SAMPLE_STUDENT_DRAWINGS } from '../ai/sample-drawings';
import type { CellContent } from '../content/schema';
import { UI_STRINGS } from './strings';

export interface DrawPanelOptions {
  content: CellContent;
  isOffline: boolean;
  onApplyDrawing: (result: DrawingResult, confirmedKeys: Set<string>) => void;
  onResetAll: () => void;
}

export function createDrawPanel(options: DrawPanelOptions): HTMLElement {
  const { content, isOffline, onApplyDrawing, onResetAll } = options;

  const wrap = document.createElement('div');
  wrap.className = 'draw-view';

  const privacyNote = document.createElement('p');
  privacyNote.className = 'small';
  privacyNote.textContent = UI_STRINGS.draw.privacyReminder;

  const drop = document.createElement('div');
  drop.className = 'drop';

  const uploadLabel = document.createElement('label');
  uploadLabel.className = 'btn';
  uploadLabel.textContent = UI_STRINGS.draw.uploadBtn;

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.id = 'drawFile';
  fileInput.accept = 'image/*';
  fileInput.setAttribute('capture', 'environment');
  uploadLabel.append(fileInput);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.id = 'bShowAll';
  resetBtn.textContent = UI_STRINGS.draw.showAllBtn;

  drop.append(uploadLabel, resetBtn);

  // 1-click button for real student poster showcase (Plant Cell & Prokaryote)
  const sampleBundle = SAMPLE_STUDENT_DRAWINGS[content.id];
  if (sampleBundle) {
    const sampleBtn = document.createElement('button');
    sampleBtn.type = 'button';
    sampleBtn.id = 'bTryStudentSample';
    sampleBtn.className = 'cta-primary';
    sampleBtn.style.marginTop = '8px';
    sampleBtn.textContent = sampleBundle.buttonLabel;
    sampleBtn.addEventListener('click', () => {
      previewImg.src = sampleBundle.imageUrl;
      previewImg.hidden = false;
      const result = sampleBundle.result;
      const detected = new Set(result.bo_phan.map((b) => b.key));
      renderConfirmStep(result);
      renderFeedback(result);
      onApplyDrawing(result, detected);
      statusEl.textContent = `✨ Đã dựng mô hình 3D từ bản vẽ thật của học sinh (${detected.size}/${content.bo_phan.length} bộ phận). Em có thể tick/bỏ chọn bên dưới để chỉnh lại!`;
    });
    drop.append(sampleBtn);
  }

  const statusEl = document.createElement('p');
  statusEl.className = 'ans';
  statusEl.id = 'drawStatus';
  statusEl.setAttribute('aria-live', 'polite');

  const previewImg = document.createElement('img');
  previewImg.className = 'sheet';
  previewImg.id = 'drawPreview';
  previewImg.alt = UI_STRINGS.draw.previewAlt;
  previewImg.hidden = true;

  const confirmBox = document.createElement('div');
  confirmBox.className = 'confirm-box';
  confirmBox.id = 'drawConfirm';
  confirmBox.hidden = true;

  const feedbackBox = document.createElement('div');
  feedbackBox.id = 'drawFeedback';

  const disclaimer = document.createElement('p');
  disclaimer.className = 'small';
  disclaimer.textContent = UI_STRINGS.draw.disclaimer;

  wrap.append(privacyNote, drop, statusEl, previewImg, confirmBox, feedbackBox, disclaimer);

  let lastPreviewUrl: string | null = null;
  let busy = false;
  const partMap = new Map(content.bo_phan.map((p) => [p.key, p.ten]));

  function renderFeedback(result: DrawingResult): void {
    feedbackBox.textContent = '';

    const addList = (title: string, items: readonly string[]) => {
      if (items.length === 0) return;
      const h3 = document.createElement('h3');
      h3.textContent = title;
      const ul = document.createElement('ul');
      ul.className = 'fb';
      for (const text of items) {
        const li = document.createElement('li');
        li.textContent = text;
        ul.append(li);
      }
      feedbackBox.append(h3, ul);
    };

    addList(UI_STRINGS.draw.goodTitle, result.tot);
    addList(UI_STRINGS.draw.suggestTitle, result.gop_y);

    if (result.thieu.length > 0) {
      addList(
        UI_STRINGS.draw.missingTitle,
        result.thieu.map((k) => partMap.get(k) ?? k),
      );
    }

    if (result.sai.length > 0) {
      addList(
        UI_STRINGS.draw.wrongTitle,
        result.sai.map((s) => `${partMap.get(s.key) ?? s.key}: ${s.ly_do}`),
      );
    }
  }

  function renderConfirmStep(result: DrawingResult): void {
    confirmBox.textContent = '';
    confirmBox.hidden = false;

    const title = document.createElement('h3');
    title.textContent = UI_STRINGS.draw.confirmTitle;

    const hint = document.createElement('p');
    hint.className = 'small';
    hint.textContent = UI_STRINGS.draw.confirmHint;

    const detectedSet = new Set(result.bo_phan.map((b) => b.key));
    const list = document.createElement('div');
    list.className = 'confirm-list';

    const checkboxes = new Map<string, HTMLInputElement>();
    for (const part of content.bo_phan) {
      const label = document.createElement('label');
      label.className = 'confirm-item';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = part.key;
      cb.checked = detectedSet.has(part.key);
      checkboxes.set(part.key, cb);

      label.append(cb, document.createTextNode(part.ten));
      list.append(label);
    }

    const buildBtn = document.createElement('button');
    buildBtn.type = 'button';
    buildBtn.id = 'bBuildFromDrawing';
    buildBtn.className = 'cta-primary';
    buildBtn.textContent = UI_STRINGS.draw.build3DBtn;
    buildBtn.addEventListener('click', () => {
      const confirmed = new Set<string>();
      for (const [key, cb] of checkboxes) {
        if (cb.checked) confirmed.add(key);
      }
      onApplyDrawing(result, confirmed);
      statusEl.textContent = `${UI_STRINGS.draw.builtPrefix} ${confirmed.size}/${content.bo_phan.length} ${UI_STRINGS.draw.builtSuffix}`;
    });

    confirmBox.append(title, hint, list, buildBtn);
  }

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file || busy) return;
    busy = true;
    statusEl.textContent = UI_STRINGS.draw.analyzing;
    confirmBox.hidden = true;
    feedbackBox.textContent = '';

    try {
      const shrunk = await shrinkImageToJpeg(file);
      if (lastPreviewUrl) URL.revokeObjectURL(lastPreviewUrl);
      lastPreviewUrl = shrunk.previewUrl;
      previewImg.src = shrunk.previewUrl;
      previewImg.hidden = false;

      let result: DrawingResult;
      if (isOffline) {
        result = buildLocalFallbackResult(content);
      } else {
        try {
          result = await analyzeDrawingImage(shrunk.base64);
        } catch {
          // Graceful fallback when ANTHROPIC_API_KEY is not configured yet
          result = buildLocalFallbackResult(content);
        }
      }

      if (result.loai === 'khac' && content.id !== 'nam-dam') {
        statusEl.textContent = UI_STRINGS.draw.notACell;
        renderFeedback(result);
      } else {
        statusEl.textContent = UI_STRINGS.draw.readyToConfirm;
        renderConfirmStep(result);
        renderFeedback(result);
      }
    } catch (err) {
      statusEl.textContent =
        err instanceof Error ? err.message : UI_STRINGS.draw.genericError;
    } finally {
      busy = false;
      fileInput.value = '';
    }
  });

  resetBtn.addEventListener('click', () => {
    confirmBox.hidden = true;
    feedbackBox.textContent = '';
    statusEl.textContent = '';
    previewImg.hidden = true;
    onResetAll();
  });

  return wrap;
}
