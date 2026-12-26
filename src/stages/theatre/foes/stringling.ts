import { paintedFoe } from "../../../game/enemies/moveset";
import { LIGHTS } from "../inks";

export const stringling = paintedFoe({
  body: { half: 7, tall: 18 },
  role: "fighter",
  light: LIGHTS.birch,
  gait: { style: "hop", speed: 62, rise: 92, every: 0.52, keep: 24 },
  attacks: [
    {
      id: "swat",
      color: "gold",
      reach: [0, 32],
      wind: 0.52,
      lasts: 0.3,
      rest: 0.8,
      cool: [1.3, 2.2],
      lean: -10,
      pushes: [{ from: 0, to: 0.12, vx: 140 }],
      strikes: [{ from: 0, to: 0.14, box: [0, -16, 13, 0], hit: 9 }],
    },
  ],
});
