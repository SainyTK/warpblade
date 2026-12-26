import { type LedgePaint, ledgeLip } from "../../../scene/ledge";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { SILVER } from "../colors";

const MARBLE = { deep: 7, scallop: 12, drop: 5 } as const;
const INLAY = { every: 24, half: 3 } as const;

export const marbleLedge: LedgePaint = (c, at, P) => {
  const middle = at.y + 4.5;
  const deepAt = (x: number): number => {
    const u = (((x - at.x0) % MARBLE.scallop) / MARBLE.scallop) * 2 - 1;
    return MARBLE.deep + MARBLE.drop * Math.sqrt(Math.max(0, 1 - u * u));
  };
  const bottom = (x: number): number => at.y + deepAt(x);
  c.column(
    at.x0 + 1,
    at.x1 - 1,
    () => at.y,
    bottom,
    (x, y) => {
      const v = y - at.y;
      if (y > bottom(x) - 0.8) {
        return SILVER[2];
      }
      const across = ((x - at.x0) % INLAY.every) - INLAY.every / 2;
      const off = Math.abs(across) + Math.abs(y - middle) * 1.4;
      if (off < INLAY.half) {
        return off > INLAY.half - 1 ? SILVER[3] : SILVER[1];
      }
      const cloud = Math.sin(x * 0.4 + v * 1.3 + grain(Math.floor(x / 9), at.seed) * 4);
      return scale(mix(P.stoneTop, P.stone, 0.5 + 0.3 * cloud), 1.12 - v * 0.05);
    },
  );
  ledgeLip(c, at, P);
};
