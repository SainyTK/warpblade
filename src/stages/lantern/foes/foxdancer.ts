import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

const ONLY_AFTER_ANOTHER = [-1, -1] as const;

export const foxdancer = paintedFoe({
  body: { half: 8, tall: 31 },
  role: "fighter",
  light: hex("#ff8ac0"),
  gait: { style: "march", speed: 52, keep: 34 },
  attacks: [
    {
      id: "one",
      color: "gold",
      reach: [0, 58],
      wind: 0.5,
      lasts: 0.24,
      rest: 0.4,
      cool: [1.6, 2.4],
      lean: -12,
      pushes: [{ from: 0, to: 0.12, vx: 170 }],
      strikes: [{ from: 0.02, to: 0.14, box: [0, -28, 32, -8], hit: 10 }],
      then: "two",
    },
    {
      id: "two",
      color: "gold",
      reach: ONLY_AFTER_ANOTHER,
      wind: 0.38,
      lasts: 0.24,
      rest: 0.4,
      cool: [1.6, 2.4],
      tracks: true,
      pushes: [{ from: 0, to: 0.12, vx: 130 }],
      strikes: [{ from: 0.02, to: 0.14, box: [0, -38, 28, -6], hit: 10 }],
      then: "spin",
    },
    {
      id: "spin",
      color: "red",
      reach: [84, 180],
      wind: 0.62,
      lasts: 0.62,
      rest: 1.3,
      cool: [1.8, 2.8],
      tracks: true,
      pushes: [{ from: 0, to: 0.54, vx: 245 }],
      strikes: [{ from: 0, to: 0.54, box: [-20, -36, 24, 0], hit: 15 }],
    },
  ],
});
