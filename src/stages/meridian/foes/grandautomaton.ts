import { fireBeam, floorWave, paintedFoe, phaseOf } from "../../../game/enemies/moveset";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { Beam, FloorWave } from "../../../types/foeMoves";
import { BRASS, FURNACE, LIGHTS } from "../inks";
import { rainGears, rollGear } from "./looseGears";

const RING: FloorWave = { speed: 160, reach: 110, tall: 14, half: 7, hit: 12, ramp: BRASS };
const FIRE: Beam = {
  from: [6, 49],
  length: 260,
  half: 6,
  warn: 0.55,
  live: 0.95,
  hit: 19,
  ramp: FURNACE,
  sweep: [-0.95, -0.12],
};
const FALLS: Readonly<Record<1 | 2 | 3, readonly number[]>> = {
  1: [0, -44, 44],
  2: [0, -44, 44, 88],
  3: [0, 46, -46, 92, -92],
};
const FALL_BEAT = 0.16;

function toll(e: Enemy): void {
  shake(0.24, 3);
  floorWave(e, RING, e.face, 50);
}

function quake(e: Enemy): void {
  shake(0.3, 3.4);
  sfx.boom();
  rainGears(e, FALLS[phaseOf(e)], FALL_BEAT);
}

export const grandautomaton = paintedFoe({
  body: { half: 30, tall: 82 },
  role: "brute",
  light: LIGHTS.brass,
  gait: { style: "march", speed: 26, keep: 60, back: 28 },
  attacks: [
    {
      id: "sweep",
      color: "gold",
      reach: [0, 82],
      weight: 1.5,
      wind: 0.68,
      lasts: 0.4,
      rest: 0.7,
      cool: [1, 1.7],
      pushes: [{ from: 0, to: 0.12, vx: 90 }],
      strikes: [{ from: 0.02, to: 0.18, box: [0, -62, 66, -18], hit: 16 }],
    },
    {
      id: "hammer",
      color: "red",
      reach: [0, 80],
      wind: 0.95,
      lasts: 0.5,
      rest: 1,
      cool: [1.4, 2.2],
      pushes: [{ from: 0, to: 0.12, vx: 120 }],
      strikes: [{ from: 0.03, to: 0.2, box: [8, -84, 61, 0], hit: 21 }],
      cues: [{ at: 0.06, play: toll }],
    },
    {
      id: "stomp",
      color: "red",
      reach: [30, 200],
      weight: 0.8,
      wind: 0.8,
      lasts: 0.6,
      rest: 0.8,
      cool: [1.6, 2.4],
      cues: [{ at: 0, play: quake }],
    },
    {
      id: "gears",
      color: "gold",
      phase: 2,
      reach: [70, 220],
      wind: 0.62,
      lasts: 0.5,
      rest: 0.6,
      cool: [1.2, 2],
      cues: [{ at: 0.04, play: (e) => rollGear(e, 40) }],
    },
    {
      id: "furnace",
      color: "red",
      phase: 2,
      reach: [40, 220],
      weight: 0.8,
      wind: 0.6,
      lasts: 1.6,
      rest: 0.9,
      cool: [1.8, 2.8],
      cues: [{ at: 0, play: (e) => fireBeam(e, FIRE) }],
    },
  ],
  more: { material: "armour" },
});
