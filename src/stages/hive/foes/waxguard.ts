import { floorBlast, paintedFoe } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import { FROST_LIGHT, WAX } from "../colors";

const SPLASH = { half: 13, tall: 22, warn: 0.3, live: 0.14, hit: 14, ramp: WAX } as const;
const FIRST = 26;
const STEP = 26;
const BEAT = 0.16;
const COUNT = 4;

function pourWax(e: Enemy): void {
  for (let i = 0; i < COUNT; i++) {
    floorBlast(e, e.x + e.face * (FIRST + i * STEP), { ...SPLASH, delay: i * BEAT });
  }
}

export const waxguard = paintedFoe({
  body: { half: 11, tall: 34 },
  role: "guard",
  light: FROST_LIGHT,
  gait: { style: "march", speed: 24, keep: 36, back: 16 },
  guards: true,
  attacks: [
    {
      id: "snuff",
      color: "gold",
      reach: [0, 42],
      wind: 0.64,
      lasts: 0.4,
      rest: 0.9,
      cool: [1.3, 2.1],
      lean: -8,
      pushes: [{ from: 0, to: 0.1, vx: 100 }],
      strikes: [{ from: 0.03, to: 0.18, box: [2, -36, 30, 0], hit: 15 }],
    },
    {
      id: "pour",
      color: "red",
      reach: [34, 118],
      weight: 0.8,
      wind: 0.62,
      lasts: 1,
      rest: 0.9,
      cool: [2.4, 3.4],
      cues: [{ at: 0.02, play: pourWax }],
    },
  ],
});
