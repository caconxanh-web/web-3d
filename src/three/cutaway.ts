import * as THREE from 'three';

export const CAPSULE_LENGTH = 4.2;

export function createCapsuleGeometry(
  radius: number,
  cutaway: boolean,
  length = CAPSULE_LENGTH,
): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 14;

  for (let i = 0; i <= steps; i++) {
    const angle = -Math.PI / 2 + ((Math.PI / 2) * i) / steps;
    points.push(
      new THREE.Vector2(Math.max(0.001, radius * Math.cos(angle)), -length / 2 + radius * Math.sin(angle)),
    );
  }
  for (let i = 0; i <= steps; i++) {
    const angle = ((Math.PI / 2) * i) / steps;
    points.push(
      new THREE.Vector2(Math.max(0.001, radius * Math.cos(angle)), length / 2 + radius * Math.sin(angle)),
    );
  }

  const geometry = cutaway
    ? new THREE.LatheGeometry(points, 48, Math.PI / 4, Math.PI * 1.5)
    : new THREE.LatheGeometry(points, 48);

  geometry.rotateZ(Math.PI / 2);
  return geometry;
}
