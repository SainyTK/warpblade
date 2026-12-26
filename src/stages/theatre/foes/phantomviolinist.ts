import { floorBlast, paintedFoe, shootFan } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, ShotSpec } from "../../../types/foeMoves";
import { LIGHTS, NOTE } from "../inks";

const TONE: ShotSpec = {
  look: { style: "ring", ramp: NOTE, size: 4.5 },
  speed: 118,
  hit: 9,
};
const SCORE = { bars: 5, gap: 29, beat: 0.17 } as const;
const BAR: FloorBlast = { half: 11, tall: 58, warn: 0.5, live: 0.16, hit: 15, ramp: NOTE };

function requiem(e: Enemy): void {
  const middle = (SCORE.bars - 1) / 2;
  for (let i = 0; i < SCORE.bars; i++) {
    floorBlast(e, hero.x + e.face * (i - middle) * SCORE.gap, { ...BAR, delay: i * SCORE.beat });
  }
}

export const phantomviolinist = paintedFoe({
  body: { half: 9, tall: 38 },
  role: "caster",
  light: LIGHTS.aqua,
  gait: { style: "float", speed: 54, height: 12, orbit: 104, bob: 4 },
  attacks: [
    {
      id: "note",
      color: "gold",
      reach: [30, 150],
      lift: 100,
      wind: 0.6,
      lasts: 0.4,
      rest: 0.6,
      cool: [1.7, 2.6],
      cues: [{ at: 0.02, play: (e) => shootFan(e, TONE, [20, 6], 3, 0.6) }],
    },
    {
      id: "requiem",
      color: "red",
      reach: [0, 150],
      lift: 100,
      weight: 0.8,
      wind: 0.74,
      lasts: 1,
      rest: 0.8,
      cool: [2.6, 3.6],
      cues: [{ at: 0, play: requiem }],
    },
  ],
});
