import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

export function buildMesosome(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  for (let i = 0; i < 4; i++) {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.16 + i * 0.06, 0.035, 8, 24, Math.PI * 1.2),
      ctx.material,
    );
    mesh.position.set(2.05, 0.42, 0);
    mesh.rotation.set(0, 0, -0.4);
    mesh.userData.key = ctx.key;
    group.add(mesh);
  }

  return { object: group };
}
