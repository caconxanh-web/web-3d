import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CellContent } from '../content/schema';
import { assembleCell, type AssembledCell } from './assemble';
import { createLabelsOverlay, type LabelsController } from './labels';
import { attachPicking } from './picking';

export interface CellViewer {
  setCutaway: (cutaway: boolean) => void;
  setShowLabels: (show: boolean) => void;
  setAutoRotate: (enabled: boolean) => void;
  resetView: () => void;
  setSelection: (key: string | null) => void;
  setPresentParts: (keys: ReadonlySet<string>) => void;
  getTriangleCount: () => number;
  dispose: () => void;
}

export interface CreateViewerOptions {
  stageElement: HTMLElement;
  labelsElement: HTMLElement;
  content: CellContent;
  onPick: (key: string) => void;
}

const HOME_POS = new THREE.Vector3(0.6, 1.6, 9.2);
const HOME_TARGET = new THREE.Vector3(0, -0.4, 0);

export function createCellViewer(options: CreateViewerOptions): CellViewer {
  const { stageElement, labelsElement, content, onPick } = options;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.localClippingEnabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  stageElement.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.copy(HOME_POS);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 4;
  controls.maxDistance = 18;
  controls.target.copy(HOME_TARGET);
  controls.autoRotateSpeed = 1.2;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x556644, 0.95));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.75);
  dirLight.position.set(4, 7, 8);
  scene.add(dirLight);

  const assembled: AssembledCell = assembleCell(content, true);
  scene.add(assembled.group);

  let presentKeys: ReadonlySet<string> = new Set(content.bo_phan.map((p) => p.key));
  let selectedKey: string | null = null;

  const anchors = new Map<string, THREE.Vector3>();
  for (const [key, part] of assembled.parts) {
    anchors.set(key, part.anchor);
  }

  const labels: LabelsController = createLabelsOverlay(
    labelsElement,
    content.bo_phan,
    anchors,
    onPick,
  );

  const detachPicking = attachPicking({
    domElement: renderer.domElement,
    camera,
    targetGroup: assembled.group,
    isPresent: (key) => presentKeys.has(key),
    onPick,
  });

  const reduceMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize(): void {
    const w = Math.max(1, stageElement.clientWidth);
    const h = Math.max(1, stageElement.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 520 ? 50 : 38;
    camera.updateProjectionMatrix();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stageElement);
  resize();

  function syncVisuals(): void {
    assembled.applyVisualState(presentKeys, selectedKey);
    labels.setState(presentKeys, selectedKey);
  }

  syncVisuals();

  let rafId = 0;
  let disposed = false;

  const loop = () => {
    if (disposed) return;
    rafId = window.requestAnimationFrame(loop);
    controls.update();
    renderer.render(scene, camera);
    labels.update(camera, stageElement.clientWidth, stageElement.clientHeight);
  };
  loop();

  return {
    setCutaway(cutaway: boolean) {
      assembled.setCutaway(cutaway);
      syncVisuals();
    },
    setShowLabels(show: boolean) {
      labels.setVisible(show);
    },
    setAutoRotate(enabled: boolean) {
      controls.autoRotate = enabled && !reduceMotion;
    },
    resetView() {
      camera.position.copy(HOME_POS);
      controls.target.copy(HOME_TARGET);
      controls.update();
    },
    setSelection(key: string | null) {
      selectedKey = key;
      syncVisuals();
    },
    setPresentParts(keys: ReadonlySet<string>) {
      presentKeys = keys;
      syncVisuals();
    },
    getTriangleCount() {
      return assembled.getTriangleCount();
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      detachPicking();
      labels.dispose();
      assembled.dispose();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
