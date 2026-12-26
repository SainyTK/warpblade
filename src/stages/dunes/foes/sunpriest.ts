import { floorBlast, paintedFoe, shoot } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, ShotSpec } from "../../../types/foeMoves";
import { NOON, NOON_RAMP } from "../colors";

const DISC: ShotSpec = { look: { style: "ring", ramp: NOON_RAMP, size: 5 }, speed: 150, hit: 10 };
const PILLAR: FloorBlast = { half: 13, tall: 110, warn: 0.75, live: 0.16, hit: 12, ramp: NOON_RAMP };
const NEXT_PILLAR: FloorBlast = { ...PILLAR, warn: 0.6 };

const callPillar =
  (spec: FloorBlast) =>
  (e: Enemy): void =>
    floorBlast(e, hero.x, spec);

export const sunpriest = paintedFoe({
  body: { half: 9, tall: 36 },
  role: "caster",
  light: NOON,
  gait: { style: "march", speed: 28, keep: 112, back: 66 },
  attacks: [
    {
      id: "disc",
      color: "gold",
      reach: [20, 180],
      wind: 0.62,
      lasts: 0.4,
      rest: 0.8,
      cool: [2.2, 3.2],
      cues: [{ at: 0.03, play: (e) => shoot(e, DISC, [22, 26]) }],
    },
    {
      id: "noon",
      color: "red",
      reach: [0, 200],
      wind: 0.8,
      lasts: 0.9,
      rest: 1,
      cool: [3.4, 4.6],
      warns: [{ at: 0.05, play: callPillar(PILLAR) }],
      cues: [
        { at: 0.05, play: callPillar(NEXT_PILLAR) },
        { at: 0.5, play: callPillar(NEXT_PILLAR) },
      ],
    },
  ],
});
