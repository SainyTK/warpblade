import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { LAMP_FIRE } from "../colors";

const LANDING: FloorWave = { speed: 150, reach: 44, tall: 10, half: 5, hit: 9, ramp: LAMP_FIRE };

function land(e: Enemy): void {
  floorWave(e, LANDING, 1, 6);
  floorWave(e, LANDING, -1, 6);
}

export const stiltreveler = paintedFoe({
  body: { half: 8, tall: 52 },
  role: "fighter",
  light: hex("#ffe05a"),
  gait: { style: "march", speed: 44, keep: 56, back: 34 },
  attacks: [
    {
      id: "kick",
      color: "gold",
      reach: [0, 78],
      wind: 0.6,
      lasts: 0.34,
      rest: 0.8,
      cool: [1.4, 2.2],
      pushes: [{ from: 0, to: 0.1, vx: 100 }],
      strikes: [{ from: 0.02, to: 0.16, box: [6, -24, 52, -2], hit: 11 }],
    },
    {
      id: "vault",
      color: "red",
      reach: [60, 230],
      wind: 0.75,
      lasts: 0.8,
      rest: 1.1,
      cool: [2.8, 4],
      leap: { height: 78, until: 0.66 },
      strikes: [{ from: 0.5, to: 0.74, box: [-11, -46, 11, 0], hit: 11 }],
      cues: [{ at: 0.66, play: land }],
    },
  ],
});
