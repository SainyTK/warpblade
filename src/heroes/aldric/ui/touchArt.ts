import type { IconArt } from "../../../types/heroModule";
import type { TouchButtonAction } from "../../../types/touch";
import { cycleArt } from "../../../ui/touch/icons/cycleArt";
import { ICON_WHITE } from "../../../ui/touch/icons/iconArt";
import { DODGE, JUMP } from "../../../ui/touch/icons/sharedArt";
import { hex } from "../../../utils/color";
import { ABILITY_TAB } from "../constants/abilities";
import type { AldricAbility } from "../types/state";

const GOLD = hex("#ffe08a");
const DEEP = hex("#c8962e");

/** the arming sword, point up and right, with its wide gold guard */
const SWORD: IconArt = {
  rows: [
    "............W",
    "...........WC",
    "..........WC.",
    ".........WC..",
    "........WC...",
    ".......WC....",
    "..B...WC.....",
    "...B.WC......",
    "....BB.......",
    "....GBB......",
    "...G...B.....",
    "..G..........",
    ".P...........",
  ],
  colors: { W: ICON_WHITE, C: hex("#c6d4ee"), B: GOLD, G: hex("#4e3828"), P: GOLD },
};

/** the kite shield face on, the rising sun on its upper half */
const SHIELD: IconArt = {
  rows: [
    ".BBBBBBB.",
    "BWWYYYWWB",
    "BWYYGYYWB",
    "BWWWWWWWB",
    "BWWWWWWWB",
    ".BWWWWWB.",
    "..BWWWB..",
    "...BWB...",
    "....B....",
  ],
  colors: { W: ICON_WHITE, B: GOLD, Y: DEEP, G: hex("#fff6dc") },
};

const ABILITY_ART: Record<AldricAbility, IconArt> = {
  rush: {
    rows: [
      ".........",
      "....BBBB.",
      "...BWWWWB",
      "WW.BWYYWB",
      "...BWWWWB",
      "WWW.BWWB.",
      "....BWWB.",
      "WW...BB..",
      ".........",
    ],
    colors: { W: ICON_WHITE, B: GOLD, Y: DEEP },
  },
  pillar: {
    rows: [
      "...YWY...",
      "...YWY...",
      "...YWY...",
      "...YWY...",
      "...YWY...",
      "...YWY...",
      "..YYWYY..",
      ".YYWWWYY.",
      "YYYYYYYYY",
    ],
    colors: { W: ICON_WHITE, Y: GOLD },
  },
  lance: {
    rows: [
      ".........",
      ".........",
      "......YY.",
      "Y.....YWY",
      "YYWWWWWWW",
      "Y.....YWY",
      "......YY.",
      ".........",
      ".........",
    ],
    colors: { W: ICON_WHITE, Y: GOLD },
  },
  mend: {
    rows: [
      "...GGG...",
      "...GWG...",
      "...GWG...",
      "GGGGWGGGG",
      "GWWWWWWWG",
      "GGGGWGGGG",
      "...GWG...",
      "...GWG...",
      "...GGG...",
    ],
    colors: { W: ICON_WHITE, G: hex("#9cf0a0") },
  },
  rally: {
    rows: [
      "..YYYYY..",
      ".Y.....Y.",
      "Y..OOO..Y",
      "Y.O...O.Y",
      "Y.O.W.O.Y",
      "Y.O...O.Y",
      "Y..OOO..Y",
      ".Y.....Y.",
      "..YYYYY..",
    ],
    colors: { W: ICON_WHITE, Y: GOLD, O: hex("#ffb870") },
  },
};

/** Sanctuary: the dome of light over the planted shield */
const DOME: IconArt = {
  rows: [
    ".............",
    "....YYYYY....",
    "..YY.....YY..",
    ".Y.........Y.",
    ".Y....B....Y.",
    "Y....BWB....Y",
    "Y....BWB....Y",
    "Y....BWB....Y",
    "Y.....B.....Y",
    "YYYYYYYYYYYYY",
    ".............",
    ".............",
    ".............",
  ],
  colors: { W: ICON_WHITE, Y: GOLD, B: DEEP },
};

/** Aldric's touch button faces, per action and selected ability */
export function aldricArt(action: TouchButtonAction, ability: AldricAbility): IconArt {
  switch (action) {
    case "attack":
      return SWORD;
    case "up":
      return JUMP;
    case "dash":
      return DODGE;
    case "guard":
      return SHIELD;
    case "cast":
      return ABILITY_ART[ability] ?? ABILITY_ART.rush;
    case "cycle":
      return cycleArt(hex(ABILITY_TAB[ability].tint));
    case "ultimate":
      return DOME;
  }
}
