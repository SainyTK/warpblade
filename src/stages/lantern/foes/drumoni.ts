import { floorWave, paintedFoe, shootFan } from "../../../game/enemies/moveset";
import { shake } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave, ShotSpec } from "../../../types/foeMoves";
import { DRUM_SHOCK, FAIR_LIGHT } from "../colors";

const LANDING: FloorWave = { speed: 170, reach: 110, tall: 13, half: 7, hit: 12, ramp: DRUM_SHOCK };
const DRUM_ROLL: ShotSpec = { look: { style: "ring", ramp: DRUM_SHOCK, size: 7 }, speed: 125, hit: 11, life: 2.4 };

function land(e: Enemy): void {
  shake(0.3, 3.5);
  floorWave(e, LANDING, 1, 16);
  floorWave(e, LANDING, -1, 16);
}

export const drumoni = paintedFoe({
  body: { half: 18, tall: 54 },
  role: "brute",
  light: FAIR_LIGHT,
  gait: { style: "march", speed: 34, keep: 46 },
  attacks: [
    {
      id: "swing",
      color: "gold",
      reach: [0, 82],
      wind: 0.68,
      lasts: 0.38,
      rest: 0.8,
      cool: [1, 1.7],
      lean: -12,
      pushes: [{ from: 0, to: 0.14, vx: 140 }],
      strikes: [{ from: 0.02, to: 0.18, box: [0, -44, 58, -8], hit: 16 }],
    },
    {
      id: "drum",
      color: "gold",
      reach: [50, 240],
      weight: 0.8,
      wind: 0.75,
      lasts: 0.45,
      rest: 0.7,
      cool: [1.4, 2.2],
      cues: [{ at: 0.02, play: (e) => shootFan(e, DRUM_ROLL, [20, 34], 3, 0.6) }],
    },
    {
      id: "leap",
      color: "red",
      phase: 2,
      reach: [50, 260],
      wind: 0.8,
      lasts: 0.85,
      rest: 1.1,
      cool: [1.8, 2.6],
      leap: { height: 80, until: 0.68 },
      strikes: [{ from: 0.54, to: 0.78, box: [-22, -46, 22, 0], hit: 19 }],
      cues: [{ at: 0.68, play: land }],
    },
  ],
});
