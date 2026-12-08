import * as THREE from 'three';

const CLICK_THRESHOLD_PX = 6;

export interface PickingOptions {
  domElement: HTMLElement;
  camera: THREE.Camera;
  targetGroup: THREE.Object3D;
  isPresent: (key: string) => boolean;
  onPick: (key: string) => void;
}

function findPartKey(object: THREE.Object3D | null): string | null {
  let curr: THREE.Object3D | null = object;
  while (curr) {
    if (typeof curr.userData.key === 'string') {
      return curr.userData.key;
    }
    curr = curr.parent;
  }
  return null;
}

export function attachPicking(options: PickingOptions): () => void {
  const { domElement, camera, targetGroup, isPresent, onPick } = options;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos: [number, number] | null = null;

  const onPointerDown = (e: PointerEvent) => {
    downPos = [e.clientX, e.clientY];
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!downPos) return;
    const dist = Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]);
    downPos = null;
    if (dist > CLICK_THRESHOLD_PX) return;

    const rect = domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(targetGroup.children, true);

    for (const hit of hits) {
      const key = findPartKey(hit.object);
      if (key && isPresent(key)) {
        onPick(key);
        return;
      }
    }
  };

  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointerup', onPointerUp);

  return () => {
    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('pointerup', onPointerUp);
  };
}
