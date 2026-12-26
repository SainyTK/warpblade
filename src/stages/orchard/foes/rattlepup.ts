import { paintedFoe } from "../../../game/enemies/moveset";
import { GRAVE_LIGHT } from "../colors";

export const rattlepup = paintedFoe({
  body: { half: 8, tall: 14 },
  role: "fighter",
  light: GRAVE_LIGHT,
  gait: { style: "hop", speed: 88, rise: 120, every: 0.62, keep: 24 },
  attacks: [
    {
      id: "nip",
      color: "gold",
      reach: [0, 36],
      wind: 0.5,
      lasts: 0.32,
      rest: 0.7,
      cool: [1.2, 2],
      lean: -16,
      pushes: [{ from: 0, to: 0.16, vx: 135 }],
      strikes: [{ from: 0, to: 0.18, box: [0, -14, 13, 0], hit: 8 }],
    },
  ],
});
