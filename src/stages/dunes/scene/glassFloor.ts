import { DEPTH, PLATE_FW } from "../../../constants/depth";
import { FH, GROUND, RES } from "../../../constants/stage";
import { bayerAt } from "../../../engine/frame";
import type { PlatePaint } from "../../../scene/platePaint";
import type { Color } from "../../../types/color";
import { hex, mix, ramp, scale, WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";

const TOP = GROUND * RES;
const CRUST = ramp(["#fff3c4", "#f6c868", "#d0903c", "#a4682c", "#6e4424"]);
const LAKE = hex("#2f8c92");
const SAND = ramp(["#7c4c24", "#66391a", "#502a13", "#3c1e0e", "#2a150b"]);
const VEIN = hex("#e8b45c");
const CRACK = hex("#5a3214");
const CRUST_DEEP = 17;
const FACET = { wide: 40, clear: 0.6, cut: 15, lean: 1.1 } as const;
const STREAK = { gap: 58, lean: 1.5, wide: 5 } as const;
const STRATA = { deep: 7, waves: 5, rise: 3 } as const;
const GLASS_ROOTS = [
  { x: 70, long: 24, seed: 3 },
  { x: 236, long: 17, seed: 11 },
  { x: 410, long: 27, seed: 19 },
  { x: 575, long: 15, seed: 5 },
  { x: 742, long: 25, seed: 23 },
  { x: 930, long: 19, seed: 7 },
  { x: 1110, long: 26, seed: 13 },
] as const;

const wave = (ix: number, cycles: number, phase: number): number => Math.sin((ix / PLATE_FW) * TAU * cycles + phase);

const crustEnd = (ix: number): number => CRUST_DEEP + wave(ix, 7, 0.6) * 3 + wave(ix, 19, 2) * 1.6;

const around = (n: number, span: number): number => ((n % span) + span) % span;

function crustAt(ix: number, row: number): Color {
  if (row === 0) {
    return grain(ix >> 2, 3) > 0.82 ? WHITE : CRUST[0];
  }
  if (row === 1) {
    return mix(CRUST[0], CRUST[1], 0.5 + 0.4 * wave(ix, 40, 0));
  }
  if (row < 4) {
    return CRUST[1];
  }
  const cell = Math.floor(ix / FACET.wide);
  const seam = 2 + grain(cell, 9) * FACET.cut;
  const lean = (grain(cell, 21) - 0.5) * 2 * FACET.lean;
  const inCell = ix - cell * FACET.wide - seam - row * lean;
  if (inCell >= 0 && inCell < 1) {
    return CRACK;
  }
  if (inCell >= 1 && inCell < 2) {
    return CRUST[1];
  }
  const facet = inCell < 0 ? cell - 1 : cell;
  const depth = (row - 4) / (CRUST_DEEP - 4);
  const step = Math.min(3, 1 + Math.floor(depth * 2.4 + grain(facet, 7) * 0.9 + bayerAt(ix, row) * 0.5));
  const body = grain(facet, 5) > FACET.clear ? mix(CRUST[step], LAKE, 0.45) : CRUST[step];
  const streak = around(ix - row * STREAK.lean, STREAK.gap);
  return streak < STREAK.wide ? mix(body, CRUST[0], streak < 2 ? 0.5 : 0.24) : body;
}

function sandAt(ix: number, row: number): Color {
  const lift = wave(ix, STRATA.waves, 1.1) * STRATA.rise + wave(ix, 13, 0.3) * 1.2;
  const layer = (row + lift - CRUST_DEEP) / STRATA.deep;
  const band = Math.min(SAND.length - 1, Math.max(0, Math.floor(layer + bayerAt(ix, row) * 0.35)));
  const edge = layer - Math.floor(layer);
  const speck = grain(ix, row);
  if (edge < 0.16 && speck > 0.35) {
    return mix(SAND[band], VEIN, 0.16);
  }
  if (speck > 0.992) {
    return VEIN;
  }
  return scale(SAND[band], 0.94 + speck * 0.1);
}

function paintGlassRoot(paint: PlatePaint, root: (typeof GLASS_ROOTS)[number]): void {
  let x = root.x;
  for (let i = 0; i < root.long; i++) {
    const row = CRUST_DEEP - 2 + i;
    const wide = Math.max(1, Math.round(4 - (i / root.long) * 3));
    x += grain(i, root.seed) > 0.62 ? (grain(root.seed, i) > 0.5 ? 1 : -1) : 0;
    for (let u = -wide; u <= wide; u++) {
      const c = u === -wide ? CRUST[1] : u === wide ? CRUST[4] : u < 0 ? CRUST[2] : CRUST[3];
      paint.put(around(x + u, PLATE_FW), TOP + row, c);
    }
    if (i === Math.floor(root.long * 0.45)) {
      const side = grain(root.seed, 31) > 0.5 ? 1 : -1;
      for (let b = 1; b < 8; b++) {
        paint.put(around(x + side * (wide + b), PLATE_FW), TOP + row + b, CRUST[2]);
        paint.put(around(x + side * (wide + b) + 1, PLATE_FW), TOP + row + b, CRUST[4]);
      }
    }
  }
}

export function paintGlassFloor(paint: PlatePaint): void {
  if (paint.upTo !== DEPTH.floor) {
    return;
  }
  for (let iy = TOP; iy < FH; iy++) {
    for (let ix = 0; ix < PLATE_FW; ix++) {
      const row = iy - TOP;
      paint.put(ix, iy, row < crustEnd(ix) ? crustAt(ix, row) : sandAt(ix, row));
    }
  }
  for (const root of GLASS_ROOTS) {
    paintGlassRoot(paint, root);
  }
}
