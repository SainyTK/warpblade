import { callFoes, floorBlast, paintedFoe, phaseOf } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast } from "../../../types/foeMoves";
import { LIGHTS, STRING } from "../inks";
import { throwDoll } from "./thrownDoll";

const LETS_GO = 0.12;
const TROUPE = { type: "stringling", count: 2, spread: 46, most: 4 } as const;
const NEEDLE: FloorBlast = { half: 7, tall: 150, warn: 0.62, live: 0.14, hit: 15, ramp: STRING };
const NEEDLES: Readonly<Record<1 | 2 | 3, number>> = { 1: 3, 2: 4, 3: 6 };
const STITCH = { gap: 30, beat: 0.16 } as const;

function sewFloor(e: Enemy): void {
  const start = hero.x - e.face * STITCH.gap;
  for (let i = 0; i < NEEDLES[phaseOf(e)]; i++) {
    floorBlast(e, start + e.face * i * STITCH.gap, { ...NEEDLE, delay: i * STITCH.beat });
  }
}

export const stringmaster = paintedFoe({
  body: { half: 16, tall: 82 },
  role: "brute",
  light: LIGHTS.string,
  gait: { style: "march", speed: 32, keep: 56, back: 28 },
  attacks: [
    {
      id: "rake",
      color: "gold",
      reach: [0, 72],
      wind: 0.66,
      lasts: 0.42,
      rest: 0.7,
      cool: [1, 1.7],
      pushes: [{ from: 0, to: 0.13, vx: 150 }],
      strikes: [{ from: 0.02, to: 0.19, box: [0, -46, 58, 0], hit: 16 }],
    },
    {
      id: "toss",
      color: "gold",
      reach: [70, 180],
      wind: 0.72,
      lasts: 0.6,
      rest: 0.7,
      cool: [1.2, 2],
      cues: [{ at: LETS_GO, play: throwDoll }],
    },
    {
      id: "needles",
      color: "red",
      reach: [30, 200],
      weight: 0.9,
      wind: 0.6,
      lasts: 1,
      rest: 0.8,
      cool: [1.6, 2.4],
      cues: [{ at: 0, play: sewFloor }],
    },
    {
      id: "troupe",
      color: "gold",
      phase: 2,
      reach: [0, 220],
      weight: 0.6,
      wind: 0.8,
      lasts: 0.7,
      rest: 0.6,
      cool: [2, 3],
      cues: [{ at: 0.05, play: (e) => callFoes(e, TROUPE) }],
    },
  ],
});
