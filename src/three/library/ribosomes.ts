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
  const mode = typeof ctx.params.mode === 'string' ? ctx.params.mode : 'capsule';
  const rnd = createSeededRandom(7);
  const geometry = new THREE.SphereGeometry(0.065, 12, 10);
  const instanced = new THREE.InstancedMesh(geometry, ctx.material, count);
  instanced.userData.key = ctx.key;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    if (mode === 'sphere') {
      const rMin = typeof ctx.params.rMin === 'number' ? ctx.params.rMin : 0.95;
      const rMax = typeof ctx.params.rMax === 'number' ? ctx.params.rMax : 1.8;
      const r = rMin + rnd() * (rMax - rMin);
      const theta = rnd() * Math.PI * 2;
      const phi = Math.acos(2 * rnd() - 1);
      dummy.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta) * 0.75,
      );
    } else if (mode === 'box') {
      dummy.position.set(
        -1.55 + rnd() * 3.1,
        -1.05 + rnd() * 2.1,
        -0.7 + rnd() * 1.4,
      );
    } else {
      dummy.position.set(-0.9 + rnd() * 1.2, 0.15 + rnd() * 0.6, -0.5 + rnd() * 0.9);
    }
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
  }
  instanced.instanceMatrix.needsUpdate = true;

  return { object: instanced };
}
