import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const swanlancer = paintedFoe({
  body: { half: 10, tall: 38 },
  role: "fighter",
  light: hex("#fff0c8"),
  gait: { style: "march", speed: 36, keep: 62, back: 42 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [18, 72],
      wind: 0.6,
      lasts: 0.36,
      rest: 0.8,
      cool: [1.3, 2.1],
      lean: -10,
      pushes: [{ from: 0, to: 0.12, vx: 270 }],
      strikes: [{ from: 0.02, to: 0.16, box: [10, -32, 37, -12], hit: 14 }],
    },
    {
      id: "charge",
      color: "red",
      reach: [70, 200],
      wind: 0.8,
      lasts: 0.75,
      rest: 1.1,
      cool: [2.6, 3.8],
      lean: -18,
      pushes: [{ from: 0, to: 0.62, vx: 290 }],
      strikes: [{ from: 0, to: 0.62, box: [-4, -32, 33, -2], hit: 18 }],
    },
  ],
});
