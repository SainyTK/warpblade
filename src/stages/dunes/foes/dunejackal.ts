import { paintedFoe } from "../../../game/enemies/moveset";
import { NOON } from "../colors";
import { shadedByNoon } from "./noonWard";

export const dunejackal = paintedFoe({
  body: { half: 13, tall: 24 },
  role: "fighter",
  light: NOON,
  gait: { style: "march", speed: 60, keep: 58, back: 34 },
  attacks: [
    {
      id: "pounce",
      color: "gold",
      reach: [38, 108],
      wind: 0.55,
      lasts: 0.4,
      rest: 0.5,
      cool: [1.4, 2.2],
      lean: -20,
      leap: { height: 24, until: 0.32 },
      strikes: [{ from: 0.08, to: 0.36, box: [-6, -24, 18, 0], hit: 11 }],
      then: "snap",
    },
    {
      id: "snap",
      color: "gold",
      reach: [0, 38],
      wind: 0.44,
      lasts: 0.3,
      rest: 0.8,
      cool: [1.2, 2],
      pushes: [{ from: 0, to: 0.12, vx: 130 }],
      strikes: [{ from: 0, to: 0.15, box: [4, -22, 28, -2], hit: 12 }],
    },
  ],
  more: { takes: shadedByNoon },
});
