import { floorBlast, floorPool, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, FloorPool, ShotSpec } from "../../../types/foeMoves";
import { BONE_RAMP, BRIAR_RAMP, GRAVE_LIGHT } from "../colors";

const SEED: ShotSpec = { look: { style: "stone", ramp: BONE_RAMP, size: 2.6 }, speed: 0, hit: 5, gravity: 460 };
const SPROUT: FloorBlast = { half: 11, tall: 32, warn: 0.65, live: 0.16, hit: 10, ramp: BONE_RAMP };
const BRIAR: FloorPool = { half: 20, seconds: 4.2, every: 0.9, hit: 5, ramp: BRIAR_RAMP };
const ROWS = [-34, 0, 34] as const;
const FLIGHT = 0.6;

function sowRow(e: Enemy): void {
  for (const row of ROWS) {
    lob(e, { ...SEED, ends: (x) => floorBlast(e, x, SPROUT) }, [18, 28], hero.x + row, FLIGHT);
  }
}

export const bonegardener = paintedFoe({
  body: { half: 9, tall: 36 },
  role: "caster",
  light: GRAVE_LIGHT,
  gait: { style: "march", speed: 26, keep: 92, back: 40 },
  attacks: [
    {
      id: "sow",
      color: "gold",
      reach: [30, 190],
      wind: 0.62,
      lasts: 0.42,
      rest: 0.8,
      cool: [2.4, 3.6],
      cues: [{ at: 0.04, play: sowRow }],
    },
    {
      id: "snip",
      color: "gold",
      reach: [0, 46],
      wind: 0.52,
      lasts: 0.36,
      rest: 0.8,
      cool: [1.4, 2.2],
      pushes: [{ from: 0, to: 0.1, vx: 100 }],
      strikes: [{ from: 0.02, to: 0.16, box: [4, -30, 34, -4], hit: 14 }],
    },
    {
      id: "water",
      color: "red",
      reach: [24, 170],
      weight: 0.7,
      wind: 0.8,
      lasts: 0.6,
      rest: 0.7,
      cool: [3, 4.2],
      cues: [{ at: 0.05, play: (e) => floorPool(e, hero.x, BRIAR) }],
    },
  ],
});
