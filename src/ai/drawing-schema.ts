import { z } from 'zod';

export const DrawingPartSchema = z.object({
  key: z.string().min(1),
  vi_tri: z.object({
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
  }),
  kich_thuoc: z.number().min(0).max(1),
  hs_ghi: z.string(),
  chu_thich_dung: z.boolean(),
});

export const DrawingResultSchema = z.object({
  loai: z.enum(['vi_khuan', 'dong_vat', 'thuc_vat', 'khac']),
  hinh_dang: z.enum(['que', 'tron', 'bau_duc', 'goc_canh', 'khac']),
  huong: z.number(),
  bo_phan: z.array(DrawingPartSchema),
  thieu: z.array(z.string()),
  sai: z.array(
    z.object({
      key: z.string(),
      ly_do: z.string(),
    }),
  ),
  tot: z.array(z.string()),
  gop_y: z.array(z.string()),
});

export type DrawingPart = z.infer<typeof DrawingPartSchema>;
export type DrawingResult = z.infer<typeof DrawingResultSchema>;
