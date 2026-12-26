import { GROUND } from "../../../constants/stage";
import { disc, ellipseRing, fleck, glow, hairline, polygon } from "../../../engine/frame";
import type { Ramp } from "../../../types/color";
import { grain } from "../../../utils/grain";

const SWELL = 3.2;
const RUNS = 0.09;
const DEEPEST_RUN = 7;
const BUBBLES = 5;
const GLOSS = [
  [-0.62, 0.22],
  [-0.1, 0.34],
  [0.46, 0.2],
] as const;

export function drawPuddle(x: number, half: number, k: number, t: number, ramp: Ramp): void {
  const wide = half * k;
  if (wide < 1) {
    return;
  }
  const crest = SWELL * k;
  polygon(
    [
      [x - wide, GROUND + 0.5],
      [x - wide * 0.86, GROUND - crest * 0.6],
      [x - wide * 0.3, GROUND - crest - Math.sin(t * 2.1) * 0.3],
      [x + wide * 0.35, GROUND - crest - Math.cos(t * 1.7) * 0.3],
      [x + wide * 0.88, GROUND - crest * 0.6],
      [x + wide, GROUND + 0.5],
      [x + wide * 0.9, GROUND + 2.5],
      [x - wide * 0.9, GROUND + 2.5],
    ],
    ramp[3],
  );
  hairline(x - wide * 0.86, GROUND - crest * 0.6, x + wide * 0.88, GROUND - crest * 0.6, ramp[4]);
  hairline(x - wide * 0.94, GROUND + 2.5, x + wide * 0.94, GROUND + 2.5, ramp[1]);
  for (let i = 0; i < wide * RUNS * 2; i++) {
    const at = x + (grain(i, 31) - 0.5) * wide * 1.7;
    const long = (1 + grain(i, 17) * DEEPEST_RUN) * k;
    hairline(at, GROUND + 2, at, GROUND + 2 + long, ramp[3]);
    fleck(at, GROUND + 2.5 + long, ramp[4]);
  }
  for (const [at, long] of GLOSS) {
    hairline(x + at * wide, GROUND - crest * 0.8, x + (at + long) * wide, GROUND - crest * 0.8, ramp[4]);
    fleck(x + (at + long * 0.4) * wide, GROUND - crest, ramp[5]);
  }
  for (let i = 0; i < BUBBLES; i++) {
    const life = (t * 0.7 + grain(i, 9)) % 1;
    const at = x + (grain(i, 5) - 0.5) * wide * 1.5;
    disc(at, GROUND - crest * 0.5 - life, 0.6 + life * 1.6, ramp[4], (1 - life) * 0.9);
  }
  ellipseRing(x, GROUND + 0.5, wide, 1.6, ramp[1], 0.5 * k);
  glow(x, GROUND - 2, wide, ramp[3], 0.22 * k);
}
