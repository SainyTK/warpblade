import { type HeroColors, PAL } from "../../../../constants/palette";
import { hex, ramp, WHITE } from "../../../../utils/color";
import { CERISE_COLORS } from "../colors";

/**
 * The Rose Warden's colours over Cerise's: a deep crimson coat, a black plum lining, gold buttons, cuffs and fittings.
 * Her hair, eyes, gloves, breeches, boots and blade stay hers.
 */
export const WARDEN_COLORS: HeroColors = {
  ...CERISE_COLORS,
  coatLight: hex("#e8506e"),
  coat: hex("#b52a4a"),
  coatDark: hex("#7c1834"),
  coatDeep: hex("#4a0d22"),
  scarfLight: hex("#6a3a5e"),
  scarf: hex("#3e1c38"),
  scarfDark: hex("#22101f"),
  trimLight: hex("#fff0b8"),
  trim: hex("#e0b85a"),
  trimDark: hex("#9a7430"),
};

/** the Warden's light, dark to bright: her thrust streaks, rings, afterimages and the warp line */
export const WARDEN_RAMP = ramp(["#3a0a1c", "#7c1834", "#b52a4a", "#e8506e", "#ff9cba", "#ffd8e6", "#ffffff"]);
export const WARDEN_GLOW = hex("#e8506e");
export const WARDEN_SPARKS = [WHITE, hex("#ffd8e6"), hex("#e8506e"), hex("#7c1834")];

/** the briar: its stem, the stem's lit side, the tips of its thorns and the glint on each tip */
export const BRIAR = {
  stem: hex("#2f5a2c"),
  light: hex("#4f8a3e"),
  tip: WARDEN_RAMP[4],
  glint: WARDEN_RAMP[5],
} as const;

/** the petals and splinters of a thorn bursting */
export const BLOOM_FLECKS = [hex("#e8506e"), hex("#ff9cba"), BRIAR.light];

export const THORN_OUTLINE = PAL.shadow[0];
