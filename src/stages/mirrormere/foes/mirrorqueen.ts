import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const mirrorqueen = paintedFoe({
  body: { half: 14, tall: 72 },
  role: "brute",
  light: hex("#c0e4ff"),
  gait: { style: "march", speed: 30, keep: 26 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 44],
      wind: 0.6,
      lasts: 0.35,
      rest: 0.6,
      cool: [1.2, 2],
      pushes: [{ from: 0, to: 0.12, vx: 90 }],
      strikes: [{ from: 0.02, to: 0.16, box: [0, -72, 40, 0], hit: 14 }],
    },
  ],
});
