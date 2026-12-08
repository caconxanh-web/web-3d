import * as THREE from 'three';
import { CAPSULE_LENGTH, createCapsuleGeometry } from '../cutaway';

export interface BuiltPart {
  object: THREE.Object3D;
  setCutaway?: (cutaway: boolean) => void;
}

export interface PartBuilderContext {
  key: string;
  color: string;
  material: THREE.MeshStandardMaterial;
  params: Record<string, unknown>;
  cutaway: boolean;
}

export function buildCapsuleShell(ctx: PartBuilderContext): BuiltPart {
  const radius = typeof ctx.params.r === 'number' ? ctx.params.r : 1.1;
  const length = typeof ctx.params.length === 'number' ? ctx.params.length : CAPSULE_LENGTH;

  const mesh = new THREE.Mesh(createCapsuleGeometry(radius, ctx.cutaway, length), ctx.material);
  mesh.userData.key = ctx.key;

  return {
    object: mesh,
    setCutaway: (cutaway: boolean) => {
      const prev = mesh.geometry;
      mesh.geometry = createCapsuleGeometry(radius, cutaway, length);
      prev.dispose();
    },
  };
}
