import { floorBlast, paintedFoe, shoot } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, ShotSpec } from "../../../types/foeMoves";
import { LIGHTS, SPARK } from "../inks";
import { lendShield } from "./shield";

const BALL: ShotSpec = {
  look: { style: "orb", ramp: SPARK, size: 4.5 },
  speed: 112,
  homing: 1,
  life: 2.4,
  hit: 11,
};
const SURGE = { bolts: 5, start: 26, gap: 27, beat: 0.13 } as const;
const BOLT: FloorBlast = { half: 11, tall: 46, warn: 0.34, live: 0.14, hit: 14, ramp: SPARK };

function surge(e: Enemy): void {
  for (let i = 0; i < SURGE.bolts; i++) {
    floorBlast(e, e.x + e.face * (SURGE.start + i * SURGE.gap), { ...BOLT, delay: i * SURGE.beat });
  }
}

export const arcdynamo = paintedFoe({
  body: { half: 10, tall: 35 },
  role: "caster",
  light: LIGHTS.spark,
  gait: { style: "march", speed: 26, keep: 116, back: 60 },
  attacks: [
    {
      id: "orb",
      color: "gold",
      reach: [30, 150],
      wind: 0.62,
      lasts: 0.4,
      rest: 0.6,
      cool: [1.7, 2.6],
      cues: [{ at: 0, play: (e) => shoot(e, BALL, [16, 24]) }],
    },
    {
      id: "surge",
      color: "red",
      reach: [0, 150],
      weight: 0.8,
      wind: 0.8,
      lasts: 0.7,
      rest: 0.8,
      cool: [2.4, 3.4],
      cues: [{ at: 0, play: surge }],
    },
  ],
  always: lendShield,
  more: { material: "armour" },
});
