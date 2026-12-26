import { floorBlast, floorPool, paintedFoe, shoot } from "../../../game/enemies/moveset";
import { asFoe } from "../../../game/foeFx";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, FloorPool, ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { GHOST_FIRE } from "../colors";
import { onFall } from "./lastWord";

const SPILL: FloorBlast = { half: 15, tall: 24, warn: 0.85, live: 0.18, hit: 10, ramp: GHOST_FIRE };
const BURNING_OIL: FloorPool = { half: 15, seconds: 3, every: 0.9, hit: 5, ramp: GHOST_FIRE };
const FLAME: ShotSpec = { look: { style: "flame", ramp: GHOST_FIRE, size: 4 }, speed: 120, hit: 10 };

function spillOil(e: Enemy): void {
  const { x } = e;
  let left = SPILL.warn;
  floorBlast(e, x, SPILL);
  game.fx.push({
    update(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      asFoe(() => floorPool(e, x, BURNING_OIL), e, "red");
      return false;
    },
    draw() {},
  });
}

export const chochin = paintedFoe({
  body: { half: 9, tall: 24 },
  role: "flyer",
  light: hex("#6ac4ff"),
  gait: { style: "float", speed: 52, height: 18, orbit: 78, bob: 7 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [18, 160],
      lift: 90,
      wind: 0.62,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.8, 2.8],
      lean: -12,
      cues: [{ at: 0.02, play: (e) => shoot(e, FLAME, [10, 0]) }],
    },
  ],
  always: (e) => onFall(e, spillOil),
});
