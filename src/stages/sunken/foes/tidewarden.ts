import { paintedFoe, shoot } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";
import { PEARL } from "../colors";

export const tidewarden = paintedFoe({
  body: { half: 18, tall: 52 },
  role: "brute",
  light: hex("#e8c8ff"),
  gait: { style: "march", speed: 28, keep: 48 },
  attacks: [
    {
      id: "swing",
      color: "gold",
      reach: [0, 84],
      wind: 0.72,
      lasts: 0.4,
      rest: 0.9,
      cool: [1.1, 1.8],
      lean: -10,
      pushes: [{ from: 0, to: 0.14, vx: 110 }],
      strikes: [{ from: 0.02, to: 0.18, box: [0, -36, 66, -4], hit: 13 }],
    },
    {
      id: "push",
      color: "gold",
      reach: [50, 230],
      weight: 0.8,
      wind: 0.75,
      lasts: 0.4,
      rest: 0.7,
      cool: [1.4, 2.2],
      cues: [
        {
          at: 0.02,
          play: (e) =>
            shoot(
              e,
              { look: { style: "bubble", ramp: PEARL, size: 9 }, speed: 105, hit: 10, homing: 0.35, life: 3 },
              [30, 24],
            ),
        },
      ],
    },
    {
      id: "shell",
      color: "red",
      reach: [60, 280],
      phase: 2,
      wind: 0.9,
      lasts: 0.95,
      rest: 1.2,
      cool: [2.6, 3.6],
      lean: -20,
      pushes: [{ from: 0, to: 0.9, vx: 250 }],
      strikes: [{ from: 0, to: 0.9, box: [-24, -30, 26, 0], hit: 14 }],
    },
  ],
  more: { material: "armour" },
});
