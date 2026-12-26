import { GROUND } from "../../../constants/stage";
import type { GroundPaint } from "../../../scene/grounds";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { wrapPlateX } from "../../../utils/plateWrap";

const ASH = 5;
const STONE = { wide: 46, tall: 15, gap: 0.3 } as const;
const BLADE = { every: 71, half: 1.9, long: 17 } as const;
const VEIN = { wide: 0.05, chance: 0.86 } as const;

export const oathField: GroundPaint = (wx, y, P) => {
  const x = wrapPlateX(wx);
  const row = y - GROUND;
  if (row === 0) {
    return grain(x, 2) > 0.25 ? P.groundLip : P.groundEdge;
  }
  const drift = ASH + Math.sin(x * 0.07) * 1.4 + Math.sin(x * 0.19) * 0.9;
  if (row < drift) {
    return grain(x, row) > 0.3 + row * 0.1 ? P.groundEdge : P.stoneTop;
  }
  const sword = x % BLADE.every;
  const middle = 20 + grain(Math.floor(x / BLADE.every), 7) * 14;
  const deep = row - drift;
  if (Math.abs(sword - middle) < BLADE.half * (1 - deep / BLADE.long) && deep < BLADE.long) {
    return mix(P.stoneTop, P.groundEdge, sword < middle ? 0.15 : 0.55 - deep * 0.03);
  }
  const course = Math.floor((row - ASH) / STONE.tall);
  const shifted = x + (course % 2 ? STONE.wide / 2 : 0);
  const slab = Math.floor(shifted / STONE.wide);
  const u = shifted % STONE.wide;
  const v = (row - ASH) % STONE.tall;
  const crack = Math.abs(Math.sin(shifted * 0.11 + v * 0.4 + slab) - Math.sin(v * 0.3)) < VEIN.wide;
  if (u < 1 || v === STONE.tall - 1) {
    return P.mortar;
  }
  if (crack && grain(slab, course + 5) > VEIN.chance) {
    return mix(P.stone, P.mossTip, 0.6);
  }
  if (v === 0 || crack) {
    return crack ? scale(P.mortar, 1.2) : mix(P.stone, P.stoneTop, 0.45);
  }
  return scale(
    P.stone,
    1.02 - row * 0.014 + (grain(x >> 1, row >> 1) - 0.5) * 0.1 + (grain(slab, course) - 0.5) * 0.14,
  );
};
