import type { CellContent } from '../content/schema';
import { UI_STRINGS } from './strings';

export interface RenderInfoOptions {
  container: HTMLElement;
  content: CellContent;
  selectedKey: string | null;
  presentKeys: ReadonlySet<string>;
  studentNotes: ReadonlyMap<string, string>;
}

export function renderInfoPanel({
  container,
  content,
  selectedKey,
  presentKeys,
  studentNotes,
}: RenderInfoOptions): void {
  container.textContent = '';

  if (!selectedKey) {
    const h2 = document.createElement('h2');
    h2.textContent = UI_STRINGS.info.chooseTitle;
    const p = document.createElement('p');
    p.textContent = `${UI_STRINGS.info.chooseHint} ${content.gioi_thieu}`;
    container.append(h2, p);
    return;
  }

  const part = content.bo_phan.find((item) => item.key === selectedKey);
  if (!part) return;

  const h2 = document.createElement('h2');
  h2.textContent = part.ten;

  const badge = document.createElement('span');
  badge.className = 'tag';
  badge.textContent = UI_STRINGS.partGroups[part.nhom];

  container.append(h2, badge);

  const isPresent = presentKeys.has(part.key);
  if (!isPresent) {
    const missing = document.createElement('p');
    missing.className = 'no';
    missing.textContent = UI_STRINGS.info.missingPart;
    container.append(missing);
  }

  const standard = document.createElement('p');
  standard.textContent = part.chuan;
  container.append(standard);

  const noteText = studentNotes.get(part.key);
  if (isPresent && noteText) {
    const label = document.createElement('p');
    label.className = 'small';
    label.textContent = UI_STRINGS.info.studentNoteLabel;

    const note = document.createElement('p');
    note.className = 'note';
    note.textContent = noteText;

    container.append(label, note);
  }
}
