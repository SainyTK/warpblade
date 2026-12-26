import type { LedgePaint } from "../../../scene/ledge";
import { hex, mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";

const CORNICE = { deep: 6, tooth: 5, toothDeep: 9 } as const;
const WEED = { every: 9, chance: 0.45, least: 5, most: 13 } as const;
const CORAL_ARMS = [
  { from: 7, reach: 4, rise: 5, thick: 1 },
  { from: 5, reach: 2, rise: 6, thick: 0.8 },
  { from: 8, reach: 5, rise: 1, thick: 0.8 },
] as const;
const CORAL = [hex("#7c3a50"), hex("#b85a68"), hex("#e08a84")] as const;

export const corniceLedge: LedgePaint = (c, at, P) => {
  for (let x = at.x0 + 4; x < at.x1 - 4; x += WEED.every) {
    if (grain(x, at.seed) < WEED.chance) {
      continue;
    }
    const long = WEED.least + grain(at.seed, x) * (WEED.most - WEED.least);
    const lean = (grain(x, 3) - 0.5) * 5;
    c.limb(x, at.y + CORNICE.deep, x + lean, at.y + CORNICE.deep + long, 0.8, 0.3, P.vine);
    c.limb(x + 1, at.y + CORNICE.deep, x + 1 + lean * 0.6, at.y + CORNICE.deep + long * 0.6, 0.6, 0.3, P.moss);
  }
  c.box(at.x0 + 1, at.y + CORNICE.deep, at.x1 - 1, at.y + CORNICE.toothDeep, (x) => {
    const u = (x - at.x0) % CORNICE.tooth;
    return u < 1.5 ? P.slabUnder : u < 2 ? P.stoneTop : P.stone;
  });
  c.box(at.x0, at.y, at.x1, at.y + CORNICE.deep, (x, y) => {
    const v = (y - at.y) / CORNICE.deep;
    const worn = 0.94 + grain(Math.floor(x * 2), Math.floor(y * 2)) * 0.1;
    return scale(mix(P.stoneTop, P.stone, v), worn);
  });
  c.box(at.x0, at.y + CORNICE.deep - 0.5, at.x1, at.y + CORNICE.deep, P.mortar);
  for (const [end, side] of [
    [at.x0 + 1, -1],
    [at.x1 - 1, 1],
  ] as const) {
    for (const { from, reach, rise, thick } of CORAL_ARMS) {
      const tipX = end + side * reach;
      const tipY = at.y + from - rise;
      c.limb(end, at.y + from, tipX, tipY, thick, 0.4, CORAL[0]);
      c.limb(end - 0.5, at.y + from - 0.5, tipX - 0.5, tipY, thick * 0.45, 0.2, CORAL[1]);
      c.dot(tipX - 0.5, tipY - 0.5, CORAL[2]);
    }
  }
  c.box(at.x0 - 1, at.y, at.x1 + 1, at.y + 1, P.slabLip);
  c.box(at.x0 - 1, at.y + 1, at.x1 + 1, at.y + 1.5, P.slabEdge);
};
