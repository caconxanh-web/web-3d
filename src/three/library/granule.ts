import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

export function buildGranule(ctx: PartBuilderContext): BuiltPart {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), ctx.material);
  mesh.position.set(0.65, 0.5, 0.1);
  mesh.userData.key = ctx.key;
  return { object: mesh };
}
