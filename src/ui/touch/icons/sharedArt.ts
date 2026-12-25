import type { Color } from "../../../types/color";
import type { IconArt } from "../../../types/touch";
import { hex } from "../../../utils/color";
import { ICON_WHITE } from "./iconArt";

export const ATTACK: IconArt = {
  rows: [
    ".......WW",
    "......WSW",
    ".....WSW.",
    "....WSW..",
    "...WSW...",
    "G.WSW....",
    ".GWW.....",
    ".GG......",
    "G..G.....",
  ],
  colors: { W: ICON_WHITE, S: hex("#c9c4ea"), G: hex("#e0ac48") },
};

export const HEAVY: IconArt = {
  rows: [
    "...WWWW..",
    "..WSSSSW.",
    "..WSSSSW.",
    "...WWWW..",
    "....GG...",
    "....GG...",
    "....GG...",
    "....GG...",
    "...GGGG..",
  ],
  colors: { W: ICON_WHITE, S: hex("#ffc86a"), G: hex("#9a6a3c") },
};

export const DODGE: IconArt = {
  rows: [
    "....W....",
    "....WW...",
    "VV..WWW..",
    "...VWWWW.",
    "VVVVWWWWW",
    "...VWWWW.",
    "VV..WWW..",
    "....WW...",
    "....W....",
  ],
  colors: { W: ICON_WHITE, V: hex("#b4a8ff") },
};

export const JUMP: IconArt = {
  rows: ["....W....", "...WWW...", "..WW.WW..", ".WW...WW.", "....M....", "...MMM...", "..MM.MM..", ".MM...MM."],
  colors: { W: ICON_WHITE, M: hex("#9a94c4") },
};

export const SKILL: IconArt = {
  rows: ["....W....", "...WCW...", "..WCCCW..", "WWCCWCCWW", "..WCCCW..", "...WCW...", "....W....", "........."],
  colors: { W: ICON_WHITE, C: hex("#7fe3ff") },
};

export const BURST: IconArt = {
  rows: [
    "....W....",
    ".K..P..K.",
    "...PWP...",
    "..PWWWP..",
    "WPPWWWPPW",
    "..PWWWP..",
    "...PWP...",
    ".K..P..K.",
    "....W....",
  ],
  colors: { W: ICON_WHITE, P: hex("#ff7ae0"), K: hex("#ffc8f2") },
};

export const coreArt = (accent: Color): IconArt => ({
  rows: ["...WWW...", "..WAAAW..", ".WAAWAAW.", "WAAWWWAAW", ".WAAWAAW.", "..WAAAW..", "...WWW..."],
  colors: { W: ICON_WHITE, A: accent },
});
