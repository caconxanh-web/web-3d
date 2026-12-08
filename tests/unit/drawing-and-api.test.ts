import { describe, expect, it } from 'vitest';
import { buildAskSystemPrompt, buildDrawingAnalysisPrompt } from '../../api/_lib/prompts';
import { checkRateLimit, resetRateLimitsForTest } from '../../api/_lib/rate-limit';
import { computeResizedDimensions } from '../../src/ai/image';
import { getCellContent } from '../../src/content';
import { assembleCell } from '../../src/three/assemble';
import {
  applyDrawingToAssembledCell,
  clampOrganelleScale,
  mapDrawingPointTo3D,
} from '../../src/three/drawing-layout';

describe('M3/M4/M5 unit tests: drawing layout, image resize, prompts, rate limit', () => {
  it('maps drawing coordinates inside capsule shell bounds (<= 0.85r)', () => {
    const p = mapDrawingPointTo3D({ x: 1, y: 0 }, 0, 'capsule', 'nhan');
    expect(Math.hypot(p.y, p.z)).toBeLessThanOrEqual(0.85 * 0.98 + 1e-6);

    const rotated = mapDrawingPointTo3D({ x: 0.9, y: 0.5 }, 90, 'capsule', 'hat');
    expect(Math.hypot(rotated.y, rotated.z)).toBeLessThanOrEqual(0.85 * 0.98 + 1e-6);
  });

  it('clamps organelle scale between 0.6 and 1.6', () => {
    expect(clampOrganelleScale(0.01)).toBeGreaterThanOrEqual(0.6);
    expect(clampOrganelleScale(5)).toBeLessThanOrEqual(1.6);
  });

  it('ignores unknown keys when applying drawing layout', () => {
    const content = getCellContent('vi-khuan');
    const assembled = assembleCell(content, true);

    const mapped = applyDrawingToAssembledCell(
      assembled,
      content,
      {
        loai: 'vi_khuan',
        hinh_dang: 'que',
        huong: 0,
        bo_phan: [
          {
            key: 'nhan',
            vi_tri: { x: 0.6, y: 0.5 },
            kich_thuoc: 0.3,
            hs_ghi: 'Vùng nhân không màng',
            chu_thich_dung: true,
          },
          {
            key: 'key_khong_ton_tai',
            vi_tri: { x: 0.2, y: 0.2 },
            kich_thuoc: 0.2,
            hs_ghi: 'Lạ',
            chu_thich_dung: false,
          },
        ],
        thieu: ['thanh'],
        sai: [],
        tot: ['Vẽ rõ'],
        gop_y: ['Thêm thành tế bào'],
      },
      new Set(['nhan', 'key_khong_ton_tai']),
    );

    expect(mapped.presentKeys.has('nhan')).toBe(true);
    expect(mapped.presentKeys.has('key_khong_ton_tai')).toBe(false);
    expect(mapped.studentNotes.get('nhan')).toBe('Vùng nhân không màng');
    assembled.dispose();
  });

  it('computes resized image dimensions <= 1568px', () => {
    expect(computeResizedDimensions(3136, 1568, 1568)).toEqual({ width: 1568, height: 784 });
    expect(computeResizedDimensions(800, 600, 1568)).toEqual({ width: 800, height: 600 });
  });

  it('enforces per-IP daily rate limit', () => {
    resetRateLimitsForTest();
    const day1 = new Date('2026-12-08T10:00:00Z');
    const day2 = new Date('2026-12-09T10:00:00Z');

    expect(checkRateLimit('1.2.3.4', 'ask', 2, day1).allowed).toBe(true);
    expect(checkRateLimit('1.2.3.4', 'ask', 2, day1).allowed).toBe(true);
    expect(checkRateLimit('1.2.3.4', 'ask', 2, day1).allowed).toBe(false);
    expect(checkRateLimit('1.2.3.4', 'ask', 2, day2).allowed).toBe(true);
  });

  it('builds KHTN 6 Vietnamese prompts with valid cell keys', () => {
    const askPrompt = buildAskSystemPrompt('vi-khuan', 'roi');
    expect(askPrompt).toContain('Khoa học tự nhiên lớp 6');
    expect(askPrompt).toContain('Roi (tiên mao)');

    const drawPrompt = buildDrawingAnalysisPrompt();
    expect(drawPrompt).toContain('vi_khuan');
    expect(drawPrompt).toContain('dong_vat');
    expect(drawPrompt).toContain('thuc_vat');
    expect(drawPrompt).toContain('lucla');
  });
});
