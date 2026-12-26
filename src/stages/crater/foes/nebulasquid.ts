import { floorPool, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorPool, ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { NEBULA } from "../colors";

const POOL: FloorPool = { half: 19, seconds: 3, every: 1.1, hit: 3, ramp: NEBULA };
const FALL_TIME = 0.8;

function dropInk(e: Enemy): void {
  const ink: ShotSpec = {
    look: { style: "bubble", ramp: NEBULA, size: 6 },
    speed: 0,
    gravity: 320,
    hit: 7,
    ends: (x) => floorPool(e, x, POOL),
  };
  lob(e, ink, [0, -14], hero.x, FALL_TIME);
}

export const nebulasquid = paintedFoe({
  body: { half: 11, tall: 28 },
  role: "flyer",
  light: hex("#ff6ab0"),
  gait: { style: "float", speed: 58, height: 26, orbit: 16, bob: 6 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 26],
      lift: 84,
      wind: 0.6,
      lasts: 0.36,
      rest: 0.8,
      cool: [1.5, 2.3],
      lean: 6,
      pushes: [{ from: 0, to: 0.14, vx: 100, vy: 120 }],
      strikes: [{ from: 0.02, to: 0.2, box: [-12, 0, 13, 18], hit: 11 }],
    },
    {
      id: "ink",
      color: "red",
      reach: [0, 130],
      lift: 110,
      weight: 0.6,
      wind: 0.75,
      lasts: 0.9,
      rest: 0.7,
      cool: [8, 10],
      cues: [{ at: 0.02, play: dropInk }],
    },
  ],
});
