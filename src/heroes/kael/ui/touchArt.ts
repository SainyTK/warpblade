import type { IconArt } from "../../../types/heroModule";
import type { TouchButtonAction } from "../../../types/touch";
import { cycleArt } from "../../../ui/touch/icons/cycleArt";
import { ICON_WHITE } from "../../../ui/touch/icons/iconArt";
import { DODGE, JUMP, NOVA } from "../../../ui/touch/icons/sharedArt";
import { hex } from "../../../utils/color";
import { ABILITY_COLOR } from "../constants/spells";
import type { KaelAbility } from "../types/spell";

const SWORD: IconArt = {
  rows: [
    "............W",
    "...........WC",
    "..........WC.",
    ".........WC..",
    "........WC...",
    ".......WC....",
    "...B..WC.....",
    "....BWC......",
    ".....B.......",
    "....G.B......",
    "...G...B.....",
    "..G..........",
    ".P...........",
  ],
  colors: { W: ICON_WHITE, C: hex("#7fe3ff"), B: hex("#e0ac48"), G: hex("#7a5236"), P: hex("#ffd27a") },
};

/** Kael's guard: the crystal blade held level across, a blow's spark bursting off its edge */
const GUARD: IconArt = {
  rows: [
    ".........",
    ".........",
    "..S.S....",
    "...W.....",
    "..S.S.B..",
    "WWWWWWBGP",
    "CCCCC.B..",
    ".........",
    ".........",
  ],
  colors: {
    W: ICON_WHITE,
    C: hex("#7fe3ff"),
    B: hex("#e0ac48"),
    G: hex("#7a5236"),
    P: hex("#ffd27a"),
    S: hex("#ffd76b"),
  },
};

const SPELLS: Record<KaelAbility, IconArt> = {
  lance: {
    rows: [
      ".........",
      "....C....",
      ".....CC..",
      "......CW.",
      "WWWWWWCWW",
      "......CW.",
      ".....CC..",
      "....C....",
      ".........",
    ],
    colors: { W: ICON_WHITE, C: hex("#7fe3ff") },
  },
  burst: {
    rows: [
      "....W....",
      ".C..C..C.",
      "..C...C..",
      ".........",
      "WC..W..CW",
      ".........",
      "..C...C..",
      ".C..C..C.",
      "....W....",
    ],
    colors: { W: ICON_WHITE, C: hex("#a8ecff") },
  },
  fire: {
    rows: [
      "....F....",
      "...FF....",
      "...FOF.F.",
      "..FOOFFF.",
      ".FOYYOOF.",
      ".FOYWYOF.",
      "FOYWWWYOF",
      ".FOYWYOF.",
      "..FFOFF..",
    ],
    colors: { F: hex("#f2561d"), O: hex("#ff8a2a"), Y: hex("#ffe26b"), W: hex("#fff3a6") },
  },
  ice: {
    rows: [
      "....W....",
      ".W..C..W.",
      "..W.C.W..",
      "...CCC...",
      "WCCCWCCCW",
      "...CCC...",
      "..W.C.W..",
      ".W..C..W.",
      "....W....",
    ],
    colors: { W: ICON_WHITE, C: hex("#8fd3f2") },
  },
  volt: {
    rows: [
      "....WWW..",
      "...WYY...",
      "..WYY....",
      ".WYYYYYY.",
      "....YYV..",
      "...YYV...",
      "..YYV....",
      "..YV.....",
      ".V.......",
    ],
    colors: { W: ICON_WHITE, Y: hex("#a9c8ff"), V: hex("#6f8bff") },
  },
};

/** Kael's button art, per action and selected ability */
export function kaelArt(action: TouchButtonAction, ability: KaelAbility): IconArt {
  switch (action) {
    case "attack":
      return SWORD;
    case "up":
      return JUMP;
    case "dash":
      return DODGE;
    case "guard":
      return GUARD;
    case "cast":
      return SPELLS[ability];
    case "cycle":
      return cycleArt(ABILITY_COLOR[ability]);
    case "ultimate":
      return NOVA;
  }
}
