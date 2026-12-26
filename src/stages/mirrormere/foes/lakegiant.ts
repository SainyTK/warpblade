import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { WATER } from "../colors";
import { lastWave } from "./effects/lastWave";
import { whenFallen } from "./effects/whenFallen";

const SURGE: FloorWave = { speed: 150, reach: 140, tall: 13, half: 8, hit: 13, ramp: WATER };

function surge(e: Enemy): void {
  floorWave(e, SURGE, e.face, 34);
  floorWave(e, SURGE, -e.face, 14);
}

export const lakegiant = paintedFoe({
  body: { half: 18, tall: 54 },
  role: "brute",
  light: hex("#6ab8ff"),
  gait: { style: "march", speed: 20, keep: 38 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 68],
      wind: 0.76,
      lasts: 0.44,
      rest: 0.9,
      cool: [1.4, 2.2],
      lean: -6,
      pushes: [{ from: 0, to: 0.14, vx: 120 }],
      strikes: [{ from: 0.03, to: 0.2, box: [2, -36, 48, -4], hit: 18 }],
    },
    {
      id: "slam",
      color: "red",
      reach: [0, 130],
      wind: 1,
      lasts: 0.5,
      rest: 1.2,
      cool: [2.6, 3.8],
      strikes: [{ from: 0, to: 0.14, box: [2, -46, 42, 0], hit: 21 }],
      cues: [{ at: 0.02, play: surge }],
    },
  ],
  always: (e) => whenFallen(e, lastWave),
});
