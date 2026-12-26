import { GROUND } from "../../../constants/stage";
import type { ScenePalette } from "../../../scene/eras/sceneDef";
import type { GroundPaint } from "../../../scene/grounds";
import type { Color } from "../../../types/color";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { wrapPlateX } from "../../../utils/plateWrap";

const LIP = 4;
const CELL = { wide: 16, tall: 12 } as const;
const WALL = 1.1;
const SEALED = 0.45;
const LIT = 0.8;
const DEEPER = 0.013;
const DRIP = { every: 7, chance: 0.45, longest: 5 } as const;

interface Cell {
  id: number;
  edge: number;
  up: number;
}

function cellAt(x: number, row: number): Cell {
  let best: Cell = { id: 0, edge: Number.NEGATIVE_INFINITY, up: 0 };
  for (let course = -1; course <= 3; course++) {
    const shift = course % 2 ? CELL.wide / 2 : 0;
    const column = Math.round((x - shift) / CELL.wide);
    const cx = column * CELL.wide + shift;
    const cy = course * CELL.tall * 0.75 + CELL.tall / 2;
    const dx = Math.abs(x - cx);
    const dy = Math.abs(row - cy);
    const edge = Math.min(CELL.wide / 2 - dx, CELL.wide / 2 - (dx * 0.5 + dy * 1.15));
    if (edge > best.edge) {
      best = { id: column * 7 + course * 131, edge, up: cy - row };
    }
  }
  return best;
}

function inside({ id, edge, up }: Cell, row: number, x: number, P: ScenePalette): Color {
  const kind = grain(id, 3);
  const shade = 1 - row * DEEPER + (grain(x, row) - 0.5) * 0.08;
  if (edge < WALL) {
    return scale(up > 0 ? P.stoneTop : P.groundEdge, up > 0 ? shade : shade * 0.72);
  }
  if (kind > LIT) {
    const glowing = mix(P.stoneTop, P.mossTip, 0.35 + 0.4 * Math.max(0, up / CELL.tall));
    return edge < WALL + 1 ? scale(glowing, 0.7) : scale(glowing, shade);
  }
  if (kind > SEALED) {
    return scale(P.stone, shade * (edge < WALL + 1 ? 0.9 : 1.12));
  }
  return scale(P.mortar, shade * (up > 0 ? 0.85 : 1.15));
}

export const combFloor: GroundPaint = (wx, y, P) => {
  const x = wrapPlateX(wx);
  const row = y - GROUND;
  if (row === 0) {
    return P.groundLip;
  }
  const drop = Math.floor(x / DRIP.every);
  const hanging = grain(drop, 41) < DRIP.chance ? 1 + grain(drop, 43) * DRIP.longest : 0;
  const middle = Math.abs((x % DRIP.every) - DRIP.every / 2);
  if (row < LIP || (row < LIP + hanging && middle < 1.6 - (row - LIP) * 0.12)) {
    return row === 1 ? P.groundEdge : scale(P.groundEdge, 0.86 - (row - 1) * 0.05);
  }
  if (row === LIP) {
    return P.mortar;
  }
  return inside(cellAt(x, row - LIP), row, x, P);
};
