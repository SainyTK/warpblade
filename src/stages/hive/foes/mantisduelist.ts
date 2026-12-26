import { paintedFoe } from "../../../game/enemies/moveset";
import { RAMPS, vfx } from "../../../vfx";
import { PETAL_LIGHT } from "../colors";

export const mantisduelist = paintedFoe({
  body: { half: 8, tall: 38 },
  role: "fighter",
  light: PETAL_LIGHT,
  gait: { style: "march", speed: 26, keep: 66, back: 50 },
  attacks: [
    {
      id: "cross",
      color: "gold",
      reach: [28, 96],
      wind: 0.46,
      lasts: 0.34,
      rest: 0.85,
      cool: [1.5, 2.6],
      lean: -10,
      pushes: [{ from: 0, to: 0.16, vx: 360 }],
      strikes: [{ from: 0, to: 0.18, box: [-4, -28, 33, -4], hit: 15 }],
      cues: [
        {
          at: 0.02,
          play: (e) =>
            vfx({
              kind: "arc",
              x: e.x + e.face * 30,
              y: e.y - 17,
              face: e.face,
              ramp: RAMPS.petal,
              radius: 24,
              from: -100,
              to: 60,
              width: 7,
              squash: 0.6,
              life: 0.2,
            }),
        },
      ],
    },
    {
      id: "pounce",
      color: "red",
      reach: [70, 150],
      weight: 0.7,
      wind: 0.6,
      lasts: 0.62,
      rest: 1,
      cool: [2, 3],
      leap: { height: 48, until: 0.42 },
      strikes: [{ from: 0.36, to: 0.54, box: [-8, -34, 26, 0], hit: 18 }],
    },
  ],
});
