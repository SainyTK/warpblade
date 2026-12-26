import { GROUND } from "../../../constants/stage";
import { floorBlast, paintedFoe } from "../../../game/enemies/moveset";
import { dust, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { OATH_LIGHT, STEEL } from "../colors";

const SWORDS = { half: 12, tall: 46, warn: 0.34, live: 0.16, hit: 12, ramp: STEEL } as const;
const FIRST = 34;
const STEP = 27;
const BEAT = 0.13;
const COUNT = 6;

function raiseSwords(e: Enemy): void {
  for (let i = 0; i < COUNT; i++) {
    floorBlast(e, e.x + e.face * (FIRST + i * STEP), { ...SWORDS, delay: i * BEAT });
  }
  shake(0.3, 2.4);
}

function pound(e: Enemy): void {
  dust(e.x + e.face * 32, GROUND, 8, e.face);
  shake(0.2, 3);
  sfx.boom();
}

export const oathgolem = paintedFoe({
  body: { half: 19, tall: 54 },
  role: "brute",
  light: OATH_LIGHT,
  gait: { style: "march", speed: 19, keep: 46 },
  attacks: [
    {
      id: "punch",
      color: "gold",
      reach: [0, 58],
      wind: 0.78,
      lasts: 0.44,
      rest: 1,
      cool: [1.9, 2.8],
      lean: -8,
      pushes: [{ from: 0, to: 0.12, vx: 110 }],
      strikes: [{ from: 0.02, to: 0.2, box: [4, -48, 42, 0], hit: 14 }],
      cues: [{ at: 0.06, play: pound }],
    },
    {
      id: "swords",
      color: "red",
      reach: [36, 210],
      wind: 0.9,
      lasts: 1.3,
      rest: 1,
      cool: [3.1, 4.2],
      cues: [{ at: 0.01, play: raiseSwords }],
    },
  ],
  more: { material: "armour" },
});
