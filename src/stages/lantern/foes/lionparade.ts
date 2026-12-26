import { GROUND } from "../../../constants/stage";
import { clampStageX, summonFoe } from "../../../game/adventure";
import { paintedFoe } from "../../../game/enemies/moveset";
import { game } from "../../../game/state";
import { dust } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import { hex } from "../../../utils/color";
import { onFall } from "./lastWord";

const PERFORMERS = { places: [-16, 16], lift: -190, drift: 46, xpShare: 0.2 } as const;
const FIELD_EDGE = 12;

function performersJumpOut(e: Enemy): void {
  for (const place of PERFORMERS.places) {
    const x = clampStageX(e.x + place, FIELD_EDGE);
    const performer = summonFoe("paperling", x, GROUND, PERFORMERS.xpShare);
    Object.assign(performer, { vy: PERFORMERS.lift, vx: Math.sign(place) * PERFORMERS.drift });
    game.enemies.push(performer);
    dust(x, GROUND, 4);
  }
}

export const lionparade = paintedFoe({
  body: { half: 25, tall: 40 },
  role: "brute",
  light: hex("#5a8aff"),
  gait: { style: "march", speed: 34, keep: 46 },
  attacks: [
    {
      id: "bite",
      color: "gold",
      reach: [0, 80],
      wind: 0.72,
      lasts: 0.38,
      rest: 1,
      cool: [1.4, 2.2],
      lean: -14,
      pushes: [{ from: 0, to: 0.14, vx: 130 }],
      strikes: [{ from: 0.02, to: 0.18, box: [10, -40, 54, -4], hit: 15 }],
    },
    {
      id: "charge",
      color: "red",
      reach: [70, 300],
      weight: 1,
      wind: 1,
      lasts: 1.05,
      rest: 1.6,
      cool: [2.6, 3.8],
      lean: -18,
      pushes: [{ from: 0, to: 0.98, vx: 280 }],
      strikes: [{ from: 0, to: 0.98, box: [-24, -32, 40, 0], hit: 14 }],
    },
  ],
  always: (e) => onFall(e, performersJumpOut),
});
