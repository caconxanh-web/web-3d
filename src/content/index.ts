import dongVatRaw from './dong-vat.json';
import namDamRaw from './nam-dam.json';
import thucVatRaw from './thuc-vat.json';
import viKhuanRaw from './vi-khuan.json';
import { CellContentSchema, type CellContent } from './schema';

export type CellId = 'vi-khuan' | 'dong-vat' | 'thuc-vat' | 'nam-dam';

const viKhuan = CellContentSchema.parse(viKhuanRaw);
const dongVat = CellContentSchema.parse(dongVatRaw);
const thucVat = CellContentSchema.parse(thucVatRaw);
const namDam = CellContentSchema.parse(namDamRaw);

const CONTENT_MAP: Record<CellId, CellContent> = {
  'vi-khuan': viKhuan,
  'dong-vat': dongVat,
  'thuc-vat': thucVat,
  'nam-dam': namDam,
};

export function getCellContent(id: CellId): CellContent {
  return CONTENT_MAP[id];
}

export function getAllLoadedCells(): CellContent[] {
  return Object.values(CONTENT_MAP);
}
