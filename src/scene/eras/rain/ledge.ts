import { hex, mix, ramp, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import type { LedgePaint } from "../../ledge";

const WOOD = ramp(["#1a1d1f", "#2b2f2f", "#3f4542", "#5a625c"]);
const ROPE = hex("#6e6a58");
const PLANK = 11;

export const plankLedge: LedgePaint = (c, at, P) => {
  for (const x of [at.x0 + 6, at.x1 - 9]) {
    c.box(x, at.y + 5, x + 3, at.y + 21, (px, py) => scale(WOOD[1], px > x + 2 ? 1.5 : 1 - (py - at.y) * 0.014));
    c.box(x - 1, at.y + 9, x + 4, at.y + 11, ROPE);
  }
  c.limb(at.x0 + 9, at.y + 17, at.x0 + 20, at.y + 7, 0.8, 0.8, WOOD[1]);
  c.limb(at.x1 - 9, at.y + 17, at.x1 - 20, at.y + 7, 0.8, 0.8, WOOD[1]);
  c.box(at.x0, at.y, at.x1, at.y + 6, (x, y) => {
    const u = (x - at.x0) % PLANK;
    if (u < 0.5) return WOOD[0];
    const vein = grain(Math.floor((x - at.x0) / PLANK) * 9 + Math.floor(x * 0.7), Math.floor(y * 2));
    if (y > at.y + 5) return WOOD[0];
    return u < 1.5 && Math.floor(y - at.y) === 3 ? WOOD[3] : mix(WOOD[2], WOOD[1], vein * 0.8);
  });
  c.box(at.x0 - 1, at.y, at.x1 + 1, at.y + 1, P.slabLip);
  c.box(at.x0 - 1, at.y + 1, at.x1 + 1, at.y + 2, P.slabEdge);
  for (let x = at.x0 + 2; x < at.x1 - 1; x += 6)
    if (grain(x, at.seed) > 0.45) c.limb(x, at.y + 6, x + 0.5, at.y + 7 + grain(x, 4) * 7, 0.6, 0.3, P.moss);
};
