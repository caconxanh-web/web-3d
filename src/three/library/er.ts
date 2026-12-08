import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

export function buildER(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  const posArr = Array.isArray(ctx.params.pos) ? ctx.params.pos : [-0.72, 0.05, 0.15];
  const px = typeof posArr[0] === 'number' ? posArr[0] : -0.72;
  const py = typeof posArr[1] === 'number' ? posArr[1] : 0.05;
  const pz = typeof posArr[2] === 'number' ? posArr[2] : 0.15;
  const scale = typeof ctx.params.scale === 'number' ? ctx.params.scale : 1;

  for (let i = 0; i < 4; i++) {
    const r = 0.28 + i * 0.1;
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.042, 8, 28, Math.PI * 1.15),
      ctx.material,
    );
    mesh.position.set(0, (i - 1.5) * 0.06, (i % 2) * 0.06);
    mesh.rotation.set(0.25, 0.4, Math.PI * 0.45);
    mesh.userData.key = ctx.key;
    group.add(mesh);
  }

  group.position.set(px, py, pz);
  group.scale.setScalar(scale);

  return { object: group };
}
