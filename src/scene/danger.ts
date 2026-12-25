import { PLATE_FW } from "../constants/depth";
import { GROUND, RES } from "../constants/stage";
import type { Color } from "../types/color";
import { cb, cg, cr, rgb } from "../utils/color";

export interface DangerTint {
  color: Color;
  most: number;
}

const FLOOR_SHARE = 0.4;
const LIFT = 0.05;
const FLOOR_FROM = GROUND * RES * PLATE_FW;

export function tintForDanger(pixels: Uint32Array, danger: DangerTint, k: number): void {
  const mean = (cr(danger.color) + cg(danger.color) + cb(danger.color)) / 3;
  for (let i = 0; i < pixels.length; i++) {
    const c = pixels[i];
    if (!c) continue;
    const m = danger.most * k * (i >= FLOOR_FROM ? FLOOR_SHARE : 1);
    pixels[i] = rgb(
      cr(c) * (1 - m + (m * cr(danger.color)) / mean) + cr(danger.color) * LIFT * m,
      cg(c) * (1 - m + (m * cg(danger.color)) / mean) + cg(danger.color) * LIFT * m,
      cb(c) * (1 - m + (m * cb(danger.color)) / mean) + cb(danger.color) * LIFT * m,
    );
  }
}
