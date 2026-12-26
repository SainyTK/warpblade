import { GROUND } from "../../../constants/stage";
import type { GroundPaint } from "../../../scene/grounds";
import { hex, mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { wrapPlateX } from "../../../utils/plateWrap";

const PLATE = { wide: 27, tall: 9, lean: 0.5, cap: 3 } as const;
const HOT = { share: 0.24, core: hex("#ffb850"), edge: hex("#c04a5c") } as const;
const COLD = { share: 0.84, core: hex("#8ff0ff"), edge: hex("#3c70b8") } as const;
const DARKEN = 0.013;
const SEAM = 0.3;

export const meteorRock: GroundPaint = (wx, y, P) => {
  const x = wrapPlateX(wx);
  const row = y - GROUND;
  if (row === 0) {
    return P.groundLip;
  }
  if (row === 1) {
    return P.groundEdge;
  }
  if (row < PLATE.cap) {
    return P.stoneTop;
  }
  const course = Math.floor((row - PLATE.cap) / PLATE.tall);
  const v = (row - PLATE.cap) % PLATE.tall;
  const lean = Math.floor(v * PLATE.lean * (course % 2 ? 1 : -1));
  const at = x + (course % 2) * 13 + lean;
  const plate = Math.floor(at / PLATE.wide);
  const u = at - plate * PLATE.wide;
  const jag = Math.floor(grain(plate, course + v) * 2);
  const heat = grain(plate + course * 5, course + 31);
  if (u <= jag || v === 0) {
    const ink = heat < HOT.share ? HOT : heat > COLD.share ? COLD : null;
    if (!ink) {
      return P.mortar;
    }
    return u <= jag && v > 0 ? mix(ink.edge, ink.core, 1 - v / PLATE.tall) : mix(P.mortar, ink.edge, SEAM);
  }
  if (v === 1 || u === jag + 1) {
    return P.stoneTop;
  }
  const speck = grain(x, row);
  if (speck > 0.985) {
    return mix(P.stone, P.mossTip, 0.7);
  }
  return scale(P.stone, 1.03 + (grain(plate, course) - 0.5) * 0.2 - row * DARKEN + (speck - 0.5) * 0.08);
};
