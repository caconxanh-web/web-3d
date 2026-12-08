import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

export function buildCentrosome(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  const posArr = Array.isArray(ctx.params.pos) ? ctx.params.pos : [0.58, 0.85, 0.52];
  const px = typeof posArr[0] === 'number' ? posArr[0] : 0.58;
  const py = typeof posArr[1] === 'number' ? posArr[1] : 0.85;
  const pz = typeof posArr[2] === 'number' ? posArr[2] : 0.52;

  const cylGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.3, 12);

  const c1 = new THREE.Mesh(cylGeo, ctx.material);
  c1.rotation.z = Math.PI / 6;
  c1.userData.key = ctx.key;

  const c2 = new THREE.Mesh(cylGeo, ctx.material);
  c2.position.set(0.14, -0.06, 0.04);
  c2.rotation.x = Math.PI / 2;
  c2.rotation.z = -Math.PI / 4;
  c2.userData.key = ctx.key;

  group.add(c1, c2);
  group.position.set(px, py, pz);

  return { object: group };
}
