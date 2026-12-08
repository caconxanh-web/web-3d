import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

function createSeededRandom(initialSeed: number): () => number {
  let seed = initialSeed;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function buildRibosomes(ctx: PartBuilderContext): BuiltPart {
  const count = typeof ctx.params.count === 'number' ? ctx.params.count : 18;
  const rnd = createSeededRandom(7);
  const geometry = new THREE.SphereGeometry(0.08, 14, 10);
  const instanced = new THREE.InstancedMesh(geometry, ctx.material, count);
  instanced.userData.key = ctx.key;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    dummy.position.set(-0.9 + rnd() * 1.2, 0.15 + rnd() * 0.6, -0.5 + rnd() * 0.9);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
  }
  instanced.instanceMatrix.needsUpdate = true;

  return { object: instanced };
}
