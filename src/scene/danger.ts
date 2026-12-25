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
const WHITE_SUM = 765;
const FLOOR_FROM = GROUND * RES * PLATE_FW;

export function tintForDanger(pixels: Uint32Array, danger: DangerTint, k: number): void {
  const tr = cr(danger.color);
  const tg = cg(danger.color);
  const tb = cb(danger.color);
  const mean = (tr + tg + tb) / 3;
  const most = Math.max(tr, tg, tb);
  for (let i = 0; i < pixels.length; i++) {
    const c = pixels[i];
    if (!c) continue;
    const m = danger.most * k * (i >= FLOOR_FROM ? FLOOR_SHARE : 1);
    const bright = (cr(c) + cg(c) + cb(c)) / WHITE_SUM;
    const share = m / (mean + (most - mean) * bright);
    pixels[i] = rgb(
      cr(c) * (1 - m + share * tr) + tr * LIFT * m,
      cg(c) * (1 - m + share * tg) + tg * LIFT * m,
      cb(c) * (1 - m + share * tb) + tb * LIFT * m,
    );
  }
}
