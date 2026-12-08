import { buildCapsuleShell, type BuiltPart, type PartBuilderContext } from './capsule';
import { buildFlagellum } from './flagellum';
import { buildGranule } from './granule';
import { buildMesosome } from './mesosome';
import { buildNucleoid } from './nucleoid';
import { buildPili } from './pili';
import { buildPlasmid } from './plasmid';
import { buildRibosomes } from './ribosomes';

export type PartBuilder = (ctx: PartBuilderContext) => BuiltPart;

export const PART_BUILDERS: Record<string, PartBuilder> = {
  'capsule-shell': buildCapsuleShell,
  nucleoid: buildNucleoid,
  plasmid: buildPlasmid,
  ribosomes: buildRibosomes,
  granule: buildGranule,
  mesosome: buildMesosome,
  flagellum: buildFlagellum,
  pili: buildPili,
};
