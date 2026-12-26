import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

const never = (): boolean => false;

export const crystalcrab = paintedFoe({
  body: { half: 14, tall: 18 },
  role: "fighter",
  light: hex("#ff6ab0"),
  gait: { style: "march", speed: 48, keep: 28, back: 12 },
  attacks: [
    {
      id: "snap",
      color: "gold",
      reach: [0, 44],
      wind: 0.52,
      lasts: 0.24,
      rest: 0.5,
      cool: [1.2, 2],
      pushes: [{ from: 0, to: 0.12, vx: 160 }],
      strikes: [{ from: 0.02, to: 0.14, box: [4, -15, 26, 0], hit: 11 }],
      then: "uppercut",
    },
    {
      id: "uppercut",
      color: "gold",
      reach: [0, 44],
      when: never,
      wind: 0.62,
      lasts: 0.3,
      rest: 0.95,
      cool: [1.6, 2.4],
      tracks: true,
      pushes: [{ from: 0, to: 0.12, vx: 130 }],
      strikes: [{ from: 0.02, to: 0.16, box: [0, -38, 22, 0], hit: 13 }],
    },
  ],
});
