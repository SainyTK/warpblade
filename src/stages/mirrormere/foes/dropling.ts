import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const dropling = paintedFoe({
  body: { half: 7, tall: 13 },
  role: "fighter",
  light: hex("#7fd0ff"),
  gait: { style: "march", speed: 40, keep: 22 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 38],
      wind: 0.55,
      lasts: 0.36,
      rest: 0.7,
      cool: [1.4, 2.3],
      lean: -10,
      pushes: [{ from: 0, to: 0.18, vx: 150 }],
      strikes: [{ from: 0.02, to: 0.18, box: [-2, -13, 11, 0], hit: 9 }],
    },
  ],
});
