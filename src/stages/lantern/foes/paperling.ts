import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const paperling = paintedFoe({
  body: { half: 7, tall: 18 },
  role: "fighter",
  light: hex("#f4f0ff"),
  gait: { style: "march", speed: 48, keep: 20 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 30],
      wind: 0.52,
      lasts: 0.3,
      rest: 0.7,
      cool: [1.3, 2.2],
      lean: -10,
      pushes: [{ from: 0, to: 0.1, vx: 110 }],
      strikes: [{ from: 0.02, to: 0.16, box: [0, -16, 22, 0], hit: 7 }],
    },
  ],
});
