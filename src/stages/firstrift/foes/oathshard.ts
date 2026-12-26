import { paintedFoe } from "../../../game/enemies/moveset";
import { EMBER_LIGHT } from "../colors";

export const oathshard = paintedFoe({
  body: { half: 7, tall: 17 },
  role: "fighter",
  light: EMBER_LIGHT,
  gait: { style: "hop", speed: 74, rise: 128, every: 0.86, keep: 26 },
  attacks: [
    {
      id: "poke",
      color: "gold",
      reach: [0, 44],
      wind: 0.5,
      lasts: 0.4,
      rest: 0.7,
      cool: [1.3, 2.2],
      lean: -18,
      pushes: [{ from: 0, to: 0.2, vx: 190 }],
      strikes: [{ from: 0, to: 0.2, box: [-2, -14, 13, -1], hit: 7 }],
    },
  ],
  more: { material: "armour" },
});
