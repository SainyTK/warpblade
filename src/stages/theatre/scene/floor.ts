import { GROUND } from "../../../constants/stage";
import type { GroundPaint } from "../../../scene/grounds";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { wrapPlateX } from "../../../utils/plateWrap";

const BOARD = { wide: 20, deep: 6 } as const;
const MOULDING = 8;
const SWAG = { wide: 40, drop: 9, from: 9, fringe: 2 } as const;

export const stageBoards: GroundPaint = (wx, y, P) => {
  const x = wrapPlateX(wx);
  const row = y - GROUND;
  if (row === 0) {
    return P.groundLip;
  }
  if (row === 1) {
    return P.groundEdge;
  }
  if (row < BOARD.deep) {
    const board = Math.floor(x / BOARD.wide);
    if (x % BOARD.wide === 0) {
      return P.mortar;
    }
    if (row === 3 && (x % BOARD.wide === 2 || x % BOARD.wide === BOARD.wide - 2)) {
      return P.mortar;
    }
    return scale(P.stoneTop, 0.84 + grain(board, 7) * 0.24 + (grain(x >> 3, row + board) - 0.5) * 0.12);
  }
  if (row < MOULDING) {
    return row === BOARD.deep ? P.groundEdge : x % 4 < 2 ? P.stoneTop : scale(P.groundEdge, 0.7);
  }
  const u = (x % SWAG.wide) / SWAG.wide;
  const hem = SWAG.from + 5 + SWAG.drop * Math.sin(u * Math.PI);
  if (row > hem + SWAG.fringe) {
    return scale(P.mortar, 0.7 + 0.2 * grain(x >> 2, row >> 1));
  }
  if (row > hem) {
    return x % 2 ? P.groundEdge : scale(P.groundEdge, 0.6);
  }
  const fold = Math.sin(((u - 0.5) * 14) / (0.55 + (row - SWAG.from) * 0.05));
  return mix(P.mortar, P.stone, 0.62 + 0.38 * fold);
};
