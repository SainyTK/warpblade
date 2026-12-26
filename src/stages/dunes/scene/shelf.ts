import type { LedgePaint } from "../../../scene/ledge";
import { hex, mix, ramp, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";

const STONE = ramp(["#5c3c20", "#94683a", "#c89858", "#ecca8a", "#fff0c4"]);
const PAINT = hex("#2c5c9c");
const GOLD = hex("#f0b840");
const GLASS = ramp(["#8a5420", "#d89840", "#ffe0a0"]);
const DEEP = 10;
const BAND = { from: 3.5, to: 7, tile: 8 } as const;
const DRIPS = 7;

/** a fallen temple beam with a painted band, melted glass hanging from its underside */
export const templeShelf: LedgePaint = (c, at) => {
  for (let i = 0; i < DRIPS; i++) {
    const u = (i + 0.3 + grain(i, at.seed) * 0.4) / DRIPS;
    const x = at.x0 + (at.x1 - at.x0) * u;
    const long = 4 + grain(at.seed, i) * 11;
    c.limb(x, at.y + DEEP - 1, x, at.y + DEEP + long, 1.9, 0.5, GLASS[0]);
    c.limb(x - 0.4, at.y + DEEP - 1, x - 0.4, at.y + DEEP + long - 1, 1.1, 0.4, GLASS[1]);
    c.dot(x - 0.8, at.y + DEEP + 1, GLASS[2]);
    c.dot(x - 0.4, at.y + DEEP + long - 1.4, GLASS[2]);
  }
  c.box(at.x0, at.y, at.x1, at.y + DEEP, (x, y) => {
    const v = y - at.y;
    const worn = 0.93 + grain(Math.floor(x * 2), Math.floor(y * 2) + at.seed) * 0.12;
    if (v > BAND.from && v < BAND.to) {
      const u = (x - at.x0) % BAND.tile;
      const middle = Math.abs(u - BAND.tile / 2) + Math.abs(v - (BAND.from + BAND.to) / 2) * 1.4;
      const chipped = grain(Math.floor((x - at.x0) / 3), at.seed) > 0.8;
      return chipped ? scale(STONE[1], worn) : middle < 1.9 ? GOLD : scale(PAINT, worn);
    }
    return scale(mix(STONE[3], STONE[1], v / DEEP), worn);
  });
  c.box(at.x0, at.y + BAND.from - 0.5, at.x1, at.y + BAND.from, STONE[0]);
  c.box(at.x0, at.y + BAND.to, at.x1, at.y + BAND.to + 0.5, STONE[0]);
  c.box(at.x0, at.y + DEEP - 1, at.x1, at.y + DEEP, STONE[0]);
  c.box(at.x0 - 1, at.y, at.x1 + 1, at.y + 1, STONE[4]);
  c.box(at.x0 - 1, at.y + 1, at.x1 + 1, at.y + 2, STONE[3]);
  c.box(at.x0 - 1, at.y + 2, at.x1 + 1, at.y + 2.5, STONE[0]);
};
