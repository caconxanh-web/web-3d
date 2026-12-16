import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

function createCapGeometry(radius: number, cutaway: boolean): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 0.52;
    const x = Math.max(0.001, Math.sin(angle) * radius);
    const y = Math.cos(angle) * (radius * 0.62) + 0.68;
    pts.push(new THREE.Vector2(x, y));
  }
  // Slight lip curving inward
  pts.push(new THREE.Vector2(radius * 0.96, 0.62));

  return cutaway
    ? new THREE.LatheGeometry(pts, 44, Math.PI * 0.25, Math.PI * 1.5)
    : new THREE.LatheGeometry(pts, 44);
}

export function buildMushroomCap(ctx: PartBuilderContext): BuiltPart {
  const r = typeof ctx.params.r === 'number' ? ctx.params.r : 1.85;
  ctx.material.side = THREE.DoubleSide;
  ctx.material.userData.isShell = true;
  ctx.material.userData.baseOpacity = 0.92;
  ctx.material.opacity = 0.92;

  const mesh = new THREE.Mesh(createCapGeometry(r, ctx.cutaway), ctx.material);
  mesh.userData.key = ctx.key;

  return {
    object: mesh,
    setCutaway: (cutaway: boolean) => {
      const prev = mesh.geometry;
      mesh.geometry = createCapGeometry(r, cutaway);
      prev.dispose();
    },
  };
}

export function buildMushroomGills(ctx: PartBuilderContext): BuiltPart {
  const count = typeof ctx.params.count === 'number' ? ctx.params.count : 36;
  const geo = new THREE.BoxGeometry(1.38, 0.22, 0.025);
  geo.translate(0.78, 0, 0);

  const instanced = new THREE.InstancedMesh(geo, ctx.material, count);
  instanced.userData.key = ctx.key;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    dummy.position.set(0, 0.72, 0);
    dummy.rotation.set(0, angle, 0.06);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
  }
  instanced.instanceMatrix.needsUpdate = true;

  return { object: instanced };
}

export function buildMushroomRing(ctx: PartBuilderContext): BuiltPart {
  const geo = new THREE.ConeGeometry(0.56, 0.28, 28, 1, true);
  ctx.material.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(geo, ctx.material);
  mesh.position.set(0, 0.22, 0);
  mesh.userData.key = ctx.key;
  return { object: mesh };
}

export function buildMushroomStem(ctx: PartBuilderContext): BuiltPart {
  const pts = [
    new THREE.Vector2(0.01, -1.35),
    new THREE.Vector2(0.42, -1.3),
    new THREE.Vector2(0.36, -0.5),
    new THREE.Vector2(0.32, 0.4),
    new THREE.Vector2(0.38, 0.85),
    new THREE.Vector2(0.01, 0.9),
  ];
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), ctx.material);
  mesh.userData.key = ctx.key;
  return { object: mesh };
}

export function buildMushroomMycelium(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  let seed = 41;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
    const len = 0.9 + rnd() * 0.9;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(angle) * 0.2, -1.32, Math.sin(angle) * 0.2),
      new THREE.Vector3(
        Math.cos(angle + 0.25) * (len * 0.55),
        -1.52 - rnd() * 0.25,
        Math.sin(angle + 0.25) * (len * 0.55),
      ),
      new THREE.Vector3(
        Math.cos(angle - 0.15) * len,
        -1.68 - rnd() * 0.3,
        Math.sin(angle - 0.15) * len,
      ),
    ]);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.026, 6, false), ctx.material);
    mesh.userData.key = ctx.key;
    group.add(mesh);
  }

  return { object: group };
}
