import type { Color } from "../../types/color";
import { mix, scale } from "../../utils/color";
import { grain } from "../../utils/grain";
import type { Cutout, Ink } from "../cutout";
import type { ScenePalette } from "../eras/sceneDef";

export const LEDGE_DEEP = 9;
const BLOCK = 12;

export interface LedgeSite {
  x0: number;
  x1: number;
  y: number;
  seed: number;
}

export type LedgePaint = (c: Cutout, at: LedgeSite, P: ScenePalette) => void;

export function blockInk(at: LedgeSite, stone: Color, mortar: Color, wide = BLOCK): Ink {
  return (x, y) => {
    const u = (x - at.x0) % wide;
    const v = y - at.y;
    if (u < 0.5) return mortar;
    if (u < 1) return mix(stone, mortar, 0.35);
    const block = Math.floor((x - at.x0) / wide);
    const shade = 1.08 - (v / LEDGE_DEEP) * 0.26;
    const tone = 0.93 + grain(block + at.seed, 3) * 0.12 + grain(Math.floor(x * 2), Math.floor(y * 2)) * 0.06;
    return scale(stone, (u > wide - 1 ? 1.12 : 1) * shade * tone);
  };
}

export function ledgeLip(c: Cutout, at: LedgeSite, P: ScenePalette): void {
  c.box(at.x0 - 1, at.y, at.x1 + 1, at.y + 1, P.slabLip);
  c.box(at.x0 - 1, at.y + 1, at.x1 + 1, at.y + 2, P.slabEdge);
  c.box(at.x0 - 1, at.y + 2, at.x1 + 1, at.y + 2.5, P.slabUnder);
}

export const stoneLedge: LedgePaint = (c, at, P) => {
  c.box(at.x0, at.y, at.x1, at.y + LEDGE_DEEP, blockInk(at, P.slab, P.mortar));
  c.box(at.x0, at.y + LEDGE_DEEP - 1, at.x1, at.y + LEDGE_DEEP, P.slabUnder);
  ledgeLip(c, at, P);
};
