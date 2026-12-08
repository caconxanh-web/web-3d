import dongVatRaw from './dong-vat.json';
import thucVatRaw from './thuc-vat.json';
import viKhuanRaw from './vi-khuan.json';
import { CellContentSchema, type CellContent } from './schema';

export type CellId = 'vi-khuan' | 'dong-vat' | 'thuc-vat';

const viKhuan = CellContentSchema.parse(viKhuanRaw);
const dongVat = CellContentSchema.parse(dongVatRaw);
const thucVat = CellContentSchema.parse(thucVatRaw);

const CONTENT_MAP: Record<CellId, CellContent> = {
  'vi-khuan': viKhuan,
  'dong-vat': dongVat,
  'thuc-vat': thucVat,
};

export function getCellContent(id: CellId): CellContent {
  return CONTENT_MAP[id];
}

export function getAllLoadedCells(): CellContent[] {
  return Object.values(CONTENT_MAP);
}
