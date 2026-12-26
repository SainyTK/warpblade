import { paintedFoe } from "../../../game/enemies/moveset";
import { GRAVE_LIGHT } from "../colors";

export const graverider = paintedFoe({
  body: { half: 18, tall: 45 },
  role: "fighter",
  light: GRAVE_LIGHT,
  gait: { style: "march", speed: 58, keep: 80, back: 56 },
  attacks: [
    {
      id: "lance",
      color: "gold",
      reach: [14, 74],
      weight: 0.8,
      wind: 0.62,
      lasts: 0.42,
      rest: 0.8,
      cool: [1.4, 2.2],
      lean: -20,
      pushes: [{ from: 0, to: 0.12, vx: 190 }],
      strikes: [{ from: 0.02, to: 0.18, box: [8, -38, 41, -8], hit: 14 }],
    },
    {
      id: "charge",
      color: "red",
      reach: [64, 240],
      wind: 0.88,
      lasts: 0.95,
      rest: 0.9,
      cool: [2.4, 3.6],
      lean: -14,
      pushes: [{ from: 0, to: 0.85, vx: 300 }],
      strikes: [{ from: 0, to: 0.85, box: [-10, -32, 38, 0], hit: 18 }],
    },
  ],
  more: { material: "armour" },
});
