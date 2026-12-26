import { paintedFoe, shoot } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";
import { CHOIR } from "../colors";

export const choirjelly = paintedFoe({
  body: { half: 11, tall: 26 },
  role: "flyer",
  light: hex("#ff8ae0"),
  gait: { style: "float", speed: 72, height: 50, orbit: 4, bob: 5 },
  attacks: [
    {
      id: "drop",
      color: "gold",
      reach: [0, 15],
      lift: 120,
      wind: 0.62,
      lasts: 0.44,
      rest: 1.2,
      cool: [1.6, 2.6],
      pushes: [{ from: 0, to: 0.3, vy: 300 }],
      strikes: [{ from: 0, to: 0.34, box: [-10, -8, 10, 18], hit: 12 }],
    },
    {
      id: "sing",
      color: "gold",
      reach: [46, 150],
      lift: 120,
      weight: 0.5,
      wind: 0.7,
      lasts: 0.4,
      rest: 0.6,
      cool: [2.4, 3.6],
      cues: [
        {
          at: 0,
          play: (e) =>
            shoot(
              e,
              { look: { style: "ring", ramp: CHOIR, size: 5 }, speed: 74, hit: 9, homing: 0.5, life: 2.2 },
              [8, 2],
            ),
        },
      ],
    },
  ],
});
