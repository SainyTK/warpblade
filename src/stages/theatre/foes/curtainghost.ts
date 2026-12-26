import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { FloorWave } from "../../../types/foeMoves";
import { ramp } from "../../../utils/color";
import { LIGHTS } from "../inks";

const HEM: FloorWave = {
  speed: 130,
  reach: 34,
  tall: 11,
  half: 6,
  hit: 9,
  ramp: ramp(["#160a2c", "#3c1c74", "#7440c0", "#b48aff", "#f4ecff"]),
};

function billow(e: Enemy): void {
  shake(0.12, 1.4);
  sfx.boom();
  floorWave(e, HEM, 1, 12);
  floorWave(e, HEM, -1, 12);
}

export const curtainghost = paintedFoe({
  body: { half: 11, tall: 30 },
  role: "flyer",
  light: LIGHTS.violet,
  gait: { style: "float", speed: 78, height: 50, orbit: 8, bob: 5 },
  attacks: [
    {
      id: "drop",
      color: "red",
      reach: [0, 26],
      lift: 120,
      weight: 2,
      wind: 0.72,
      lasts: 0.5,
      rest: 1,
      cool: [1.8, 2.8],
      pushes: [{ from: 0, to: 0.2, vx: 0, vy: 420 }],
      strikes: [{ from: 0, to: 0.26, box: [-17, -12, 17, 16], hit: 16 }],
      cues: [{ at: 0.17, play: billow }],
    },
    {
      id: "sweep",
      color: "gold",
      reach: [26, 100],
      lift: 120,
      wind: 0.56,
      lasts: 0.44,
      rest: 0.8,
      cool: [1.5, 2.4],
      lean: -22,
      pushes: [{ from: 0, to: 0.34, home: 220 }],
      strikes: [{ from: 0, to: 0.36, box: [-8, -12, 20, 12], hit: 12 }],
    },
  ],
});
