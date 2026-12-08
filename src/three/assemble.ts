import * as THREE from 'three';
import type { CellContent } from '../content/schema';
import { PART_BUILDERS } from './library';
import { applyPartVisualState, createPartMaterial } from './materials';

export interface AssembledPart {
  key: string;
  object: THREE.Object3D;
  material: THREE.MeshStandardMaterial;
  anchor: THREE.Vector3;
  setCutaway?: (cutaway: boolean) => void;
}

export interface AssembledCell {
  group: THREE.Group;
  parts: Map<string, AssembledPart>;
  setCutaway: (cutaway: boolean) => void;
  applyVisualState: (presentKeys: ReadonlySet<string>, selectedKey: string | null) => void;
  getTriangleCount: () => number;
  dispose: () => void;
}

function isShellType(modelType: string): boolean {
  return modelType.endsWith('-shell');
}

export function assembleCell(content: CellContent, initialCutaway = true): AssembledCell {
  const group = new THREE.Group();
  const parts = new Map<string, AssembledPart>();

  for (const part of content.bo_phan) {
    const builder = PART_BUILDERS[part.model.type];
    if (!builder) continue;

    const isShell = isShellType(part.model.type);
    const opacity =
      typeof part.model.opacity === 'number' ? part.model.opacity : isShell ? 0.3 : 1;
    const material = createPartMaterial({
      color: part.mau,
      isShell,
      opacity,
    });

    const built = builder({
      key: part.key,
      color: part.mau,
      material,
      params: part.model,
      cutaway: initialCutaway,
    });

    built.object.userData.key = part.key;
    group.add(built.object);

    parts.set(part.key, {
      key: part.key,
      object: built.object,
      material,
      anchor: new THREE.Vector3(...part.neo),
      setCutaway: built.setCutaway,
    });
  }

  function setCutaway(cutaway: boolean): void {
    for (const part of parts.values()) {
      part.setCutaway?.(cutaway);
    }
  }

  function applyVisualState(
    presentKeys: ReadonlySet<string>,
    selectedKey: string | null,
  ): void {
    for (const part of parts.values()) {
      applyPartVisualState(
        part.object,
        part.material,
        presentKeys.has(part.key),
        part.key === selectedKey,
      );
    }
  }

  function getTriangleCount(): number {
    let total = 0;
    group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const geo = obj.geometry;
      const count = obj instanceof THREE.InstancedMesh ? obj.count : 1;
      if (geo.index) {
        total += (geo.index.count / 3) * count;
      } else {
        const pos = geo.getAttribute('position');
        if (pos) {
          total += (pos.count / 3) * count;
        }
      }
    });
    return Math.round(total);
  }

  function dispose(): void {
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();

    group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (!disposedGeos.has(obj.geometry)) {
        obj.geometry.dispose();
        disposedGeos.add(obj.geometry);
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!disposedMats.has(m)) {
          m.dispose();
          disposedMats.add(m);
        }
      }
    });
    group.clear();
    parts.clear();
  }

  return {
    group,
    parts,
    setCutaway,
    applyVisualState,
    getTriangleCount,
    dispose,
  };
}
