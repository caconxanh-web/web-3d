import * as THREE from 'three';
import type { CellPart } from '../content/schema';

export interface LabelsController {
  update: (camera: THREE.Camera, width: number, height: number) => void;
  setVisible: (visible: boolean) => void;
  setState: (presentKeys: ReadonlySet<string>, selectedKey: string | null) => void;
  dispose: () => void;
}

export function createLabelsOverlay(
  container: HTMLElement,
  parts: readonly CellPart[],
  anchors: ReadonlyMap<string, THREE.Vector3>,
  onPick: (key: string) => void,
): LabelsController {
  container.textContent = '';

  const elements = new Map<string, HTMLButtonElement>();
  const tmp = new THREE.Vector3();
  let visible = true;
  let presentKeys: ReadonlySet<string> = new Set(parts.map((p) => p.key));
  let selectedKey: string | null = null;

  for (const part of parts) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lb';
    btn.dataset.key = part.key;
    btn.textContent = part.ten;
    btn.addEventListener('click', () => onPick(part.key));
    container.append(btn);
    elements.set(part.key, btn);
  }

  function syncClasses(): void {
    for (const [key, el] of elements) {
      el.classList.toggle('on', key === selectedKey);
      el.classList.toggle('ghost', !presentKeys.has(key));
    }
  }

  function update(camera: THREE.Camera, width: number, height: number): void {
    for (const [key, el] of elements) {
      const anchor = anchors.get(key);
      if (!anchor) {
        el.style.display = 'none';
        continue;
      }
      tmp.copy(anchor).project(camera);
      const show = visible && tmp.z < 1 && (presentKeys.has(key) || key === selectedKey);
      el.style.display = show ? '' : 'none';
      if (show) {
        el.style.left = `${((tmp.x + 1) / 2) * width}px`;
        el.style.top = `${((1 - tmp.y) / 2) * height}px`;
      }
    }
  }

  function setVisible(nextVisible: boolean): void {
    visible = nextVisible;
  }

  function setState(nextPresent: ReadonlySet<string>, nextSelected: string | null): void {
    presentKeys = nextPresent;
    selectedKey = nextSelected;
    syncClasses();
  }

  function dispose(): void {
    container.textContent = '';
    elements.clear();
  }

  syncClasses();

  return {
    update,
    setVisible,
    setState,
    dispose,
  };
}
