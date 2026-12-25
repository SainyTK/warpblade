import type { LedgePaint } from "../../../scene/ledge";
import { SCENE_COLORS as SC } from "./palette";

const BAY = 10;

export const girderLedge: LedgePaint = (c, at, P) => {
  const low = at.y + 13;
  c.box(at.x0 + 2, low, at.x1 - 2, low + 2, (_x, y) => (y < low + 0.5 ? SC.steel[4] : SC.steel[2]));
  for (let x = at.x0 + 3; x + BAY <= at.x1 - 2; x += BAY) {
    c.limb(x, low, x + BAY / 2, at.y + 6, 0.7, 0.7, SC.steel[2]);
    c.limb(x + BAY / 2, at.y + 6, x + BAY, low, 0.7, 0.7, SC.steel[3]);
  }
  c.box(at.x0, at.y, at.x1, at.y + 6, (x, y) => {
    const u = (x - at.x0) % BAY;
    if (u < 0.5) return SC.steel[0];
    if (Math.floor(y - at.y) === 4 && u > 4 && u < 5.5) return SC.steel[4];
    return y > at.y + 5 ? SC.steel[1] : SC.steel[3];
  });
  c.box(at.x0 - 1, at.y, at.x1 + 1, at.y + 1, P.slabLip);
  c.box(at.x0 - 1, at.y + 1, at.x1 + 1, at.y + 2, P.slabEdge);
};
