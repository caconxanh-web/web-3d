import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

function readVec3(value: unknown, fallback: [number, number, number]): [number, number, number] {
  if (
    Array.isArray(value) &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number' &&
    typeof value[2] === 'number'
  ) {
    return [value[0], value[1], value[2]];
  }
  return fallback;
}

export function buildCentralVacuole(ctx: PartBuilderContext): BuiltPart {
  const pos = readVec3(ctx.params.pos, [0.55, -0.05, -0.1]);
  const scale = readVec3(ctx.params.scale, [1.18, 0.85, 0.78]);

  ctx.material.opacity = 0.55;
  ctx.material.userData.baseOpacity = 0.55;
  ctx.material.userData.isShell = true;
  ctx.material.depthWrite = false;

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 20), ctx.material);
  mesh.position.set(...pos);
  mesh.scale.set(...scale);
  mesh.userData.key = ctx.key;

  return { object: mesh };
}

export function buildSmallVacuoles(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  ctx.material.opacity = 0.62;
  ctx.material.userData.baseOpacity = 0.62;
  ctx.material.userData.isShell = true;
  ctx.material.depthWrite = false;

  const raw = Array.isArray(ctx.params.positions) ? ctx.params.positions : [[-0.35, -1.35, 0.25]];
  const geo = new THREE.SphereGeometry(0.22, 18, 14);

  for (const item of raw) {
    const pos = readVec3(item, [-0.35, -1.35, 0.25]);
    const mesh = new THREE.Mesh(geo, ctx.material);
    mesh.position.set(...pos);
    mesh.userData.key = ctx.key;
    group.add(mesh);
  }

  return { object: group };
}
