import { floorBlast, paintedFoe, shoot } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, ShotSpec } from "../../../types/foeMoves";
import { BONE_RAMP, GRAVE_LIGHT } from "../colors";

const PEBBLE: ShotSpec = { look: { style: "stone", ramp: BONE_RAMP, size: 4.5 }, speed: 235, hit: 13 };
const AIR_TIME = 0.52;
const PALM: FloorBlast = { half: 27, tall: 28, warn: AIR_TIME, live: 0.14, hit: 21, ramp: BONE_RAMP };

const markPalm = (e: Enemy): void => floorBlast(e, hero.x, PALM);

export const titanhand = paintedFoe({
  body: { half: 19, tall: 34 },
  role: "brute",
  light: GRAVE_LIGHT,
  gait: { style: "march", speed: 28, keep: 48 },
  attacks: [
    {
      id: "flick",
      color: "gold",
      reach: [0, 190],
      wind: 0.66,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.5, 2.3],
      strikes: [{ from: 0, to: 0.12, box: [8, -26, 33, -2], hit: 15 }],
      cues: [{ at: 0.02, play: (e) => shoot(e, PEBBLE, [30, 17]) }],
    },
    {
      id: "slam",
      color: "red",
      reach: [0, 160],
      wind: 0.85,
      lasts: 0.8,
      rest: 1.4,
      cool: [2.4, 3.4],
      leap: { height: 74, until: AIR_TIME },
      cues: [{ at: 0, play: markPalm }],
    },
  ],
});
