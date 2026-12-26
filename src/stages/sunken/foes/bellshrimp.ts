import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const bellshrimp = paintedFoe({
  body: { half: 7, tall: 16 },
  role: "fighter",
  light: hex("#ffb060"),
  gait: { style: "hop", speed: 74, rise: 126, every: 0.72, keep: 24 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 36],
      wind: 0.55,
      lasts: 0.3,
      rest: 0.75,
      cool: [1.3, 2.2],
      lean: -10,
      pushes: [{ from: 0, to: 0.14, vx: 130 }],
      strikes: [{ from: 0.02, to: 0.2, box: [-4, -14, 18, -1], hit: 9 }],
    },
  ],
});
