import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { getCellContent } from '../../src/content';
import { assembleCell } from '../../src/three/assemble';

const REQUIRED_BACTERIA_KEYS = [
  'vo',
  'thanh',
  'mang',
  'tbc',
  'nhan',
  'plasmid',
  'ribosome',
  'hat',
  'trunggian',
  'roi',
  'long',
] as const;

describe('M1: vi-khuan content and 3D assembly', () => {
  it('loads valid vi-khuan.json with all 11 required keys', () => {
    const cell = getCellContent('vi-khuan');
    expect(cell).not.toBeNull();
    const keys = cell!.bo_phan.map((p) => p.key);
    expect(keys).toHaveLength(11);
    for (const key of REQUIRED_BACTERIA_KEYS) {
      expect(keys).toContain(key);
    }
  });

  it('assembles all 11 3D parts with userData.key and uses InstancedMesh for ribosome & pili', () => {
    const cell = getCellContent('vi-khuan')!;
    const assembled = assembleCell(cell, true);

    expect(assembled.parts.size).toBe(11);
    for (const key of REQUIRED_BACTERIA_KEYS) {
      const part = assembled.parts.get(key);
      expect(part).toBeDefined();
      expect(part!.object.userData.key).toBe(key);
    }

    expect(assembled.parts.get('ribosome')!.object).toBeInstanceOf(THREE.InstancedMesh);
    expect(assembled.parts.get('long')!.object).toBeInstanceOf(THREE.InstancedMesh);

    const triangles = assembled.getTriangleCount();
    expect(triangles).toBeGreaterThan(1000);
    expect(triangles).toBeLessThanOrEqual(60_000);

    assembled.dispose();
  });

  it('supports toggling cutaway and applying selection/missing visual states', () => {
    const cell = getCellContent('vi-khuan')!;
    const assembled = assembleCell(cell, true);

    assembled.setCutaway(false);
    assembled.setCutaway(true);

    const present = new Set<string>(['thanh', 'mang', 'tbc', 'nhan']);
    assembled.applyVisualState(present, 'thanh');

    expect(assembled.parts.get('thanh')!.material.emissive.getHex()).not.toBe(0);
    expect(assembled.parts.get('vo')!.material.opacity).toBeCloseTo(0.07, 2);

    assembled.dispose();
  });
});
