import * as THREE from 'three';

export interface PartMaterialOptions {
  color: string;
  isShell?: boolean;
  opacity?: number;
}

export function createPartMaterial({
  color,
  isShell = false,
  opacity = 1,
}: PartMaterialOptions): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.6,
    metalness: 0,
    transparent: true,
    opacity,
    side: isShell ? THREE.DoubleSide : THREE.FrontSide,
    depthWrite: !isShell,
  });
  mat.userData.baseOpacity = opacity;
  mat.userData.isShell = isShell;
  return mat;
}

export function applyPartVisualState(
  root: THREE.Object3D,
  primaryMaterial: THREE.MeshStandardMaterial,
  present: boolean,
  selected: boolean,
): void {
  const isShell = Boolean(primaryMaterial.userData.isShell);
  const baseOpacity =
    typeof primaryMaterial.userData.baseOpacity === 'number'
      ? primaryMaterial.userData.baseOpacity
      : 1;

  primaryMaterial.emissive.set(selected ? '#5a4a00' : '#000000');
  primaryMaterial.opacity = present
    ? selected && isShell
      ? Math.min(0.6, baseOpacity + 0.25)
      : baseOpacity
    : 0.07;
  primaryMaterial.depthWrite = present && !isShell;
  primaryMaterial.needsUpdate = true;

  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const mat = child.material;
    if (mat === primaryMaterial) return;
    if (mat instanceof THREE.MeshStandardMaterial) {
      mat.transparent = true;
      mat.opacity = present ? 1 : 0.07;
      mat.emissive.set(selected ? '#5a4a00' : '#000000');
      mat.needsUpdate = true;
    }
  });
}
