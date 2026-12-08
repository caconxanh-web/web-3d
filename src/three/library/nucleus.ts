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

function createNucleusGeo(radius: number, cutaway: boolean): THREE.SphereGeometry {
  return cutaway
    ? new THREE.SphereGeometry(radius, 32, 22, Math.PI * 0.25, Math.PI * 1.5)
    : new THREE.SphereGeometry(radius, 32, 22);
}

export function buildNucleus(ctx: PartBuilderContext): BuiltPart {
  const r = typeof ctx.params.r === 'number' ? ctx.params.r : 0.7;
  const pos = readVec3(ctx.params.pos, [0, 0.1, 0]);
  const opacity = typeof ctx.params.opacity === 'number' ? ctx.params.opacity : 0.55;

  ctx.material.opacity = opacity;
  ctx.material.userData.baseOpacity = opacity;
  ctx.material.userData.isShell = true;
  ctx.material.side = THREE.DoubleSide;
  ctx.material.depthWrite = false;

  const mesh = new THREE.Mesh(createNucleusGeo(r, ctx.cutaway), ctx.material);
  mesh.position.set(...pos);
  mesh.userData.key = ctx.key;

  return {
    object: mesh,
    setCutaway: (cutaway: boolean) => {
      const prev = mesh.geometry;
      mesh.geometry = createNucleusGeo(r, cutaway);
      prev.dispose();
    },
  };
}

export function buildNucleolus(ctx: PartBuilderContext): BuiltPart {
  const r = typeof ctx.params.r === 'number' ? ctx.params.r : 0.25;
  const pos = readVec3(ctx.params.pos, [0.05, 0.12, 0.05]);

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 16), ctx.material);
  mesh.position.set(...pos);
  mesh.userData.key = ctx.key;

  return { object: mesh };
}
