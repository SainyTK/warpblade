import { paintedFoe, phaseOf, shootFan } from "../../../game/enemies/moveset";
import type { Enemy } from "../../../types/enemy";
import type { ShotSpec } from "../../../types/foeMoves";
import { LIGHTS, ROSE } from "../inks";

const PETAL: ShotSpec = {
  look: { style: "petal", ramp: ROSE, size: 4.5 },
  speed: 172,
  hit: 10,
};
const BOUQUET: Readonly<Record<1 | 2 | 3, number>> = { 1: 3, 2: 4, 3: 5 };

const throwRoses = (e: Enemy): void => shootFan(e, PETAL, [30, 40], BOUQUET[phaseOf(e)], 0.7);

export const maskedtenor = paintedFoe({
  body: { half: 17, tall: 54 },
  role: "brute",
  light: LIGHTS.tenor,
  gait: { style: "march", speed: 32, keep: 46 },
  attacks: [
    {
      id: "cane",
      color: "gold",
      reach: [0, 56],
      wind: 0.6,
      lasts: 0.4,
      rest: 0.6,
      cool: [0.9, 1.6],
      pushes: [{ from: 0, to: 0.12, vx: 130 }],
      strikes: [{ from: 0.02, to: 0.18, box: [0, -52, 39, 0], hit: 15 }],
    },
    {
      id: "cape",
      color: "red",
      reach: [0, 64],
      weight: 0.8,
      wind: 0.78,
      lasts: 0.46,
      rest: 0.8,
      cool: [1.3, 2.1],
      pushes: [{ from: 0, to: 0.14, vx: 190 }],
      strikes: [{ from: 0, to: 0.22, box: [-10, -46, 40, 0], hit: 18 }],
    },
    {
      id: "rose",
      color: "gold",
      reach: [66, 190],
      wind: 0.6,
      lasts: 0.42,
      rest: 0.6,
      cool: [1.1, 1.9],
      cues: [{ at: 0.02, play: throwRoses }],
    },
  ],
});
