import type { StageFights } from "../types/bossFight";
import { CRATER_FIGHTS } from "./crater/fights";
import { DUNES_FIGHTS } from "./dunes/fights";
import { FIRSTRIFT_FIGHTS } from "./firstrift/fights";
import { HIVE_FIGHTS } from "./hive/fights";
import { LANTERN_FIGHTS } from "./lantern/fights";
import { MERIDIAN_FIGHTS } from "./meridian/fights";
import { MIRRORMERE_FIGHTS } from "./mirrormere/fights";
import { ORCHARD_FIGHTS } from "./orchard/fights";
import { SUNKEN_FIGHTS } from "./sunken/fights";
import { THEATRE_FIGHTS } from "./theatre/fights";

export const FAR_FIGHTS: readonly StageFights[] = [
  SUNKEN_FIGHTS,
  LANTERN_FIGHTS,
  DUNES_FIGHTS,
  ORCHARD_FIGHTS,
  MERIDIAN_FIGHTS,
  THEATRE_FIGHTS,
  CRATER_FIGHTS,
  MIRRORMERE_FIGHTS,
  HIVE_FIGHTS,
  FIRSTRIFT_FIGHTS,
];
