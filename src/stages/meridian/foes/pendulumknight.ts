import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import type { FloorWave } from "../../../types/foeMoves";
import { BRASS, LIGHTS } from "../inks";

const BEAT = 0.6;
const LIVE = 0.14;
const RIPPLE: FloorWave = { speed: 170, reach: 74, tall: 13, half: 6, hit: 11, ramp: BRASS };

export const pendulumknight = paintedFoe({
  body: { half: 9, tall: 38 },
  role: "fighter",
  light: LIGHTS.ivory,
  gait: { style: "march", speed: 28, keep: 40 },
  attacks: [
    {
      id: "swing",
      color: "gold",
      reach: [0, 60],
      wind: 0.62,
      lasts: BEAT * 2 + 0.3,
      rest: 0.9,
      cool: [1.4, 2.2],
      pushes: [
        { from: 0, to: LIVE, vx: 90 },
        { from: BEAT * 2, to: BEAT * 2 + LIVE, vx: 110 },
      ],
      strikes: [
        { from: 0, to: LIVE, box: [0, -22, 40, 0], hit: 13 },
        { from: BEAT, to: BEAT + LIVE, box: [-30, -22, 4, 0], hit: 13 },
        { from: BEAT * 2, to: BEAT * 2 + LIVE, box: [0, -22, 40, 0], hit: 13 },
      ],
    },
    {
      id: "wheel",
      color: "red",
      reach: [30, 92],
      weight: 0.7,
      wind: 0.82,
      lasts: 0.44,
      rest: 1,
      cool: [2.8, 3.8],
      pushes: [{ from: 0, to: 0.16, vx: 250 }],
      strikes: [{ from: 0.08, to: 0.24, box: [0, -50, 31, 0], hit: 16 }],
      cues: [{ at: 0.16, play: (e) => floorWave(e, RIPPLE, e.face, 26) }],
    },
  ],
  more: { material: "armour" },
});
