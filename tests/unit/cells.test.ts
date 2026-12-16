import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { getCellContent, type CellId } from '../../src/content';
import { assembleCell } from '../../src/three/assemble';

const REQUIRED_KEYS: Record<CellId, readonly string[]> = {
  'vi-khuan': [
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
  ],
  'dong-vat': [
    'mang',
    'tbc',
    'nhan',
    'nhancon',
    'tithe',
    'ribosome',
    'luoinoichat',
    'golgi',
    'lysosome',
    'khongbao_nho',
    'trungthe',
  ],
  'thuc-vat': [
    'thanh',
    'mang',
    'tbc',
    'nhan',
    'nhancon',
    'lucla',
    'khongbao',
    'tithe',
    'ribosome',
    'luoinoichat',
    'golgi',
  ],
  'nam-dam': ['mu_nam', 'phien_nam', 'vong_cuong', 'cuong_nam', 'soi_nam'],
};

describe('M2 + Mushroom: all 4 3D models content and assembly', () => {
  for (const id of ['vi-khuan', 'dong-vat', 'thuc-vat', 'nam-dam'] as const) {
    it(`${id} has all required keys, valid 3D parts, and <= 60,000 triangles`, () => {
      const content = getCellContent(id);
      const keys = content.bo_phan.map((p) => p.key);
      for (const req of REQUIRED_KEYS[id]) {
        expect(keys).toContain(req);
      }

      const assembled = assembleCell(content, true);
      expect(assembled.parts.size).toBe(REQUIRED_KEYS[id].length);
      if (id !== 'nam-dam') {
        expect(assembled.parts.get('ribosome')!.object).toBeInstanceOf(THREE.InstancedMesh);
      } else {
        expect(assembled.parts.get('phien_nam')!.object).toBeInstanceOf(THREE.InstancedMesh);
      }

      const triangles = assembled.getTriangleCount();
      expect(triangles).toBeGreaterThan(500);
      expect(triangles).toBeLessThanOrEqual(60_000);

      // Verify cutaway toggle does not throw
      assembled.setCutaway(false);
      assembled.setCutaway(true);

      assembled.dispose();
    });
  }
});
