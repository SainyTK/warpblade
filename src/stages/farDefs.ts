import type { EnemyDef } from "../constants/enemies";
import type { FarFoeType } from "../types/enemy";
import { CRATER_DEFS } from "./crater/foes/defs";
import { DUNES_DEFS } from "./dunes/foes/defs";
import { FIRSTRIFT_DEFS } from "./firstrift/foes/defs";
import { HIVE_DEFS } from "./hive/foes/defs";
import { LANTERN_DEFS } from "./lantern/foes/defs";
import { MERIDIAN_DEFS } from "./meridian/foes/defs";
import { MIRRORMERE_DEFS } from "./mirrormere/foes/defs";
import { ORCHARD_DEFS } from "./orchard/foes/defs";
import { SUNKEN_DEFS } from "./sunken/foes/defs";
import { THEATRE_DEFS } from "./theatre/foes/defs";

export const FAR_DEFS: Record<FarFoeType, EnemyDef> = {
  ...SUNKEN_DEFS,
  ...LANTERN_DEFS,
  ...DUNES_DEFS,
  ...ORCHARD_DEFS,
  ...MERIDIAN_DEFS,
  ...THEATRE_DEFS,
  ...CRATER_DEFS,
  ...MIRRORMERE_DEFS,
  ...HIVE_DEFS,
  ...FIRSTRIFT_DEFS,
};
