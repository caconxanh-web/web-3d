import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { CellContentSchema } from '../../src/content/schema';
import { DrawingResultSchema } from '../../src/ai/drawing-schema';

describe('M0 foundation checks', () => {
  it('imports Three.js ES module', () => {
    const v = new THREE.Vector3(1, 2, 3);
    expect(v.length()).toBeGreaterThan(0);
    expect(Number(THREE.REVISION)).toBeGreaterThanOrEqual(150);
  });

  it('validates a minimal cell content payload', () => {
    const parsed = CellContentSchema.parse({
      id: 'vi-khuan',
      ten: 'Vi khuẩn',
      loai_nhan: 'nhan_so',
      hinh_dang: 'capsule',
      gioi_thieu: 'Vi khuẩn là tế bào nhân sơ.',
      bo_phan: [
        {
          key: 'thanh',
          ten: 'Thành tế bào',
          ten_khac: ['vách tế bào'],
          nhom: 'chinh',
          chuan: 'Giữ hình dạng ổn định cho tế bào.',
          mau: '#8d949b',
          model: { type: 'shell', r: 1.1 },
          neo: [-2.9, 0.85, 0],
        },
      ],
      do_vui: [{ hoi: 'Bộ phận nào giữ hình dạng ổn định?', dap_an: 'thanh' }],
    });

    expect(parsed.id).toBe('vi-khuan');
    expect(parsed.bo_phan).toHaveLength(1);
  });

  it('rejects quiz answers referencing unknown part keys', () => {
    const result = CellContentSchema.safeParse({
      id: 'vi-khuan',
      ten: 'Vi khuẩn',
      loai_nhan: 'nhan_so',
      hinh_dang: 'capsule',
      gioi_thieu: 'Vi khuẩn là tế bào nhân sơ.',
      bo_phan: [
        {
          key: 'thanh',
          ten: 'Thành tế bào',
          nhom: 'chinh',
          chuan: 'Giữ hình dạng ổn định cho tế bào.',
          mau: '#8d949b',
          model: { type: 'shell', r: 1.1 },
          neo: [-2.9, 0.85, 0],
        },
      ],
      do_vui: [{ hoi: 'Câu hỏi lỗi?', dap_an: 'khong_ton_tai' }],
    });

    expect(result.success).toBe(false);
  });

  it('validates a DrawingResult payload', () => {
    const parsed = DrawingResultSchema.parse({
      loai: 'vi_khuan',
      hinh_dang: 'que',
      huong: 0,
      bo_phan: [
        {
          key: 'nhan',
          vi_tri: { x: 0.5, y: 0.5 },
          kich_thuoc: 0.3,
          hs_ghi: 'Vùng nhân',
          chu_thich_dung: true,
        },
      ],
      thieu: ['thanh'],
      sai: [],
      tot: ['Vẽ rõ vùng nhân'],
      gop_y: ['Bổ sung thành tế bào'],
    });

    expect(parsed.loai).toBe('vi_khuan');
  });
});
