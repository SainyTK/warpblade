import { floorWave, paintedFoe, shootFan } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave, ShotSpec } from "../../../types/foeMoves";
import { FOX_FIRE, FOX_LIGHT } from "../colors";

const ONLY_AFTER_ANOTHER = [-1, -1] as const;
const FOXFIRE: ShotSpec = {
  look: { style: "flame", ramp: FOX_FIRE, size: 4.5 },
  speed: 115,
  hit: 11,
  homing: 0.6,
  life: 3,
};
const LANDING: FloorWave = { speed: 180, reach: 110, tall: 13, half: 7, hit: 12, ramp: FOX_FIRE };

function land(e: Enemy): void {
  floorWave(e, LANDING, 1, 16);
  floorWave(e, LANDING, -1, 16);
}

export const ninetail = paintedFoe({
  body: { half: 15, tall: 66 },
  role: "brute",
  light: FOX_LIGHT,
  gait: { style: "march", speed: 44, keep: 56 },
  attacks: [
    {
      id: "claw",
      color: "gold",
      reach: [0, 100],
      wind: 0.6,
      lasts: 0.34,
      rest: 0.6,
      cool: [0.9, 1.6],
      lean: -14,
      pushes: [{ from: 0, to: 0.14, vx: 200 }],
      strikes: [{ from: 0.02, to: 0.18, box: [0, -50, 56, -8], hit: 15 }],
      then: "sweep",
    },
    {
      id: "sweep",
      color: "red",
      reach: ONLY_AFTER_ANOTHER,
      wind: 0.72,
      lasts: 0.4,
      rest: 1,
      cool: [1.1, 1.8],
      strikes: [{ from: 0.02, to: 0.2, box: [-60, -14, 84, 0], hit: 15 }],
    },
    {
      id: "puff",
      color: "gold",
      reach: [60, 280],
      wind: 0.8,
      lasts: 0.5,
      rest: 0.7,
      cool: [1.4, 2.2],
      cues: [{ at: 0.04, play: (e) => shootFan(e, FOXFIRE, [24, 52], 4, 1) }],
    },
    {
      id: "pounce",
      color: "red",
      phase: 2,
      reach: [60, 280],
      wind: 0.72,
      lasts: 0.8,
      rest: 1,
      cool: [1.4, 2.2],
      lean: -16,
      leap: { height: 60, until: 0.58 },
      strikes: [{ from: 0.4, to: 0.68, box: [-20, -46, 30, 0], hit: 19 }],
      cues: [{ at: 0.58, play: land }],
    },
  ],
});
