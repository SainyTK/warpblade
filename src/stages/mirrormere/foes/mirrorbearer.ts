import { fireBeam, paintedFoe } from "../../../game/enemies/moveset";
import type { Beam } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { SILVER } from "../colors";

const FLASH_WIND = 0.85;
const GLARE: Beam = {
  from: [23, 17],
  length: 118,
  half: 8,
  warn: FLASH_WIND,
  live: 0.32,
  hit: 17,
  ramp: SILVER,
  sweep: [0, 0],
};

export const mirrorbearer = paintedFoe({
  body: { half: 11, tall: 34 },
  role: "guard",
  light: hex("#d0e0ff"),
  gait: { style: "march", speed: 26, keep: 34 },
  guards: true,
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 44],
      wind: 0.62,
      lasts: 0.4,
      rest: 0.85,
      cool: [1.3, 2.1],
      lean: -8,
      pushes: [{ from: 0, to: 0.1, vx: 110 }],
      strikes: [{ from: 0.04, to: 0.18, box: [0, -28, 32, 0], hit: 15 }],
    },
    {
      id: "flash",
      color: "red",
      reach: [30, 125],
      weight: 0.8,
      wind: FLASH_WIND,
      lasts: 0.5,
      rest: 1,
      cool: [2.4, 3.6],
      warns: [{ at: 0, play: (e) => fireBeam(e, GLARE) }],
    },
  ],
  more: { material: "armour" },
});
