import * as THREE from 'three';
import { CAPSULE_LENGTH } from '../cutaway';
import type { BuiltPart, PartBuilderContext } from './capsule';

function createSeededRandom(initialSeed: number): () => number {
  let seed = initialSeed;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function buildPili(ctx: PartBuilderContext): BuiltPart {
  const count = typeof ctx.params.count === 'number' ? ctx.params.count : 260;
  const length = typeof ctx.params.length === 'number' ? ctx.params.length : CAPSULE_LENGTH;
  const rnd = createSeededRandom(29);

  const geometry = new THREE.CylinderGeometry(0.012, 0.012, 0.38, 4);
  geometry.translate(0, 0.19, 0);

  const instanced = new THREE.InstancedMesh(geometry, ctx.material, count);
  instanced.userData.key = ctx.key;

  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < count; i++) {
    const t = rnd() * (length + 2.5) - (length + 2.5) / 2;
    const a = rnd() * Math.PI * 2;
    const c = new THREE.Vector3(Math.max(-length / 2, Math.min(length / 2, t)), 0, 0);
    const dir = new THREE.Vector3(t - c.x, Math.cos(a), Math.sin(a));
    if (Math.abs(t) > length / 2) {
      dir.x = (t - c.x) * 1.6;
    }
    dir.normalize();
    dummy.position.copy(c).addScaledVector(dir, 1.24);
    dummy.quaternion.setFromUnitVectors(up, dir);
    dummy.rotateX((rnd() - 0.5) * 0.5);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
  }
  instanced.instanceMatrix.needsUpdate = true;

  return { object: instanced };
}
