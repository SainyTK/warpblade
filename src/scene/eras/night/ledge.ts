import { scale } from "../../../utils/color";
import { type LedgePaint, stoneLedge } from "../../ledge";

export const cryptLedge: LedgePaint = (c, at, P) => {
  const iron = scale(P.slabUnder, 0.9);
  c.box(at.x0 + 3, at.y + 8, at.x1 - 3, at.y + 11, scale(P.slab, 0.78));
  c.box(at.x0 + 7, at.y + 11, at.x1 - 7, at.y + 13, scale(P.slab, 0.6));
  for (const [x, side] of [
    [at.x0 + 9, 1],
    [at.x1 - 9, -1],
  ] as const) {
    c.curve(
      [
        [x, at.y + 22],
        [x + side * 1, at.y + 17],
        [x + side * 5, at.y + 13],
      ],
      1,
      0.8,
      iron,
    );
    c.oval(x, at.y + 22, 1.6, 1.6, iron);
  }
  stoneLedge(c, at, P);
};
