import type { LedgePaint } from "../../../scene/ledge";
import { hex, mix, ramp, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";

const BONE = ramp(["#2c342c", "#5c6450", "#98a080", "#ccd0a8", "#f4f6d4"]);
const MOSS = ramp(["#345c46", "#5c9468", "#a8d8a0"]);
const FRUIT = hex("#e8f0c4");
const INK = hex("#0c1410");
const JOINT = 10;
const DEEP = 8;
const SPUR = { long: 6, wide: 1.7 } as const;

/** a bough that is a giant's spine, spurs below and moss above, with pale fruit hanging from it */
export const spineBough: LedgePaint = (c, at) => {
  const joints = Math.round((at.x1 - at.x0) / JOINT);
  const wide = (at.x1 - at.x0) / joints;
  for (let i = 0; i < joints; i++) {
    const middle = at.x0 + (i + 0.5) * wide;
    const lean = (grain(i, at.seed) - 0.5) * 4;
    c.limb(middle, at.y + DEEP - 1, middle + lean, at.y + DEEP + SPUR.long, SPUR.wide + 0.8, 0.8, INK);
    c.limb(middle, at.y + DEEP - 1, middle + lean, at.y + DEEP + SPUR.long - 0.8, SPUR.wide, 0.5, BONE[1]);
    if (grain(at.seed, i) > 0.68) {
      const y = at.y + DEEP + SPUR.long + 5;
      c.limb(middle + lean, at.y + DEEP + SPUR.long, middle + lean, y, 0.5, 0.5, BONE[1]);
      c.oval(middle + lean, y + 2, 3, 3, INK);
      c.oval(middle + lean, y + 2, 2.3, 2.3, FRUIT);
      c.dot(middle + lean - 1, y + 2, INK);
      c.dot(middle + lean + 0.8, y + 2, INK);
    }
  }
  c.box(at.x0 - 1, at.y, at.x1 + 1, at.y + DEEP + 0.5, INK);
  c.box(at.x0, at.y, at.x1, at.y + DEEP, (x, y) => {
    const u = ((x - at.x0) % wide) / wide;
    const v = (y - at.y) / DEEP;
    const waist = 0.5 - 0.36 * Math.sin(u * Math.PI);
    const narrow = u < 0.1 || u > 0.9;
    if (narrow) {
      return v > 0.75 ? INK : BONE[0];
    }
    const shade = v + waist * 0.4 + (u > 0.7 ? 0.2 : 0);
    const tone = shade < 0.3 ? BONE[4] : shade < 0.55 ? BONE[3] : shade < 0.85 ? BONE[2] : BONE[1];
    return scale(tone, 0.95 + grain(Math.floor(x * 2), Math.floor(y * 2)) * 0.1);
  });
  c.box(at.x0 - 1, at.y, at.x1 + 1, at.y + 1, (x) => (grain(Math.floor(x), at.seed) > 0.4 ? MOSS[2] : BONE[4]));
  c.column(
    at.x0 - 1,
    at.x1 + 1,
    () => at.y + 1,
    (x) => at.y + 1.5 + grain(Math.floor(x), at.seed + 3) * 2.4,
    (_, y) => mix(MOSS[1], MOSS[0], (y - at.y - 1) / 3),
  );
};
