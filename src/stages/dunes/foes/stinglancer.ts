import { paintedFoe } from "../../../game/enemies/moveset";
import { NOON } from "../colors";
import { shadedByNoon } from "./noonWard";

export const stinglancer = paintedFoe({
  body: { half: 18, tall: 36 },
  role: "fighter",
  light: NOON,
  gait: { style: "march", speed: 40, keep: 54, back: 34 },
  attacks: [
    {
      id: "thrust",
      color: "gold",
      reach: [20, 68],
      wind: 0.64,
      lasts: 0.42,
      rest: 0.75,
      cool: [1.3, 2.1],
      lean: -22,
      pushes: [{ from: 0, to: 0.12, vx: 240 }],
      strikes: [{ from: 0.02, to: 0.18, box: [10, -28, 49, -8], hit: 15 }],
    },
    {
      id: "sting",
      color: "red",
      reach: [0, 46],
      weight: 0.8,
      wind: 0.85,
      lasts: 0.5,
      rest: 1,
      cool: [2, 3],
      pushes: [{ from: 0, to: 0.1, vx: 90 }],
      strikes: [{ from: 0.03, to: 0.2, box: [10, -52, 40, 0], hit: 18 }],
    },
  ],
  more: { takes: shadedByNoon, material: "armour" },
});
