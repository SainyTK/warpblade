import { GROUND } from "../../../constants/stage";
import type { GroundPaint } from "../../../scene/grounds";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { wrapPlateX } from "../../../utils/plateWrap";

const DEPTH = 24;
const BAND = { every: 5, long: 0.09 } as const;
const PAD = { every: 53, half: 9, share: 0.5, row: 10 } as const;

export const stillWater: GroundPaint = (wx, y, P) => {
  const x = wrapPlateX(wx);
  const row = y - GROUND;
  if (row === 0) {
    return P.groundLip;
  }
  if (row === 1) {
    return grain(x >> 2, 3) > 0.3 ? P.groundEdge : P.stoneTop;
  }
  const deep = mix(P.stoneTop, P.mortar, Math.min(1, row / DEPTH));
  const cell = Math.floor(x / PAD.every);
  const padX = cell * PAD.every + PAD.half + grain(cell, 7) * (PAD.every - PAD.half * 2);
  const padRow = PAD.row + Math.floor(grain(cell, 13) * 8);
  const off = Math.hypot((x - padX) / PAD.half, (row - padRow) / 1.8);
  if (grain(cell, 17) < PAD.share && off < 1) {
    return row < padRow ? P.mossTip : P.moss;
  }
  const wave = Math.sin(x * BAND.long + row * 1.7) + grain(x >> 4, row) * 0.7;
  return wave > 1.25 && row % 2 === 0 ? mix(deep, P.groundEdge, 0.4) : scale(deep, 0.97 + grain(x >> 3, row) * 0.06);
};
