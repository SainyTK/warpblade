import { fireBeam, paintedFoe } from "../../../game/enemies/moveset";
import type { Beam } from "../../../types/foeMoves";
import { EMBER, EMBER_LIGHT } from "../colors";

const WIND = 0.94;
const BREATH: Beam = {
  from: [20, 1],
  length: 230,
  half: 5,
  warn: WIND - 0.04,
  live: 0.46,
  hit: 7,
  ramp: EMBER,
  sweep: [-1.25, -0.42],
};

export const crystaldrake = paintedFoe({
  body: { half: 15, tall: 28 },
  role: "flyer",
  light: EMBER_LIGHT,
  gait: { style: "float", speed: 66, height: 44, orbit: 96, bob: 6 },
  attacks: [
    {
      id: "claw",
      color: "gold",
      reach: [0, 120],
      lift: 130,
      wind: 0.56,
      lasts: 0.46,
      rest: 0.8,
      cool: [1.9, 2.8],
      lean: -26,
      pushes: [{ from: 0, to: 0.36, home: 260 }],
      strikes: [{ from: 0, to: 0.36, box: [-6, -8, 22, 16], hit: 8 }],
    },
    {
      id: "breath",
      color: "red",
      weight: 0.6,
      reach: [40, 180],
      lift: 140,
      wind: WIND,
      lasts: 0.8,
      rest: 1,
      cool: [4.4, 6],
      warns: [{ at: 0.04, play: (e) => fireBeam(e, BREATH) }],
    },
  ],
});
