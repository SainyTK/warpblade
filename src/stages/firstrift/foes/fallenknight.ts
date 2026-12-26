import { GROUND } from "../../../constants/stage";
import { paintedFoe } from "../../../game/enemies/moveset";
import { dust, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { OATH_LIGHT } from "../colors";

const BLADE_AHEAD = 34;

function thud(e: Enemy): void {
  dust(e.x + e.face * BLADE_AHEAD, GROUND, 6, e.face);
  shake(0.12, 1.8);
  sfx.boom();
}

export const fallenknight = paintedFoe({
  body: { half: 9, tall: 37 },
  role: "fighter",
  light: OATH_LIGHT,
  gait: { style: "march", speed: 27, keep: 32 },
  attacks: [
    {
      id: "fell",
      color: "gold",
      reach: [0, 52],
      wind: 0.98,
      lasts: 0.45,
      rest: 1.05,
      cool: [1.7, 2.6],
      lean: 8,
      pushes: [{ from: 0, to: 0.1, vx: 130 }],
      strikes: [{ from: 0, to: 0.16, box: [2, -46, 43, 0], hit: 13 }],
      cues: [{ at: 0.04, play: thud }],
    },
  ],
  more: { material: "armour" },
});
