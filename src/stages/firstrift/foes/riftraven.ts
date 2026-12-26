import { paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { RAMPS } from "../../../vfx";
import { SHADE_LIGHT } from "../colors";
import { warpFoe } from "../warp";

const SLIPS_AT = 0.16;
const BEHIND = 74;
const ABOVE = 62;

function slip(e: Enemy): void {
  const side = Math.sign(hero.x - e.x) || e.face;
  warpFoe(e, hero.x + side * BEHIND, hero.y - ABOVE, 0, RAMPS.violet);
}

export const riftraven = paintedFoe({
  body: { half: 10, tall: 18 },
  role: "flyer",
  light: SHADE_LIGHT,
  gait: { style: "float", speed: 88, height: 34, orbit: 74, bob: 8 },
  attacks: [
    {
      id: "slip",
      color: "gold",
      reach: [0, 130],
      lift: 120,
      wind: 0.74,
      lasts: 0.44,
      rest: 0.75,
      cool: [2.1, 3.3],
      warns: [{ at: SLIPS_AT, play: slip }],
      pushes: [{ from: 0, to: 0.36, home: 270 }],
      strikes: [{ from: 0, to: 0.36, box: [-6, -7, 16, 8], hit: 9 }],
    },
  ],
});
