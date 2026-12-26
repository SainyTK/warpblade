import type { EnemyKind } from "../game/enemies/kinds/kind";
import type { FarFoeType } from "../types/enemy";
import { CRATER_KINDS } from "./crater/foes";
import { DUNES_KINDS } from "./dunes/foes";
import { FIRSTRIFT_KINDS } from "./firstrift/foes";
import { HIVE_KINDS } from "./hive/foes";
import { LANTERN_KINDS } from "./lantern/foes";
import { MERIDIAN_KINDS } from "./meridian/foes";
import { MIRRORMERE_KINDS } from "./mirrormere/foes";
import { ORCHARD_KINDS } from "./orchard/foes";
import { SUNKEN_KINDS } from "./sunken/foes";
import { THEATRE_KINDS } from "./theatre/foes";

export const FAR_KINDS: Record<FarFoeType, EnemyKind> = {
  ...SUNKEN_KINDS,
  ...LANTERN_KINDS,
  ...DUNES_KINDS,
  ...ORCHARD_KINDS,
  ...MERIDIAN_KINDS,
  ...THEATRE_KINDS,
  ...CRATER_KINDS,
  ...MIRRORMERE_KINDS,
  ...HIVE_KINDS,
  ...FIRSTRIFT_KINDS,
};
