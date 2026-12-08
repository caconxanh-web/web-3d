import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

function createSphereCellGeometry(radius: number, cutaway: boolean): THREE.SphereGeometry {
  return cutaway
    ? new THREE.SphereGeometry(radius, 40, 28, Math.PI * 0.25, Math.PI * 1.5)
    : new THREE.SphereGeometry(radius, 40, 28);
}

export function buildSphereShell(ctx: PartBuilderContext): BuiltPart {
  const radius = typeof ctx.params.r === 'number' ? ctx.params.r : 2.1;
  const scaleArr = Array.isArray(ctx.params.scale) ? ctx.params.scale : [1, 1, 1];
  const sx = typeof scaleArr[0] === 'number' ? scaleArr[0] : 1;
  const sy = typeof scaleArr[1] === 'number' ? scaleArr[1] : 1;
  const sz = typeof scaleArr[2] === 'number' ? scaleArr[2] : 1;

  const mesh = new THREE.Mesh(createSphereCellGeometry(radius, ctx.cutaway), ctx.material);
  mesh.scale.set(sx, sy, sz);
  mesh.userData.key = ctx.key;

  return {
    object: mesh,
    setCutaway: (cutaway: boolean) => {
      const prev = mesh.geometry;
      mesh.geometry = createSphereCellGeometry(radius, cutaway);
      prev.dispose();
    },
  };
}
