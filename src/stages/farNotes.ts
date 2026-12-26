import type { EnemyType } from "../types/enemy";
import { CRATER_NOTES } from "./crater/foes/notes";
import { DUNES_NOTES } from "./dunes/foes/notes";
import { FIRSTRIFT_NOTES } from "./firstrift/foes/notes";
import { HIVE_NOTES } from "./hive/foes/notes";
import { LANTERN_NOTES } from "./lantern/foes/notes";
import { MERIDIAN_NOTES } from "./meridian/foes/notes";
import { MIRRORMERE_NOTES } from "./mirrormere/foes/notes";
import { ORCHARD_NOTES } from "./orchard/foes/notes";
import { SUNKEN_NOTES } from "./sunken/foes/notes";
import { THEATRE_NOTES } from "./theatre/foes/notes";

export const FAR_NOTES: Readonly<Partial<Record<EnemyType, string>>> = {
  ...DUNES_NOTES,
  ...SUNKEN_NOTES,
  ...LANTERN_NOTES,
  ...HIVE_NOTES,
  ...ORCHARD_NOTES,
  ...MERIDIAN_NOTES,
  ...THEATRE_NOTES,
  ...CRATER_NOTES,
  ...MIRRORMERE_NOTES,
  ...FIRSTRIFT_NOTES,
};
