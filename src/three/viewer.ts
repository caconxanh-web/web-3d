import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { DrawingResult } from '../ai/drawing-schema';
import type { CellContent } from '../content/schema';
import { assembleCell, type AssembledCell } from './assemble';
import { applyDrawingToAssembledCell } from './drawing-layout';
import { exportCanvasToPng, exportGroupToGlb } from './export';
import { createLabelsOverlay, type LabelsController } from './labels';
import { attachPicking } from './picking';

export interface CellViewer {
  setCutaway: (cutaway: boolean) => void;
  setShowLabels: (show: boolean) => void;
  setAutoRotate: (enabled: boolean) => void;
  resetView: () => void;
  setSelection: (key: string | null) => void;
  setPresentParts: (keys: ReadonlySet<string>) => void;
  applyDrawingLayout: (
    result: DrawingResult,
    confirmedKeys: ReadonlySet<string>,
  ) => { presentKeys: Set<string>; studentNotes: Map<string, string> };
  resetModelLayout: () => void;
  exportPng: () => Promise<Blob>;
  exportGlb: () => Promise<Blob>;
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

  let cutawayEnabled = true;
  let presentKeys: ReadonlySet<string> = new Set(content.bo_phan.map((p) => p.key));
  let selectedKey: string | null = null;
  let showLabels = true;

  let assembled: AssembledCell = assembleCell(content, cutawayEnabled);
  scene.add(assembled.group);

  let labels: LabelsController | null = null;
  let detachPicking: (() => void) | null = null;

  function bindAssembled(): void {
    labels?.dispose();
    detachPicking?.();

    const anchors = new Map<string, THREE.Vector3>();
    for (const [key, part] of assembled.parts) {
      anchors.set(key, part.anchor);
    }

    labels = createLabelsOverlay(labelsElement, content.bo_phan, anchors, onPick);
    labels.setVisible(showLabels);

    detachPicking = attachPicking({
      domElement: renderer.domElement,
      camera,
      targetGroup: assembled.group,
      isPresent: (key) => presentKeys.has(key),
      onPick,
    });
  }

  function rebuildAssembled(): void {
    scene.remove(assembled.group);
    assembled.dispose();
    assembled = assembleCell(content, cutawayEnabled);
    scene.add(assembled.group);
    bindAssembled();
  }

  function syncVisuals(): void {
    assembled.applyVisualState(presentKeys, selectedKey);
    labels?.setState(presentKeys, selectedKey);
  }

  bindAssembled();
  syncVisuals();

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

  let rafId = 0;
  let disposed = false;

  const loop = () => {
    if (disposed) return;
    rafId = window.requestAnimationFrame(loop);
    controls.update();
    renderer.render(scene, camera);
    labels?.update(camera, stageElement.clientWidth, stageElement.clientHeight);
  };
  loop();

  return {
    setCutaway(cutaway: boolean) {
      cutawayEnabled = cutaway;
      assembled.setCutaway(cutaway);
      syncVisuals();
    },
    setShowLabels(show: boolean) {
      showLabels = show;
      labels?.setVisible(show);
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
    applyDrawingLayout(result: DrawingResult, confirmedKeys: ReadonlySet<string>) {
      rebuildAssembled();
      const mapped = applyDrawingToAssembledCell(assembled, content, result, confirmedKeys);
      presentKeys = mapped.presentKeys;
      bindAssembled();
      syncVisuals();
      return mapped;
    },
    resetModelLayout() {
      presentKeys = new Set(content.bo_phan.map((p) => p.key));
      rebuildAssembled();
      syncVisuals();
    },
    async exportPng() {
      renderer.render(scene, camera);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      return exportCanvasToPng(renderer.domElement, isDark ? '#101713' : '#f4f7f2');
    },
    async exportGlb() {
      return exportGroupToGlb(assembled.group, presentKeys);
    },
    getTriangleCount() {
      return assembled.getTriangleCount();
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      detachPicking?.();
      labels?.dispose();
      assembled.dispose();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
