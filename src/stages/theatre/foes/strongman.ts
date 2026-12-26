import { paintedFoe } from "../../../game/enemies/moveset";
import { LIGHTS } from "../inks";
import { bowlBarbell } from "./barbell";

export const strongman = paintedFoe({
  body: { half: 18, tall: 48 },
  role: "brute",
  light: LIGHTS.orange,
  gait: { style: "march", speed: 25, keep: 40 },
  attacks: [
    {
      id: "swing",
      color: "gold",
      reach: [0, 60],
      wind: 0.76,
      lasts: 0.42,
      rest: 0.9,
      cool: [1.4, 2.3],
      lean: -8,
      pushes: [{ from: 0, to: 0.12, vx: 110 }],
      strikes: [{ from: 0.02, to: 0.19, box: [0, -42, 43, -4], hit: 18 }],
    },
    {
      id: "roll",
      color: "red",
      reach: [62, 150],
      weight: 0.7,
      wind: 0.88,
      lasts: 0.5,
      rest: 1,
      cool: [3, 4.2],
      cues: [{ at: 0.02, play: (e) => bowlBarbell(e, 32) }],
    },
  ],
});
