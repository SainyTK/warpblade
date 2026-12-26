import type { LedgePaint } from "../../../scene/ledge";
import { hex, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";

const ROOF = { deep: 4, board: 12 } as const;
const AWNING = { deep: 11, stripe: 7.5, sag: 2.6 } as const;
const RED = hex("#8c2a2c");
const CREAM = hex("#b89878");
const LAMP = { body: hex("#e0683a"), hot: hex("#ffd07a"), cap: hex("#241014"), ribs: hex("#a83c24") } as const;

export const awningLedge: LedgePaint = (c, at, P) => {
  const top = at.y + ROOF.deep;
  const bottom = (x: number): number => {
    const u = ((x - at.x0) % AWNING.stripe) / AWNING.stripe;
    return at.y + AWNING.deep + AWNING.sag * Math.sin(u * Math.PI);
  };
  c.column(
    at.x0 + 1,
    at.x1 - 1,
    () => top,
    bottom,
    (x, y) => {
      const stripe = Math.floor((x - at.x0) / AWNING.stripe);
      const cloth = stripe % 2 ? CREAM : RED;
      const fold = ((x - at.x0) % AWNING.stripe) / AWNING.stripe;
      const shade = y < top + 1 ? 0.55 : y > bottom(x) - 0.8 ? 0.7 : 1.06 - fold * 0.24;
      return scale(cloth, shade);
    },
  );
  for (const x of [at.x0 + 6, at.x1 - 6]) {
    const y = at.y + AWNING.deep + 7;
    c.limb(x, at.y + AWNING.deep, x, y - 3, 0.4, 0.4, LAMP.cap);
    c.oval(x, y, 3.6, 4, (px, py) => {
      if (Math.floor(py * 2) % 3 === 0) {
        return LAMP.ribs;
      }
      return Math.hypot(px - x, py - y) < 2.1 ? LAMP.hot : LAMP.body;
    });
    c.box(x - 1.5, y - 4.5, x + 1.5, y - 3.5, LAMP.cap);
    c.box(x - 1.5, y + 3.5, x + 1.5, y + 4.5, LAMP.cap);
  }
  c.box(at.x0, at.y, at.x1, top, (x, y) => {
    const board = Math.floor((x - at.x0) / ROOF.board);
    if ((x - at.x0) % ROOF.board < 0.5) {
      return P.mortar;
    }
    return scale(P.stoneTop, 0.95 + grain(board + at.seed, 5) * 0.2 - (y - at.y) * 0.05);
  });
  c.box(at.x0 - 1, at.y, at.x1 + 1, at.y + 1, P.slabLip);
  c.box(at.x0 - 1, at.y + 1, at.x1 + 1, at.y + 1.5, P.slabEdge);
};
