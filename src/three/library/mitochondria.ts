import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

function readPositions(value: unknown): [number, number, number][] {
  if (!Array.isArray(value)) return [[1.1, -0.5, 0.3]];
  const out: [number, number, number][] = [];
  for (const item of value) {
    if (
      Array.isArray(item) &&
      typeof item[0] === 'number' &&
      typeof item[1] === 'number' &&
      typeof item[2] === 'number'
    ) {
      out.push([item[0], item[1], item[2]]);
    }
  }
  return out.length > 0 ? out : [[1.1, -0.5, 0.3]];
}

export function buildMitochondria(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  const positions = readPositions(ctx.params.positions);
  const bodyGeo = new THREE.CapsuleGeometry(0.15, 0.34, 8, 16);
  const cristaeMat = new THREE.MeshStandardMaterial({
    color: '#a83c1c',
    roughness: 0.55,
    transparent: true,
    opacity: 1,
  });

  const wavePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    wavePoints.push(
      new THREE.Vector3(Math.sin(t * Math.PI * 4) * 0.07, -0.18 + t * 0.36, 0.09),
    );
  }
  const cristaeGeo = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(wavePoints),
    36,
    0.022,
    6,
    false,
  );

  positions.forEach(([x, y, z], idx) => {
    const unit = new THREE.Group();
    unit.position.set(x, y, z);
    unit.rotation.set(0.35 * idx, 0.5 * idx, 0.7 + idx * 0.6);
    unit.userData.key = ctx.key;

    const outer = new THREE.Mesh(bodyGeo, ctx.material);
    outer.userData.key = ctx.key;

    const inner = new THREE.Mesh(cristaeGeo, cristaeMat);
    inner.userData.key = ctx.key;

    unit.add(outer, inner);
    group.add(unit);
  });

  return { object: group };
}
