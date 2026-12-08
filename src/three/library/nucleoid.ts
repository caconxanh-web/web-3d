import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

export function buildNucleoid(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  const blob = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), ctx.material);
  blob.scale.set(1.25, 0.28, 0.4);
  blob.position.set(0.7, -0.38, 0);
  blob.rotation.z = 0.12;
  blob.userData.key = ctx.key;
  group.add(blob);

  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    points.push(
      new THREE.Vector3(
        -0.4 + 1.9 * t + 0.1 * Math.sin(t * 25),
        -0.38 + 0.12 * Math.sin(t * 17) + 0.05 * t,
        0.18 * Math.cos(t * 21),
      ),
    );
  }
  const dnaMat = new THREE.MeshStandardMaterial({
    color: '#b85a10',
    roughness: 0.5,
    transparent: true,
    opacity: 1,
  });
  const dna = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 200, 0.035, 6, false),
    dnaMat,
  );
  dna.userData.key = ctx.key;
  group.add(dna);

  return { object: group };
}
