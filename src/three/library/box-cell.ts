import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

const PLANT_CUT_PLANE = new THREE.Plane(new THREE.Vector3(-0.32, -0.22, -1).normalize(), 0.28);

function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const bevel = Math.min(0.18, r * 0.45);
  const extrudeDepth = Math.max(0.2, depth - bevel * 2);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 8,
  });

  geometry.center();
  return geometry;
}

export function buildBoxShell(ctx: PartBuilderContext): BuiltPart {
  const w = typeof ctx.params.w === 'number' ? ctx.params.w : 4.0;
  const h = typeof ctx.params.h === 'number' ? ctx.params.h : 3.0;
  const d = typeof ctx.params.d === 'number' ? ctx.params.d : 2.8;
  const radius = typeof ctx.params.radius === 'number' ? ctx.params.radius : 0.4;

  ctx.material.clippingPlanes = ctx.cutaway ? [PLANT_CUT_PLANE] : [];

  const mesh = new THREE.Mesh(createRoundedBoxGeometry(w, h, d, radius), ctx.material);
  mesh.userData.key = ctx.key;

  return {
    object: mesh,
    setCutaway: (cutaway: boolean) => {
      ctx.material.clippingPlanes = cutaway ? [PLANT_CUT_PLANE] : [];
      ctx.material.needsUpdate = true;
    },
  };
}
