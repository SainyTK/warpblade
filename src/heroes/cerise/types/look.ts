import type { HeroColors } from "../../../constants/palette";

/** a material in the hero's colours: its fill, its lit edge and its shade */
export type Material = readonly [keyof HeroColors, keyof HeroColors, keyof HeroColors];
