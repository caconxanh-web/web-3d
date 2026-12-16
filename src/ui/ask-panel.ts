import { askAIStream } from '../ai/client';
import type { CellId } from '../content';
import type { CellContent } from '../content/schema';
import { UI_STRINGS } from './strings';

const SUGGESTIONS: Record<CellId, readonly string[]> = {
  'vi-khuan': [
    'Vì sao vi khuẩn không có màng nhân?',
    'Roi giúp vi khuẩn bơi như thế nào?',
    'Vì sao có vi khuẩn kháng thuốc kháng sinh?',
    'Vi khuẩn có lợi cho con người ở đâu?',
  ],
  'dong-vat': [
    'Vì sao tế bào động vật không có thành tế bào?',
    'Ti thể tạo ra năng lượng bằng cách nào?',
    'Nhân tế bào điều khiển hoạt động sống ra sao?',
  ],
  'thuc-vat': [
    'Lục lạp giúp cây quang hợp như thế nào?',
    'Vì sao không bào ở tế bào thực vật rất lớn?',
    'Thành tế bào cellulose có tác dụng gì?',
  ],
  'nam-dam': [
    'Vì sao nấm không thuộc giới Thực vật?',
    'Phiến nấm có vai trò gì đối với nấm đảm?',
    'Vì sao không nên ăn bánh mì đã bị mốc một góc nhỏ?',
  ],
};

export interface AskPanelController {
  element: HTMLElement;
  setSelectedKey: (key: string | null) => void;
}

export function createAskPanel(content: CellContent, isOffline: boolean): AskPanelController {
  const wrap = document.createElement('div');
  wrap.className = 'ask-view';

  const ctxNote = document.createElement('p');
  ctxNote.className = 'small';
  ctxNote.id = 'askCtx';
  ctxNote.textContent = UI_STRINGS.ask.contextDefault;

  const textarea = document.createElement('textarea');
  textarea.id = 'askInput';
  textarea.maxLength = 500;
  textarea.placeholder = UI_STRINGS.ask.placeholder;
  textarea.disabled = isOffline;

  const suggBox = document.createElement('div');
  suggBox.className = 'chips';
  suggBox.id = 'askSugg';

  const drop = document.createElement('div');
  drop.className = 'drop';

  const askBtn = document.createElement('button');
  askBtn.type = 'button';
  askBtn.id = 'bAsk';
  askBtn.textContent = UI_STRINGS.ask.submitBtn;
  askBtn.disabled = isOffline;
  drop.append(askBtn);

  const ansEl = document.createElement('p');
  ansEl.className = 'ans';
  ansEl.id = 'askAns';
  ansEl.setAttribute('aria-live', 'polite');
  if (isOffline) {
    ansEl.textContent = UI_STRINGS.ask.offlineNotice;
  }

  const disclaimer = document.createElement('p');
  disclaimer.className = 'small';
  disclaimer.textContent = UI_STRINGS.ask.disclaimer;

  wrap.append(ctxNote, textarea, suggBox, drop, ansEl, disclaimer);

  let selectedKey: string | null = null;
  let busy = false;
  const partMap = new Map(content.bo_phan.map((p) => [p.key, p.ten]));

  async function submitQuestion(): Promise<void> {
    if (isOffline || busy) return;
    const question = textarea.value.trim();
    if (!question) return;

    busy = true;
    askBtn.disabled = true;
    ansEl.textContent = UI_STRINGS.ask.thinking;

    try {
      const full = await askAIStream({
        cell: content.id,
        selectedKey,
        question,
        onText: (text) => {
          ansEl.textContent = text;
        },
      });
      if (full) {
        ansEl.textContent = full;
      }
    } catch (err) {
      ansEl.textContent =
        err instanceof Error ? err.message : UI_STRINGS.ask.genericError;
    } finally {
      busy = false;
      askBtn.disabled = false;
    }
  }

  for (const q of SUGGESTIONS[content.id]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = q;
    b.disabled = isOffline;
    b.addEventListener('click', () => {
      textarea.value = q;
      void submitQuestion();
    });
    suggBox.append(b);
  }

  askBtn.addEventListener('click', () => {
    void submitQuestion();
  });

  return {
    element: wrap,
    setSelectedKey(key: string | null) {
      selectedKey = key;
      const partName = key ? partMap.get(key) : null;
      ctxNote.textContent = partName
        ? `${UI_STRINGS.ask.contextSelectedPrefix} ${partName}.`
        : UI_STRINGS.ask.contextDefault;
    },
  };
}
