import { ATTACK, BURST, coreArt, DODGE, HEAVY, JUMP, SKILL } from "../constants/buttonArt";
import type { TechniqueMove } from "../types/form";
import type { IconArt } from "../types/touch";
import { hex } from "../utils/color";
import { pixelIconUrl } from "./pixelIconUrl";

const GLYPHS: Readonly<Record<Exclude<TechniqueMove, "core" | "all">, IconArt>> = {
  light: ATTACK,
  heavy: HEAVY,
  evade: DODGE,
  skill: SKILL,
  burst: BURST,
  air: ATTACK,
  jump: JUMP,
};

export function buttonGlyphUrl(move: TechniqueMove, accent: string): string {
  if (move === "core" || move === "all") {
    const art = coreArt(hex(accent));
    return pixelIconUrl(`glyph:${move}:${accent}`, art.rows, art.colors);
  }
  const art = GLYPHS[move];
  return pixelIconUrl(`glyph:${move}`, art.rows, art.colors);
}
