import { floorBlast, paintedFoe, shoot } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, ShotSpec } from "../../../types/foeMoves";
import { BONE_RAMP, GRAVE_LIGHT, SOUL_RAMP } from "../colors";

const SOUL: ShotSpec = {
  look: { style: "flame", ramp: SOUL_RAMP, size: 4.5 },
  speed: 92,
  hit: 11,
  life: 3,
  homing: 1.5,
};
const SPIKE: FloorBlast = { half: 11, tall: 24, warn: 0.4, live: 0.16, hit: 14, ramp: BONE_RAMP };
const ROW = { count: 7, first: 24, gap: 22, beat: 0.1 } as const;

function raiseRow(e: Enemy): void {
  for (let i = 0; i < ROW.count; i++) {
    floorBlast(e, e.x + e.face * (ROW.first + i * ROW.gap), { ...SPIKE, delay: i * ROW.beat });
  }
}

export const marrowmage = paintedFoe({
  body: { half: 9, tall: 32 },
  role: "caster",
  light: GRAVE_LIGHT,
  gait: { style: "march", speed: 26, keep: 104, back: 60 },
  attacks: [
    {
      id: "soul",
      color: "gold",
      reach: [20, 190],
      wind: 0.62,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.9, 2.9],
      cues: [{ at: 0.03, play: (e) => shoot(e, SOUL, [20, 24]) }],
    },
    {
      id: "spikes",
      color: "red",
      reach: [0, 170],
      wind: 0.72,
      lasts: 0.6,
      rest: 1,
      cool: [2.6, 3.8],
      cues: [{ at: 0.04, play: raiseRow }],
    },
  ],
});
