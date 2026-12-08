import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

export function buildGolgi(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  const posArr = Array.isArray(ctx.params.pos) ? ctx.params.pos : [0.95, 0.25, 0.45];
  const px = typeof posArr[0] === 'number' ? posArr[0] : 0.95;
  const py = typeof posArr[1] === 'number' ? posArr[1] : 0.25;
  const pz = typeof posArr[2] === 'number' ? posArr[2] : 0.45;
  const scale = typeof ctx.params.scale === 'number' ? ctx.params.scale : 1;

  for (let i = 0; i < 4; i++) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.26 + i * 0.055, 0.036, 8, 24, Math.PI * 0.85),
      ctx.material,
    );
    arc.position.set(i * 0.05, i * 0.05, 0);
    arc.rotation.set(0.3, -0.35, -0.45);
    arc.userData.key = ctx.key;
    group.add(arc);
  }

  const vesicleGeo = new THREE.SphereGeometry(0.055, 12, 10);
  const vesicleOffsets: [number, number, number][] = [
    [0.36, 0.28, 0.08],
    [0.42, 0.05, -0.04],
    [0.25, -0.22, 0.1],
  ];
  for (const [vx, vy, vz] of vesicleOffsets) {
    const v = new THREE.Mesh(vesicleGeo, ctx.material);
    v.position.set(vx, vy, vz);
    v.userData.key = ctx.key;
    group.add(v);
  }

  group.position.set(px, py, pz);
  group.scale.setScalar(scale);

  return { object: group };
}
