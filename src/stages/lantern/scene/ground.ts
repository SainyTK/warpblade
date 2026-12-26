import { GROUND } from "../../../constants/stage";
import type { GroundPaint } from "../../../scene/grounds";
import { hex, mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { wrapPlateX } from "../../../utils/plateWrap";

const CURB = { from: 2, rows: 4, wide: 26 } as const;
const COBBLE = { from: 7, tall: 6, wide: 11 } as const;
const LAMPLIGHT = hex("#f0944a");
const CONFETTI = [hex("#d86a5a"), hex("#e0b45a"), hex("#7a9ad0")] as const;
const CONFETTI_CHANCE = 0.988;

const lampShare = (x: number): number => Math.max(0, Math.sin(x * 0.0491) * 0.5 + Math.sin(x * 0.0982 + 1) * 0.2);

export const marketCobbles: GroundPaint = (wx, y, P) => {
  const x = wrapPlateX(wx);
  const row = y - GROUND;
  const lit = lampShare(x) * Math.max(0, 1 - row / 22);
  if (row === 0) {
    return mix(P.groundLip, LAMPLIGHT, lit * 0.35);
  }
  if (row === 1) {
    return mix(P.groundEdge, LAMPLIGHT, lit * 0.35);
  }
  if (row < CURB.from + CURB.rows) {
    const joint = x % CURB.wide;
    const block = Math.floor(x / CURB.wide);
    const base =
      joint === 0 ? P.mortar : scale(P.stoneTop, (joint === 1 ? 1.12 : 0.86) - row * 0.03 + grain(block, 3) * 0.1);
    return mix(base, LAMPLIGHT, lit * 0.28);
  }
  if (row === CURB.from + CURB.rows) {
    return P.mortar;
  }
  if (grain(x, row + 40) > CONFETTI_CHANCE) {
    return scale(CONFETTI[Math.floor(grain(row, x) * CONFETTI.length)], 0.75);
  }
  const course = Math.floor((row - COBBLE.from) / COBBLE.tall);
  const shifted = x + (course % 2) * (COBBLE.wide / 2) + grain(course, 7) * 4;
  const stone = Math.floor(shifted / COBBLE.wide);
  const u = (shifted % COBBLE.wide) / COBBLE.wide - 0.5;
  const v = ((row - COBBLE.from) % COBBLE.tall) / COBBLE.tall - 0.42;
  const round = (Math.abs(u) * 2) ** 3 + (Math.abs(v) * 2) ** 3;
  if (round > 0.82) {
    return P.mortar;
  }
  const dome = 1.14 - v * 0.55 - Math.max(0, u) * 0.3;
  const tone = scale(P.stone, dome * (0.86 + grain(stone, course) * 0.26));
  return mix(tone, LAMPLIGHT, lit * (v < -0.1 ? 0.34 : 0.14));
};
