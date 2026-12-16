import { z } from 'zod';

export const PartGroupSchema = z.enum(['chinh', 'mot_so', 'mo_rong']);

export const PartModelSchema = z
  .object({
    type: z.string().min(1),
  })
  .passthrough();

export const CellPartSchema = z.object({
  key: z.string().min(1),
  ten: z.string().min(1),
  ten_khac: z.array(z.string()).default([]),
  nhom: PartGroupSchema,
  chuan: z.string().min(1),
  hs_mau: z.string().optional(),
  mau: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  model: PartModelSchema,
  neo: z.tuple([z.number(), z.number(), z.number()]),
});

export const QuizQuestionSchema = z.object({
  hoi: z.string().min(1),
  dap_an: z.string().min(1),
});

export const CellContentSchema = z
  .object({
    id: z.enum(['vi-khuan', 'dong-vat', 'thuc-vat', 'nam-dam']),
    ten: z.string().min(1),
    loai_nhan: z.enum(['nhan_so', 'nhan_thuc']),
    hinh_dang: z.enum(['capsule', 'sphere', 'box', 'mushroom']),
    gioi_thieu: z.string().min(1),
    bo_phan: z.array(CellPartSchema).min(1),
    do_vui: z.array(QuizQuestionSchema).min(1),
  })
  .refine(
    (cell) => {
      const keys = new Set(cell.bo_phan.map((p) => p.key));
      return cell.do_vui.every((q) => keys.has(q.dap_an));
    },
    { message: 'Mọi đáp án đố vui phải khớp với key trong bo_phan' },
  );

export type PartGroup = z.infer<typeof PartGroupSchema>;
export type CellPart = z.infer<typeof CellPartSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type CellContent = z.infer<typeof CellContentSchema>;
