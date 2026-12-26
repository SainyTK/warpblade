import { paintedFoe, shoot } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, ShotSpec } from "../../../types/foeMoves";
import { NOON, THORN_RAMP } from "../colors";
import { burstsOnDeath } from "./lastBurst";
import { shadedByNoon } from "./noonWard";

const NEEDLE: ShotSpec = { look: { style: "needle", ramp: THORN_RAMP, size: 3.6 }, speed: 165, hit: 12, life: 0.75 };
const LAST_BLOOM: FloorBlast = { half: 27, tall: 34, warn: 0.9, live: 0.14, hit: 15, ramp: THORN_RAMP };
const NEEDLE_HEIGHT = 12;
const LEVEL = 0;

function throwNeedles(e: Enemy): void {
  shoot(e, NEEDLE, [14, NEEDLE_HEIGHT], LEVEL);
  shoot(e, NEEDLE, [-14, NEEDLE_HEIGHT], Math.PI);
}

export const cactusidol = paintedFoe({
  body: { half: 11, tall: 34 },
  role: "guard",
  light: NOON,
  gait: { style: "march", speed: 22, keep: 30 },
  guards: true,
  attacks: [
    {
      id: "punch",
      color: "gold",
      reach: [0, 44],
      wind: 0.62,
      lasts: 0.4,
      rest: 0.85,
      cool: [1.2, 2],
      lean: -8,
      pushes: [{ from: 0, to: 0.1, vx: 100 }],
      strikes: [{ from: 0.03, to: 0.18, box: [2, -26, 28, 0], hit: 15 }],
    },
    {
      id: "needles",
      color: "red",
      reach: [0, 90],
      weight: 0.7,
      wind: 0.85,
      lasts: 0.5,
      rest: 1.1,
      cool: [2.4, 3.4],
      strikes: [{ from: 0, to: 0.16, box: [-28, -38, 28, 0], hit: 16 }],
      cues: [{ at: 0.02, play: throwNeedles }],
    },
  ],
  always: (e) => burstsOnDeath(e, LAST_BLOOM),
  more: { takes: shadedByNoon },
});
