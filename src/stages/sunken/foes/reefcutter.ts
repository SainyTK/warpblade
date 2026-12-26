import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

const ONLY_AFTER_ANOTHER = [-1, -1] as const;

export const reefcutter = paintedFoe({
  body: { half: 8, tall: 30 },
  role: "fighter",
  light: hex("#ff9a4a"),
  gait: { style: "march", speed: 44, keep: 32 },
  attacks: [
    {
      id: "cut",
      color: "gold",
      reach: [0, 56],
      wind: 0.5,
      lasts: 0.3,
      rest: 0.5,
      cool: [1.4, 2.2],
      lean: -14,
      pushes: [{ from: 0, to: 0.12, vx: 170 }],
      strikes: [{ from: 0.02, to: 0.16, box: [0, -30, 40, -6], hit: 12 }],
      then: "rise",
    },
    {
      id: "rise",
      color: "gold",
      reach: ONLY_AFTER_ANOTHER,
      wind: 0.62,
      lasts: 0.35,
      rest: 1,
      cool: [1.4, 2.2],
      tracks: true,
      pushes: [{ from: 0, to: 0.12, vx: 140 }],
      strikes: [{ from: 0.02, to: 0.18, box: [0, -48, 36, 0], hit: 14 }],
    },
  ],
});
