import { floorBlast, paintedFoe } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import { ROSE, ROSE_LIGHT } from "../colors";

const SEED = { half: 15, tall: 26, warn: 0.85, live: 0.16, hit: 9, ramp: ROSE } as const;
const STABBED = 30;
const LANDS = 0.5;
const RING = 34;

const seed = (e: Enemy): void => floorBlast(e, e.x + e.face * STABBED, SEED);

function seedRing(e: Enemy): void {
  for (const side of [-1, 1]) {
    floorBlast(e, e.x + side * RING, { ...SEED, warn: 0.5 });
  }
}

export const crystalwidow = paintedFoe({
  body: { half: 16, tall: 28 },
  role: "fighter",
  light: ROSE_LIGHT,
  gait: { style: "march", speed: 50, keep: 42 },
  attacks: [
    {
      id: "stab",
      color: "gold",
      reach: [0, 50],
      wind: 0.56,
      lasts: 0.36,
      rest: 0.8,
      cool: [1.7, 2.6],
      lean: -10,
      pushes: [{ from: 0, to: 0.12, vx: 120 }],
      strikes: [{ from: 0.01, to: 0.16, box: [6, -26, 34, 0], hit: 11 }],
      cues: [{ at: 0.08, play: seed }],
    },
    {
      id: "leap",
      color: "red",
      reach: [64, 170],
      wind: 0.62,
      lasts: 0.76,
      rest: 1,
      cool: [2.6, 3.8],
      leap: { height: 58, until: LANDS },
      strikes: [{ from: LANDS - 0.08, to: LANDS + 0.1, box: [-18, -26, 22, 0], hit: 12 }],
      cues: [{ at: LANDS, play: seedRing }],
    },
  ],
});
