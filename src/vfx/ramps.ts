import type { VfxRamp } from "../types/stageView";
import { hex } from "../utils/color";

export const ramp = (core: string, light: string, mid: string, edge: string): VfxRamp => [
  hex(core),
  hex(light),
  hex(mid),
  hex(edge),
];

export const RAMPS = {
  steel: ramp("#ffffff", "#dfe9f7", "#8fa3c4", "#3a4668"),
  crystal: ramp("#ffffff", "#bdf3ff", "#45bff0", "#1c4fa8"),
  gold: ramp("#fffbe6", "#ffe48a", "#f0a72e", "#8a4310"),
  crimson: ramp("#fff1ee", "#ff9c8f", "#e23a4a", "#6d1030"),
  rose: ramp("#fff5f8", "#ffb8d2", "#ee4f8d", "#7a1450"),
  violet: ramp("#fbf3ff", "#dcb0ff", "#9a4df0", "#3d1a86"),
  magenta: ramp("#fff2fd", "#ff9cf0", "#e234c8", "#6c1282"),
  jade: ramp("#f3fff8", "#a8f5cf", "#2fbf8a", "#0d5a55"),
  amber: ramp("#fffaf0", "#ffd49a", "#f2852c", "#7c2c12"),
  blood: ramp("#fff0ea", "#ff8a70", "#c81e2c", "#4c0a1c"),
  dusk: ramp("#f6f0ff", "#b9a4ff", "#5b3fd0", "#1d1450"),
  dawn: ramp("#fffdf0", "#fff0ae", "#f5c04a", "#9a5a1c"),
  storm: ramp("#ffffff", "#d6e2ff", "#6c86ff", "#2a2a96"),
  petal: ramp("#ffffff", "#ffdbe9", "#f590bb", "#8f3a72"),
  sand: ramp("#fffcef", "#f8dfa6", "#d49a4a", "#74441d"),
  powder: ramp("#fffdf0", "#ffdf7a", "#ff8f2e", "#7a2416"),
  smoke: ramp("#eef0f4", "#b9bfcb", "#7b8294", "#3c4152"),
  danger: ramp("#fff4f0", "#ff9a80", "#ff3b3b", "#7a0a22"),
} satisfies Record<string, VfxRamp>;
