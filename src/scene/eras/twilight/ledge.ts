import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { Rng } from "../../../utils/rng";
import { shard } from "../../cutout";
import { blockInk, LEDGE_DEEP, type LedgePaint, ledgeLip } from "../../ledge";
import { CRYSTAL, CRYSTAL_TEAL } from "./colors";

export const crystalLedge: LedgePaint = (c, at, P) => {
  const r = new Rng(at.seed + 3);
  const middle = (at.x0 + at.x1) / 2;
  const half = (at.x1 - at.x0) / 2;
  for (let x = at.x0 + 6; x < at.x1 - 4; x += r.range(5, 9)) {
    const tones = r.chance(0.35) ? CRYSTAL_TEAL : CRYSTAL;
    const long = (5 + 11 * (1 - Math.abs(x - middle) / half)) * r.range(0.7, 1.1);
    shard(c, x, at.y + 7, -long, r.range(1.4, 2.4), r.range(-0.2, 0.2), (px, py) =>
      mix(tones[1], tones[px > x ? 3 : 2], (py - at.y) / 26),
    );
  }
  c.column(
    at.x0,
    at.x1,
    () => at.y,
    (x) => at.y + LEDGE_DEEP - 3 + 4 * (1 - Math.abs(x - middle) / half) + grain(Math.floor(x / 2), at.seed) * 2,
    blockInk(at, P.slab, P.mortar, 16),
  );
  for (let x = at.x0 + 8; x < at.x1 - 6; x += 16) c.box(x, at.y + 4, x + 3, at.y + 5, scale(CRYSTAL_TEAL[2], 0.9));
  ledgeLip(c, at, P);
};
