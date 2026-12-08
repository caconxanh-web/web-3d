import type { CellContent, QuizQuestion } from '../content/schema';
import { UI_STRINGS } from './strings';

export interface QuizController {
  element: HTMLElement;
  handlePartPick: (key: string) => void;
  setActive: (active: boolean) => void;
}

export function createQuizPanel(content: CellContent): QuizController {
  const wrap = document.createElement('div');
  wrap.className = 'quiz-view';

  const questionEl = document.createElement('p');
  questionEl.className = 'quiz-question';
  questionEl.id = 'qText';

  const hintEl = document.createElement('p');
  hintEl.className = 'small';
  hintEl.textContent = UI_STRINGS.quiz.hint;

  const resultEl = document.createElement('p');
  resultEl.id = 'qRes';
  resultEl.className = 'quiz-result';
  resultEl.setAttribute('aria-live', 'polite');

  const scoreEl = document.createElement('p');
  scoreEl.id = 'qScore';
  scoreEl.className = 'small';

  const actions = document.createElement('div');
  actions.className = 'drop';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.id = 'qNext';
  nextBtn.textContent = UI_STRINGS.quiz.nextBtn;

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.id = 'qReset';
  resetBtn.textContent = UI_STRINGS.quiz.resetBtn;

  actions.append(nextBtn, resetBtn);
  wrap.append(questionEl, hintEl, resultEl, scoreEl, actions);

  const partNames = new Map(content.bo_phan.map((p) => [p.key, p.ten]));
  let active = false;
  let pool: QuizQuestion[] = [];
  let current: QuizQuestion | null = null;
  let answeredCurrent = false;
  let correctCount = 0;
  let totalCount = 0;

  function refillPool(): void {
    pool = [...content.do_vui];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
  }

  function updateScore(): void {
    scoreEl.textContent = `${UI_STRINGS.quiz.scorePrefix} ${correctCount}/${totalCount}`;
  }

  function nextQuestion(): void {
    if (pool.length === 0) {
      refillPool();
    }
    let next = pool.pop() ?? content.do_vui[0];
    if (content.do_vui.length > 1 && next === current && pool.length > 0) {
      const alt = pool.pop()!;
      pool.unshift(next);
      next = alt;
    }
    current = next;
    answeredCurrent = false;
    questionEl.textContent = current.hoi;
    resultEl.textContent = '';
    resultEl.className = 'quiz-result';
  }

  nextBtn.addEventListener('click', nextQuestion);
  resetBtn.addEventListener('click', () => {
    correctCount = 0;
    totalCount = 0;
    pool = [];
    updateScore();
    nextQuestion();
  });

  updateScore();

  return {
    element: wrap,
    setActive(isActive: boolean) {
      active = isActive;
      if (active && !current) {
        nextQuestion();
      }
    },
    handlePartPick(key: string) {
      if (!active || !current || answeredCurrent) return;
      answeredCurrent = true;
      totalCount++;
      const ok = key === current.dap_an;
      if (ok) correctCount++;

      const pickedName = partNames.get(key) ?? key;
      const answerName = partNames.get(current.dap_an) ?? current.dap_an;

      resultEl.className = ok ? 'quiz-result ok' : 'quiz-result no';
      resultEl.textContent = ok
        ? `${UI_STRINGS.quiz.correctPrefix} ${pickedName}.`
        : `${UI_STRINGS.quiz.wrongPrefix} ${pickedName}. ${UI_STRINGS.quiz.answerLabel} ${answerName}.`;
      updateScore();
    },
  };
}
