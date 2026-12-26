import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const eellancer = paintedFoe({
  body: { half: 14, tall: 36 },
  role: "fighter",
  light: hex("#fff06a"),
  gait: { style: "march", speed: 40, keep: 58, back: 30 },
  attacks: [
    {
      id: "thrust",
      color: "gold",
      reach: [0, 82],
      wind: 0.6,
      lasts: 0.35,
      rest: 0.8,
      cool: [1.4, 2.2],
      lean: -18,
      pushes: [{ from: 0, to: 0.1, vx: 150 }],
      strikes: [{ from: 0.02, to: 0.16, box: [4, -32, 66, -12], hit: 14 }],
    },
    {
      id: "charge",
      color: "red",
      reach: [80, 260],
      weight: 1.4,
      wind: 0.85,
      lasts: 0.75,
      rest: 1.3,
      cool: [2.2, 3.2],
      lean: -22,
      pushes: [{ from: 0, to: 0.68, vx: 330 }],
      strikes: [{ from: 0, to: 0.68, box: [-14, -28, 52, -2], hit: 18 }],
    },
  ],
  more: { material: "armour" },
});
