import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const pendulumknight = paintedFoe({
  body: { half: 10, tall: 38 },
  role: "fighter",
  light: hex("#ffc070"),
  gait: { style: "march", speed: 30, keep: 26 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 40],
      wind: 0.6,
      lasts: 0.35,
      rest: 0.6,
      cool: [1.2, 2],
      pushes: [{ from: 0, to: 0.12, vx: 90 }],
      strikes: [{ from: 0.02, to: 0.16, box: [0, -38, 36, 0], hit: 14 }],
    },
  ],
});
