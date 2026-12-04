import type { Color } from "../../../types/color";
import type { IconArt } from "../../../types/heroModule";
import { ICON_WHITE } from "./iconArt";

const CYCLE_ROWS = [
  "...WWW...",
  "..W...W..",
  ".W....WWW",
  "...CCC.W.",
  "...CCC...",
  ".W.CCC...",
  "WWW....W.",
  "..W...W..",
  "...WWW...",
];

/** the switch button for every hero: two arrows chasing round a ring, the selected ability's colour at the centre */
export const cycleArt = (core: Color): IconArt => ({ rows: CYCLE_ROWS, colors: { W: ICON_WHITE, C: core } });
