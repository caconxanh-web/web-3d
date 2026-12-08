import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

export function buildFlagellum(ctx: PartBuilderContext): BuiltPart {
  const curve = new THREE.CatmullRomCurve3(
    [
      [3.25, -0.35, 0],
      [3.6, -1.1, 0.1],
      [3.1, -2.1, 0],
      [1.6, -2.6, -0.1],
      [-0.4, -2.6, 0.1],
      [-2.2, -2.35, 0],
      [-3.6, -1.9, 0.1],
    ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );

  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.07, 10, false), ctx.material);
  mesh.userData.key = ctx.key;
  return { object: mesh };
}
