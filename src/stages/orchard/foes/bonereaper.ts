import { paintedFoe } from "../../../game/enemies/moveset";
import { GRAVE_LIGHT } from "../colors";

export const bonereaper = paintedFoe({
  body: { half: 9, tall: 36 },
  role: "fighter",
  light: GRAVE_LIGHT,
  gait: { style: "march", speed: 36, keep: 40 },
  attacks: [
    {
      id: "reap",
      color: "gold",
      reach: [0, 56],
      wind: 0.66,
      lasts: 0.42,
      rest: 0.9,
      cool: [1.3, 2.1],
      lean: -10,
      pushes: [{ from: 0, to: 0.1, vx: 140 }],
      strikes: [{ from: 0.03, to: 0.2, box: [-4, -18, 40, 0], hit: 14 }],
    },
    {
      id: "hook",
      color: "red",
      reach: [16, 62],
      weight: 0.6,
      wind: 0.82,
      lasts: 0.45,
      rest: 1.1,
      cool: [2, 3],
      pushes: [{ from: 0, to: 0.08, vx: 180 }],
      strikes: [{ from: 0.03, to: 0.18, box: [12, -50, 41, 0], hit: 17 }],
    },
  ],
});
