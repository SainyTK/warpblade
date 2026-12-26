import { paintedFoe } from "../../../game/enemies/moveset";
import { LIGHTS } from "../inks";

export const coglet = paintedFoe({
  body: { half: 8, tall: 16 },
  role: "fighter",
  light: LIGHTS.brass,
  gait: { style: "march", speed: 34, keep: 30 },
  attacks: [
    {
      id: "roll",
      color: "gold",
      reach: [0, 60],
      wind: 0.54,
      lasts: 0.48,
      rest: 0.8,
      cool: [2, 3],
      lean: -24,
      pushes: [{ from: 0, to: 0.4, vx: 150 }],
      strikes: [{ from: 0, to: 0.4, box: [-8, -15, 9, 0], hit: 7 }],
    },
  ],
  more: { material: "armour" },
});
