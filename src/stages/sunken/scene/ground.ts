import { GROUND } from "../../../constants/stage";
import type { GroundPaint } from "../../../scene/grounds";
import { hex, mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { wrapPlateX } from "../../../utils/plateWrap";

const FRIEZE = { from: 2, rows: 7, shell: 8 } as const;
const SLAB = { from: 11, wide: 40, tall: 7 } as const;
const SAND = { color: hex("#8a8464"), wave: 0.045, deep: 2.4 } as const;
const CORAL_TILE = hex("#7a4a58");
const CRACKED = 0.72;

const shellDistance = (x: number, row: number, center: number): number =>
  Math.hypot(x - center, (row - FRIEZE.from - FRIEZE.rows) * 1.05);

export const courtMosaic: GroundPaint = (wx, y, P) => {
  const x = wrapPlateX(wx);
  const row = y - GROUND;
  if (row === 0) {
    return P.groundLip;
  }
  if (row === 1) {
    return P.groundEdge;
  }
  if (row < FRIEZE.from + FRIEZE.rows) {
    const shell = Math.floor(x / FRIEZE.shell);
    const center = shell * FRIEZE.shell + (FRIEZE.shell - 1) / 2;
    const far = shellDistance(x, row, center);
    if (far > FRIEZE.rows - 0.6) {
      return P.mortar;
    }
    if (far > FRIEZE.rows - 1.7) {
      return P.stoneTop;
    }
    const rib = Math.abs(x - center) < 0.6 || Math.floor(far) % 2 === 0;
    const tile = shell % 4 === 1 ? CORAL_TILE : P.stone;
    return scale(tile, (rib ? 1.12 : 0.86) * (0.95 + grain(shell, row) * 0.1));
  }
  if (row === FRIEZE.from + FRIEZE.rows) {
    return P.mortar;
  }
  if (row === FRIEZE.from + FRIEZE.rows + 1) {
    return P.stoneTop;
  }
  const drift = SAND.deep * (Math.sin(x * SAND.wave) + Math.sin(x * SAND.wave * 2.7 + 1));
  if (row - SLAB.from < drift) {
    return scale(SAND.color, 0.62 + grain(x, row) * 0.16);
  }
  const course = Math.floor((row - SLAB.from) / SLAB.tall);
  const shifted = x + (course % 2) * (SLAB.wide / 2);
  const slab = Math.floor(shifted / SLAB.wide);
  const u = shifted % SLAB.wide;
  const v = (row - SLAB.from) % SLAB.tall;
  if (u === 0 || v === SLAB.tall - 1) {
    return P.mortar;
  }
  if (v === 0) {
    return mix(P.stone, P.stoneTop, 0.6);
  }
  const crack = 8 + grain(slab, course + 5) * 22 + Math.sin(v * 1.7 + slab) * 2;
  if (grain(slab, course) > CRACKED && Math.abs(u - crack) < 0.8) {
    return P.mortar;
  }
  return scale(P.stone, 1 - row * 0.012 + (grain(slab, course + 9) - 0.5) * 0.14 + (grain(x, row) - 0.5) * 0.05);
};
