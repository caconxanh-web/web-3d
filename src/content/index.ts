import viKhuanRaw from './vi-khuan.json';
import { CellContentSchema, type CellContent } from './schema';

export type CellId = 'vi-khuan' | 'dong-vat' | 'thuc-vat';

const viKhuan = CellContentSchema.parse(viKhuanRaw);

const CONTENT_MAP: Partial<Record<CellId, CellContent>> = {
  'vi-khuan': viKhuan,
};

export function getCellContent(id: CellId): CellContent | null {
  return CONTENT_MAP[id] ?? null;
}

export function getAllLoadedCells(): CellContent[] {
  return Object.values(CONTENT_MAP).filter((c): c is CellContent => c !== undefined);
}
