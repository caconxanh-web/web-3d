import { buildBoxShell } from './box-cell';
import { buildCapsuleShell, type BuiltPart, type PartBuilderContext } from './capsule';
import { buildCentrosome } from './centrosome';
import { buildChloroplast } from './chloroplast';
import { buildER } from './er';
import { buildFlagellum } from './flagellum';
import { buildGolgi } from './golgi';
import { buildGranule } from './granule';
import { buildLysosome } from './lysosome';
import { buildMesosome } from './mesosome';
import { buildMitochondria } from './mitochondria';
import {
  buildMushroomCap,
  buildMushroomGills,
  buildMushroomMycelium,
  buildMushroomRing,
  buildMushroomStem,
} from './mushroom';
import { buildNucleoid } from './nucleoid';
import { buildNucleolus, buildNucleus } from './nucleus';
import { buildPili } from './pili';
import { buildPlasmid } from './plasmid';
import { buildRibosomes } from './ribosomes';
import { buildSphereShell } from './sphere-cell';
import { buildCentralVacuole, buildSmallVacuoles } from './vacuole';

export type PartBuilder = (ctx: PartBuilderContext) => BuiltPart;

export const PART_BUILDERS: Record<string, PartBuilder> = {
  'capsule-shell': buildCapsuleShell,
  'sphere-shell': buildSphereShell,
  'box-shell': buildBoxShell,
  nucleoid: buildNucleoid,
  nucleus: buildNucleus,
  nucleolus: buildNucleolus,
  plasmid: buildPlasmid,
  ribosomes: buildRibosomes,
  granule: buildGranule,
  mesosome: buildMesosome,
  flagellum: buildFlagellum,
  pili: buildPili,
  mitochondria: buildMitochondria,
  chloroplast: buildChloroplast,
  'central-vacuole': buildCentralVacuole,
  'small-vacuoles': buildSmallVacuoles,
  er: buildER,
  golgi: buildGolgi,
  lysosome: buildLysosome,
  centrosome: buildCentrosome,
  'mushroom-cap': buildMushroomCap,
  'mushroom-gills': buildMushroomGills,
  'mushroom-ring': buildMushroomRing,
  'mushroom-stem': buildMushroomStem,
  'mushroom-mycelium': buildMushroomMycelium,
};
