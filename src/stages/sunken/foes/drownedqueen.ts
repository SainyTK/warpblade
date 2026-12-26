import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const drownedqueen = paintedFoe({
  body: { half: 14, tall: 80 },
  role: "brute",
  light: hex("#7fe0d0"),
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
      strikes: [{ from: 0.02, to: 0.16, box: [0, -80, 40, 0], hit: 14 }],
    },
  ],
});
