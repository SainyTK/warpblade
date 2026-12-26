import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import { shake } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { DRUM_SHOCK } from "../colors";

const BEAT: FloorWave = { speed: 160, reach: 96, tall: 12, half: 6, hit: 9, ramp: DRUM_SHOCK };

function boom(e: Enemy): void {
  shake(0.2, 2);
  floorWave(e, BEAT, 1);
  floorWave(e, BEAT, -1);
}

export const bellydrummer = paintedFoe({
  body: { half: 12, tall: 30 },
  role: "guard",
  light: hex("#4ad0c0"),
  gait: { style: "march", speed: 30, keep: 28, back: 14 },
  guards: true,
  attacks: [
    {
      id: "bump",
      color: "gold",
      reach: [0, 48],
      wind: 0.6,
      lasts: 0.34,
      rest: 0.8,
      cool: [1.3, 2.1],
      lean: -16,
      pushes: [{ from: 0, to: 0.16, vx: 170 }],
      strikes: [{ from: 0, to: 0.18, box: [0, -26, 24, -2], hit: 12 }],
    },
    {
      id: "boom",
      color: "red",
      reach: [0, 76],
      weight: 0.6,
      wind: 0.85,
      lasts: 0.4,
      rest: 1,
      cool: [3, 4.4],
      cues: [{ at: 0.02, play: boom }],
    },
  ],
});
