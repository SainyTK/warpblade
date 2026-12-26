import { paintedFoe } from "../../../game/enemies/moveset";
import { HIVE_LIGHT } from "../colors";

export const combgrub = paintedFoe({
  body: { half: 8, tall: 14 },
  role: "fighter",
  light: HIVE_LIGHT,
  gait: { style: "march", speed: 30, keep: 18 },
  attacks: [
    {
      id: "bump",
      color: "gold",
      reach: [0, 34],
      wind: 0.5,
      lasts: 0.34,
      rest: 0.7,
      cool: [1.3, 2.2],
      lean: -14,
      pushes: [{ from: 0, to: 0.18, vx: 150 }],
      strikes: [{ from: 0, to: 0.18, box: [-2, -13, 14, 0], hit: 8 }],
    },
  ],
});
