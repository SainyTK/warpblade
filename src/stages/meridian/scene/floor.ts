import { GROUND } from "../../../constants/stage";
import type { GroundPaint } from "../../../scene/grounds";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";
import { wrapPlateX } from "../../../utils/plateWrap";

const PLATE = { wide: 32, deep: 8 } as const;
const PIT = { from: 9, gap: 64, teeth: 16 } as const;
const WHEELS = [
  { at: 18, row: 27, radius: 15 },
  { at: 46, row: 29, radius: 13 },
] as const;

function wheelShade(x: number, row: number): number {
  for (const { at, row: middle, radius } of WHEELS) {
    const [dx, dy] = [(x % PIT.gap) - at, row - middle];
    const far = Math.hypot(dx, dy);
    const tooth = Math.sin((Math.atan2(dy, dx) / TAU) * PIT.teeth * TAU) > 0 ? 2 : 0;
    if (far < radius + tooth) {
      return far > radius - 1 ? 1 : far > radius - 5 ? 0.62 : far > radius - 6 ? 0.3 : 0.42;
    }
  }
  return 0;
}

export const brassPlates: GroundPaint = (wx, y, P) => {
  const x = wrapPlateX(wx);
  const row = y - GROUND;
  if (row === 0) {
    return P.groundLip;
  }
  if (row === 1) {
    return P.groundEdge;
  }
  const plate = Math.floor(x / PLATE.wide);
  const u = x % PLATE.wide;
  if (row < PLATE.deep) {
    if (u === 0) {
      return P.mortar;
    }
    const rivet = (u === 3 || u === PLATE.wide - 3) && (row === 3 || row === 6);
    if (rivet) {
      return P.groundEdge;
    }
    return scale(P.stoneTop, 0.86 + grain(plate, 5) * 0.2 - row * 0.02 + (grain(x >> 1, row) - 0.5) * 0.08);
  }
  if (row < PIT.from) {
    return P.mortar;
  }
  const wheel = wheelShade(x, row);
  if (wheel > 0) {
    return mix(P.mortar, P.stoneTop, wheel);
  }
  return scale(P.mortar, 0.9 + grain(x >> 2, row >> 2) * 0.2);
};
