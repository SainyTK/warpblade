import { mix } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { shard } from "../../cutout";
import { type LedgePaint, stoneLedge } from "../../ledge";
import { CHUNK, CRIMSON } from "./colors";

export const spikedLedge: LedgePaint = (c, at, P) => {
  for (let x = at.x0 + 5; x < at.x1 - 2; x += 8)
    shard(c, x, at.y + 7, -(8 + grain(x, at.seed) * 8), 2.2, 0, (px, py) =>
      px > x + 0.6 ? mix(P.slab, CHUNK.rim, 0.4 + (py - at.y) * 0.012) : P.slabUnder,
    );
  stoneLedge(c, at, P);
  for (const share of [0.26, 0.7]) {
    const x = at.x0 + (at.x1 - at.x0) * share;
    c.curve(
      [
        [x, at.y + 2.5],
        [x + 2, at.y + 5],
        [x - 1, at.y + 8],
      ],
      0.5,
      0.3,
      CRIMSON.lit,
    );
  }
};
