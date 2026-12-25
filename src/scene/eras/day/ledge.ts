import { mix, scale, WHITE } from "../../../utils/color";
import { Rng } from "../../../utils/rng";
import { type Cutout, tuft } from "../../cutout";
import { type LedgePaint, stoneLedge } from "../../ledge";
import type { ScenePalette } from "../sceneDef";

const LEAF_EVERY = 1.5;

function ivy(c: Cutout, r: Rng, x: number, top: number, long: number, P: ScenePalette): void {
  const phase = r.range(0, 6);
  const tip = mix(P.mossTip, WHITE, 0.2);
  for (let v = 0, leaf = 0; v < long; v += 0.5) {
    const at = x + Math.sin(v * 0.4 + phase) * 0.9 * (v / long);
    c.dot(at, top + v, scale(P.vine, 0.9));
    if (v % LEAF_EVERY !== 0) continue;
    const side = leaf % 2 ? 0.5 : -1.5;
    c.box(at + side, top + v, at + side + 1.5, top + v + 0.5, side > 0 ? P.mossTip : P.moss);
    if (side > 0) c.dot(at + side + 1, top + v - 0.5, tip);
    leaf++;
  }
}

export const gardenLedge: LedgePaint = (c, at, P) => {
  const r = new Rng(at.seed + 1);
  stoneLedge(c, at, P);
  for (let x = at.x0 + 3; x < at.x1 - 2; x += r.range(2.5, 9)) ivy(c, r, x, at.y + 3, r.range(6, 21), P);
  c.box(at.x0, at.y + 2, at.x1, at.y + 3, (x) => (Math.sin(x * 1.7 + at.seed) > 0 ? scale(P.moss, 0.95) : 0));
  for (let x = at.x0 + 4; x < at.x1 - 3; x += r.range(7, 15))
    tuft(c, r, x, at.y + 0.5, 2.4, r.range(3, 5.5), mix(P.moss, P.mossTip, r.next() * 0.7));
};
