import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

function readPositions(value: unknown): [number, number, number][] {
  if (!Array.isArray(value)) return [[1.2, 0.8, 0.3]];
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
  return out.length > 0 ? out : [[1.2, 0.8, 0.3]];
}

export function buildChloroplast(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  const positions = readPositions(ctx.params.positions);
  const bodyGeo = new THREE.SphereGeometry(0.24, 18, 14);
  const discGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10);
  const granaMat = new THREE.MeshStandardMaterial({
    color: '#1b6b1b',
    roughness: 0.5,
    transparent: true,
    opacity: 1,
  });

  positions.forEach(([x, y, z], idx) => {
    const unit = new THREE.Group();
    unit.position.set(x, y, z);
    unit.rotation.set(0.2 * idx, 0.4 * idx, 0.35 * (idx % 3 - 1));
    unit.userData.key = ctx.key;

    const body = new THREE.Mesh(bodyGeo, ctx.material);
    body.scale.set(1.45, 0.72, 0.88);
    body.userData.key = ctx.key;
    unit.add(body);

    for (let g = -1; g <= 1; g++) {
      const stack = new THREE.Mesh(discGeo, granaMat);
      stack.position.set(g * 0.12, 0, 0.14);
      stack.rotation.x = Math.PI / 2;
      stack.userData.key = ctx.key;
      unit.add(stack);
    }

    group.add(unit);
  });

  return { object: group };
}
