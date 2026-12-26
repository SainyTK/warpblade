import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { MOLTEN } from "../colors";
import { coreBlast } from "./effects/coreBlast";
import { whenFallen } from "./effects/whenFallen";

const QUAKE: FloorWave = { speed: 165, reach: 120, tall: 12, half: 7, hit: 13, ramp: MOLTEN };

function quake(e: Enemy): void {
  floorWave(e, QUAKE, e.face, 34);
  floorWave(e, QUAKE, -e.face, 14);
}

export const meteorgolem = paintedFoe({
  body: { half: 18, tall: 50 },
  role: "brute",
  light: hex("#ff7a30"),
  gait: { style: "march", speed: 22, keep: 36 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 60],
      wind: 0.72,
      lasts: 0.42,
      rest: 0.9,
      cool: [1.4, 2.2],
      lean: -8,
      pushes: [{ from: 0, to: 0.12, vx: 90 }],
      strikes: [{ from: 0.03, to: 0.18, box: [4, -34, 48, -2], hit: 18 }],
    },
    {
      id: "slam",
      color: "red",
      reach: [0, 120],
      wind: 0.98,
      lasts: 0.5,
      rest: 1.2,
      cool: [2.6, 3.8],
      lean: -4,
      strikes: [{ from: 0, to: 0.14, box: [2, -44, 40, 0], hit: 21 }],
      cues: [{ at: 0.02, play: quake }],
    },
  ],
  always: (e) => whenFallen(e, coreBlast),
  more: { material: "armour" },
});
