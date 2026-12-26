import { paintedFoe } from "../../../game/enemies/moveset";
import { NOON } from "../colors";
import { shadedByNoon } from "./noonWard";

export const scarabling = paintedFoe({
  body: { half: 8, tall: 13 },
  role: "fighter",
  light: NOON,
  gait: { style: "march", speed: 40, keep: 22 },
  attacks: [
    {
      id: "butt",
      color: "gold",
      reach: [0, 32],
      wind: 0.5,
      lasts: 0.32,
      rest: 0.7,
      cool: [1.2, 2],
      lean: -18,
      pushes: [{ from: 0, to: 0.15, vx: 130 }],
      strikes: [{ from: 0, to: 0.17, box: [0, -13, 13, 0], hit: 8 }],
    },
  ],
  more: { takes: shadedByNoon, material: "armour" },
});
