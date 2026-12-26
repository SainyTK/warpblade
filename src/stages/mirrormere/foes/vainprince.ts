import { paintedFoe } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import { hex } from "../../../utils/color";
import { dazzle } from "./effects/dazzle";

const ADMIRED = 1.6;
const THRUST = { box: [4, -29, 33, -13], hit: 10 } as const;

const admires = (e: Enemy): boolean => e.state === "recover";

export const vainprince = paintedFoe({
  body: { half: 8, tall: 36 },
  role: "fighter",
  light: hex("#50d8e0"),
  gait: { style: "march", speed: 38, keep: 42, back: 24 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 56],
      wind: 0.56,
      lasts: 0.86,
      rest: 1.5,
      cool: [1.1, 1.9],
      pushes: [
        { from: 0, to: 0.1, vx: 150 },
        { from: 0.28, to: 0.38, vx: 150 },
        { from: 0.56, to: 0.64, vx: 140 },
      ],
      strikes: [
        { from: 0.02, to: 0.12, ...THRUST },
        { from: 0.3, to: 0.4, ...THRUST },
        { from: 0.58, to: 0.7, ...THRUST, hit: 13 },
      ],
    },
    {
      id: "dazzle",
      color: "red",
      reach: [0, 70],
      weight: 0.7,
      wind: 0.72,
      lasts: 0.36,
      rest: 1.6,
      cool: [2.2, 3.4],
      strikes: [{ from: 0, to: 0.14, box: [2, -46, 66, 0], hit: 16 }],
      cues: [{ at: 0, play: dazzle }],
    },
  ],
  more: { takes: (e, dmg) => (admires(e) ? dmg * ADMIRED : dmg) },
});
