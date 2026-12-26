import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const starblob = paintedFoe({
  body: { half: 8, tall: 15 },
  role: "fighter",
  light: hex("#ffd84a"),
  gait: { style: "hop", speed: 74, rise: 150, every: 0.78, keep: 42 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 46],
      wind: 0.55,
      lasts: 0.38,
      rest: 0.7,
      cool: [1.9, 2.9],
      lean: -10,
      pushes: [{ from: 0, to: 0.2, vx: 150 }],
      strikes: [{ from: 0.02, to: 0.2, box: [-2, -13, 14, 0], hit: 7 }],
    },
  ],
});
