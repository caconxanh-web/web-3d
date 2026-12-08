import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

export function buildLysosome(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  const raw = Array.isArray(ctx.params.positions)
    ? ctx.params.positions
    : [[0.35, -1.15, 0.5]];
  const geo = new THREE.SphereGeometry(0.16, 16, 12);

  for (const item of raw) {
    if (
      Array.isArray(item) &&
      typeof item[0] === 'number' &&
      typeof item[1] === 'number' &&
      typeof item[2] === 'number'
    ) {
      const mesh = new THREE.Mesh(geo, ctx.material);
      mesh.position.set(item[0], item[1], item[2]);
      mesh.userData.key = ctx.key;
      group.add(mesh);
    }
  }

  return { object: group };
}
