import * as THREE from 'three';
import type { DrawingResult } from '../ai/drawing-schema';
import type { CellContent } from '../content/schema';
import type { AssembledCell } from './assemble';
import { CAPSULE_LENGTH } from './cutaway';

export interface MappedPosition {
  x: number;
  y: number;
  z: number;
}

const SHELL_OR_SURFACE_KEYS = new Set(['vo', 'thanh', 'mang', 'tbc', 'long', 'ribosome']);

function seededOffset(key: string): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) % 1000;
  }
  return ((hash / 1000) - 0.5) * 0.3;
}

export function clampOrganelleScale(kichThuoc: number): number {
  if (!Number.isFinite(kichThuoc) || kichThuoc <= 0) return 1;
  // Map typical relative drawing sizes (~0.15..0.5) into 0.6..1.6
  const scaled = 0.6 + kichThuoc * 1.6;
  return Math.max(0.6, Math.min(1.6, scaled));
}

export function mapDrawingPointTo3D(
  point: { x: number; y: number },
  huongDeg: number,
  shape: CellContent['hinh_dang'],
  key = '',
): MappedPosition {
  const rad = (-huongDeg * Math.PI) / 180;
  const dx = point.x - 0.5;
  const dy = point.y - 0.5;

  const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
  const ry = dx * Math.sin(rad) + dy * Math.cos(rad);

  const halfL = shape === 'capsule' ? CAPSULE_LENGTH / 2 : shape === 'box' ? 1.65 : 1.75;
  const radius = shape === 'capsule' ? 0.98 : shape === 'box' ? 1.15 : 1.85;
  const maxR = 0.85 * radius;

  let x = Math.max(-halfL, Math.min(halfL, rx * halfL * 2));
  let y = Math.max(-maxR, Math.min(maxR, -ry * radius * 2));
  let z = seededOffset(key);

  if (shape === 'capsule') {
    const dist = Math.hypot(y, z);
    if (dist > maxR && dist > 0) {
      const ratio = maxR / dist;
      y *= ratio;
      z *= ratio;
    }
  } else if (shape === 'sphere') {
    const dist = Math.hypot(x, y, z);
    if (dist > maxR && dist > 0) {
      const ratio = maxR / dist;
      x *= ratio;
      y *= ratio;
      z *= ratio;
    }
  } else {
    x = Math.max(-halfL * 0.85, Math.min(halfL * 0.85, x));
    y = Math.max(-maxR, Math.min(maxR, y));
    z = Math.max(-0.65, Math.min(0.65, z));
  }

  return { x, y, z };
}

export function applyDrawingToAssembledCell(
  assembled: AssembledCell,
  content: CellContent,
  result: DrawingResult,
  confirmedKeys: ReadonlySet<string>,
): { presentKeys: Set<string>; studentNotes: Map<string, string> } {
  const validKeys = new Set(content.bo_phan.map((p) => p.key));
  const presentKeys = new Set<string>();
  const studentNotes = new Map<string, string>();

  for (const key of confirmedKeys) {
    if (validKeys.has(key)) {
      presentKeys.add(key);
    }
  }

  for (const item of result.bo_phan) {
    if (!validKeys.has(item.key)) continue;
    if (item.hs_ghi) {
      studentNotes.set(item.key, item.hs_ghi);
    }
    if (!presentKeys.has(item.key)) continue;

    const part = assembled.parts.get(item.key);
    if (!part) continue;

    if (item.key === 'roi') {
      // Flip flagellum to the left side if student drew it on the left half
      const mapped = mapDrawingPointTo3D(item.vi_tri, result.huong, content.hinh_dang, item.key);
      part.object.scale.x = mapped.x < 0 ? -1 : 1;
      continue;
    }

    if (SHELL_OR_SURFACE_KEYS.has(item.key)) continue;

    const mapped = mapDrawingPointTo3D(item.vi_tri, result.huong, content.hinh_dang, item.key);
    const box = new THREE.Box3().setFromObject(part.object);
    const center = new THREE.Vector3();
    box.getCenter(center);

    const delta = new THREE.Vector3(mapped.x - center.x, mapped.y - center.y, mapped.z - center.z);
    part.object.position.add(delta);
    part.anchor.add(delta);

    const scale = clampOrganelleScale(item.kich_thuoc);
    part.object.scale.multiplyScalar(Math.min(1.25, Math.max(0.75, scale)));
  }

  return { presentKeys, studentNotes };
}
