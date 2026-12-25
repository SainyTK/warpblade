import type { Color } from "../types/color";
import type { IconArt } from "../types/touch";

const WHITE = 0xffffff;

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
  colors: { W: WHITE, S: 0xc9c4ea, G: 0xe0ac48 },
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
  colors: { W: WHITE, S: 0xffc86a, G: 0x9a6a3c },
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
  colors: { W: WHITE, V: 0xb4a8ff },
};

export const JUMP: IconArt = {
  rows: ["....W....", "...WWW...", "..WW.WW..", ".WW...WW.", "....M....", "...MMM...", "..MM.MM..", ".MM...MM."],
  colors: { W: WHITE, M: 0x9a94c4 },
};

export const SKILL: IconArt = {
  rows: ["....W....", "...WCW...", "..WCCCW..", "WWCCWCCWW", "..WCCCW..", "...WCW...", "....W....", "........."],
  colors: { W: WHITE, C: 0x7af0b0 },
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
  colors: { W: WHITE, P: 0xff7ae0, K: 0xffc8f2 },
};

export const coreArt = (accent: Color): IconArt => ({
  rows: ["...WWW...", "..WAAAW..", ".WAAWAAW.", "WAAWWWAAW", ".WAAWAAW.", "..WAAAW..", "...WWW..."],
  colors: { W: WHITE, A: accent },
});

export const REST: IconArt = {
  rows: [".RR.RR.", "RWRRRRR", "RRRRRRR", "RRRRRRR", ".RRRRR.", "..RRR..", "...R..."],
  colors: { W: WHITE, R: 0x5ee08a },
};
