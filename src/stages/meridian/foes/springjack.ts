import { paintedFoe } from "../../../game/enemies/moveset";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { LIGHTS } from "../inks";

const thud = (): void => {
  shake(0.12, 1.4);
  sfx.boom();
};

export const springjack = paintedFoe({
  body: { half: 9, tall: 34 },
  role: "fighter",
  light: LIGHTS.violet,
  gait: { style: "hop", speed: 84, rise: 150, every: 0.85, keep: 46 },
  attacks: [
    {
      id: "punch",
      color: "gold",
      reach: [8, 56],
      wind: 0.62,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.4, 2.2],
      pushes: [{ from: 0, to: 0.1, vx: 130 }],
      strikes: [{ from: 0.02, to: 0.2, box: [4, -28, 40, -12], hit: 13 }],
    },
    {
      id: "pounce",
      color: "red",
      reach: [44, 140],
      weight: 0.6,
      wind: 0.78,
      lasts: 0.66,
      rest: 0.9,
      cool: [2.8, 4],
      leap: { height: 66, until: 0.5 },
      strikes: [{ from: 0.4, to: 0.58, box: [-15, -30, 15, 0], hit: 13 }],
      cues: [{ at: 0.5, play: thud }],
    },
  ],
});
