import { mix, scale } from "../../../utils/color";
import { Rng } from "../../../utils/rng";
import { leaves, tuft } from "../../cutout";
import { type LedgePaint, stoneLedge } from "../../ledge";

export const gardenLedge: LedgePaint = (c, at, P) => {
  const r = new Rng(at.seed + 1);
  stoneLedge(c, at, P);
  for (let x = at.x0 + 3; x < at.x1 - 2; x += r.range(5, 13)) {
    const long = r.range(5, 17);
    const sway = r.range(-2, 2);
    c.curve(
      [
        [x, at.y + 3],
        [x + sway, at.y + 8 + long * 0.5],
        [x + sway * 0.4, at.y + 9 + long],
      ],
      0.6,
      0.3,
      P.vine,
    );
    leaves(c, r, x + sway * 0.7, at.y + 8 + long * 0.6, 2.4, long * 0.6, (px, py) =>
      (px + py) % 3 < 1.2 ? P.mossTip : P.moss,
    );
  }
  for (let x = at.x0 + 4; x < at.x1 - 3; x += r.range(7, 15))
    tuft(c, r, x, at.y + 0.5, 2.4, r.range(3, 5.5), mix(P.moss, P.mossTip, r.next() * 0.7));
  c.box(at.x0, at.y + 2, at.x1, at.y + 3, (x) => (Math.sin(x * 1.7 + at.seed) > 0 ? scale(P.moss, 0.95) : 0));
};
