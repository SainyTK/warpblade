import { DEPTH, PLATE_FW } from "../../../constants/depth";
import { FH, GROUND, RES } from "../../../constants/stage";
import { bayerAt } from "../../../engine/frame";
import type { PlatePaint } from "../../../scene/platePaint";
import type { Color } from "../../../types/color";
import { hex, mix, ramp, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";

const TOP = GROUND * RES;
const GRASS = ramp(["#dcf6cc", "#94c890", "#5c9468", "#345c46"]);
const SOIL = ramp(["#25382e", "#1d2d27", "#172421", "#111b1a", "#0c1414"]);
const BONE = ramp(["#3c4438", "#6c7460", "#a4a888", "#d4d4b0"]);
const HOLLOW = hex("#0a100e");
const PEBBLE = hex("#3c5446");
const TURF = 5;
const STRATUM = 9;
const SPINES = [
  { row: 15, cycles: 3, phase: 0.4, swing: 5 },
  { row: 34, cycles: 4, phase: 2.6, swing: 6 },
] as const;
const STRETCH = 126;
const BURIED = 0.45;
const VERTEBRA = { long: 9, tall: 3 } as const;
const SKULLS = [
  [112, 26],
  [318, 38],
  [497, 24],
  [706, 37],
  [884, 27],
  [1090, 35],
  [1218, 22],
] as const;
const SKULL = { rx: 7, ry: 6 } as const;

const wave = (ix: number, cycles: number, phase: number): number => Math.sin((ix / PLATE_FW) * TAU * cycles + phase);
const around = (ix: number): number => ((ix % PLATE_FW) + PLATE_FW) % PLATE_FW;

function turfAt(ix: number, row: number): Color | null {
  const deep = TURF + (grain(ix >> 1, 3) - 0.5) * 5 + wave(ix, 31, 0) * 1.2;
  if (row >= deep) {
    return null;
  }
  if (row === 0) {
    return grain(ix, 5) > 0.55 ? GRASS[0] : GRASS[1];
  }
  return grain(ix, row >> 1) > 0.5 ? GRASS[Math.min(3, 1 + (row >> 1))] : GRASS[3];
}

function spineAt(ix: number, row: number): Color | null {
  for (const s of SPINES) {
    const stretch = Math.floor((ix + s.row * 9) / STRETCH);
    if (grain(stretch, s.row) < BURIED) {
      continue;
    }
    const middle = s.row + wave(ix, s.cycles, s.phase) * s.swing;
    const off = row - middle;
    const along = ix % VERTEBRA.long;
    const knob = along < VERTEBRA.long - 2;
    const reach = knob ? VERTEBRA.tall : 1;
    if (Math.abs(off) <= reach) {
      return off < -reach + 1.2 ? BONE[2] : off > reach - 1.2 ? BONE[0] : BONE[1];
    }
    const rib = ix % (VERTEBRA.long * 3);
    if (rib < 2 && off > 0 && off < 9) {
      return BONE[off < 5 ? 1 : 0];
    }
  }
  return null;
}

function soilAt(ix: number, row: number): Color {
  const layer = (row + wave(ix, 6, 0.8) * 2 + wave(ix, 17, 2) * 1.2) / STRATUM;
  const band = Math.min(SOIL.length - 1, Math.max(0, Math.floor(layer + bayerAt(ix, row) * 0.6)));
  const speck = grain(ix >> 1, row >> 1);
  return speck > 0.95 ? mix(SOIL[band], PEBBLE, 0.8) : scale(SOIL[band], 0.93 + grain(ix, row) * 0.14);
}

function paintSkull(paint: PlatePaint, x: number, row: number): void {
  for (let dy = -SKULL.ry; dy <= SKULL.ry + 3; dy++) {
    for (let dx = -SKULL.rx; dx <= SKULL.rx; dx++) {
      const jaw = dy > SKULL.ry - 2;
      const inside = jaw ? Math.abs(dx - 1) <= 4 : (dx / SKULL.rx) ** 2 + (dy / SKULL.ry) ** 2 <= 1;
      if (!inside) {
        continue;
      }
      const eye = Math.hypot(dx + 2, dy - 0.5) < 1.9 || Math.hypot(dx - 3.4, dy - 0.5) < 1.7;
      const tooth = jaw && dy > SKULL.ry && (dx + 9) % 2 === 0;
      const lit = dx - dy > 4 ? 3 : dx - dy > -3 ? 2 : 1;
      paint.put(around(x + dx), TOP + row + dy, eye || tooth ? HOLLOW : BONE[lit]);
    }
  }
}

export function paintGraveSoil(paint: PlatePaint): void {
  if (paint.upTo !== DEPTH.floor) {
    return;
  }
  for (let iy = TOP; iy < FH; iy++) {
    for (let ix = 0; ix < PLATE_FW; ix++) {
      const row = iy - TOP;
      paint.put(ix, iy, turfAt(ix, row) ?? spineAt(ix, row) ?? soilAt(ix, row));
    }
  }
  for (const [x, row] of SKULLS) {
    paintSkull(paint, x, row);
  }
}
