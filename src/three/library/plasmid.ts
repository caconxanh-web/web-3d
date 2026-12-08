import * as THREE from 'three';
import type { BuiltPart, PartBuilderContext } from './capsule';

export function buildPlasmid(ctx: PartBuilderContext): BuiltPart {
  const group = new THREE.Group();
  group.userData.key = ctx.key;

  const strandColors = [ctx.color, '#1e5f8c'];
  strandColors.forEach((color, j) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const w = a * 9 + j * Math.PI;
      const rr = 0.36 + 0.07 * Math.cos(w);
      pts.push(new THREE.Vector3(-1.95 + rr * Math.cos(a), 0.15 + rr * Math.sin(a), 0.07 * Math.sin(w)));
    }
    const mat =
      j === 0
        ? ctx.material
        : new THREE.MeshStandardMaterial({
            color,
            roughness: 0.5,
            transparent: true,
            opacity: 1,
          });
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, 0.035, 6, true),
      mat,
    );
    mesh.userData.key = ctx.key;
    group.add(mesh);
  });

  return { object: group };
}
