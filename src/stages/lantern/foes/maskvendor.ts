import { callFoes, floorBlast, paintedFoe, shootFan } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { FloorBlast, ShotSpec } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { LAMP_FIRE, MASKS } from "../colors";

const THROWN: ShotSpec = {
  look: { style: "card", ramp: MASKS, size: 5 },
  speed: 118,
  hit: 10,
  homing: 0.55,
  life: 2.4,
};
const BARGAIN: FloorBlast = { half: 20, tall: 44, warn: 1, live: 0.2, hit: 15, ramp: LAMP_FIRE };

export const maskvendor = paintedFoe({
  body: { half: 10, tall: 32 },
  role: "caster",
  light: hex("#ffd84a"),
  gait: { style: "march", speed: 28, keep: 118, back: 72 },
  attacks: [
    {
      id: "throw",
      color: "gold",
      reach: [30, 210],
      wind: 0.65,
      lasts: 0.4,
      rest: 0.7,
      cool: [1.8, 2.8],
      cues: [{ at: 0.02, play: (e) => shootFan(e, THROWN, [16, 26], 2, 0.5) }],
    },
    {
      id: "sale",
      color: "red",
      reach: [0, 230],
      weight: 0.9,
      wind: 1,
      lasts: 0.6,
      rest: 1,
      cool: [4, 5.5],
      warns: [{ at: 0, play: (e) => floorBlast(e, hero.x, BARGAIN) }],
      cues: [{ at: 0, play: (e) => callFoes(e, { type: "paperling", count: 2, spread: 26, most: 5 }) }],
    },
  ],
});
