import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const kasaimp = paintedFoe({
  body: { half: 8, tall: 28 },
  role: "fighter",
  light: hex("#b070ff"),
  gait: { style: "march", speed: 46, keep: 36 },
  attacks: [
    {
      id: "stab",
      color: "gold",
      reach: [0, 56],
      wind: 0.52,
      lasts: 0.32,
      rest: 0.8,
      cool: [1.4, 2.2],
      lean: -14,
      pushes: [{ from: 0, to: 0.12, vx: 170 }],
      strikes: [{ from: 0.02, to: 0.16, box: [2, -24, 38, -6], hit: 12 }],
    },
    {
      id: "drop",
      color: "red",
      reach: [40, 170],
      wind: 0.6,
      lasts: 1.05,
      rest: 0.9,
      cool: [1.8, 2.8],
      leap: { height: 82, until: 0.92 },
      strikes: [{ from: 0.66, to: 0.98, box: [-9, -18, 9, 0], hit: 14 }],
    },
  ],
});
