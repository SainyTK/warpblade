import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import { shake } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { TIDE } from "../colors";

const WAVE: FloorWave = { speed: 165, reach: 110, tall: 13, half: 6, hit: 12, ramp: TIDE };
const ANCHOR_AHEAD = 34;

function crash(e: Enemy): void {
  shake(0.3, 3);
  floorWave(e, WAVE, e.face, ANCHOR_AHEAD);
  floorWave(e, WAVE, -e.face, -ANCHOR_AHEAD + WAVE.half);
}

export const anchorhulk = paintedFoe({
  body: { half: 17, tall: 52 },
  role: "brute",
  light: hex("#ff7a4a"),
  gait: { style: "march", speed: 24, keep: 40 },
  attacks: [
    {
      id: "swing",
      color: "gold",
      reach: [0, 74],
      wind: 0.78,
      lasts: 0.4,
      rest: 1,
      cool: [1.4, 2.2],
      lean: -10,
      pushes: [{ from: 0, to: 0.14, vx: 90 }],
      strikes: [{ from: 0.02, to: 0.18, box: [0, -44, 62, -6], hit: 17 }],
    },
    {
      id: "slam",
      color: "red",
      reach: [0, 130],
      wind: 1,
      lasts: 0.45,
      rest: 1.5,
      cool: [2, 3],
      pushes: [{ from: 0, to: 0.06, vx: 120 }],
      strikes: [{ from: 0.02, to: 0.16, box: [4, -50, 52, 0], hit: 22 }],
      cues: [{ at: 0.04, play: crash }],
    },
  ],
  more: { material: "armour" },
});
