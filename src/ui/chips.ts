import type { CellPart } from '../content/schema';

export interface RenderChipsOptions {
  container: HTMLElement;
  parts: readonly CellPart[];
  presentKeys: ReadonlySet<string>;
  selectedKey: string | null;
  onSelect: (key: string) => void;
}

export function renderPartChips({
  container,
  parts,
  presentKeys,
  selectedKey,
  onSelect,
}: RenderChipsOptions): void {
  container.textContent = '';

  for (const part of parts) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.key = part.key;
    btn.setAttribute('aria-pressed', String(part.key === selectedKey));
    if (!presentKeys.has(part.key)) {
      btn.classList.add('ghost');
    }

    const dot = document.createElement('i');
    dot.style.background = part.mau;
    dot.setAttribute('aria-hidden', 'true');

    btn.append(dot, document.createTextNode(part.ten));
    btn.addEventListener('click', () => onSelect(part.key));
    container.append(btn);
  }
}
