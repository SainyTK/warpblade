import { fireBeam, paintedFoe } from "../../../game/enemies/moveset";
import type { Beam } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";
import { PRISM } from "../colors";

const RAY_WIND = 0.85;
const RAY: Beam = {
  from: [12, 10],
  length: 210,
  half: 3,
  warn: RAY_WIND,
  live: 0.62,
  hit: 15,
  ramp: PRISM,
  sweep: [-1.25, -0.2],
};

export const prismdragonfly = paintedFoe({
  body: { half: 14, tall: 15 },
  role: "flyer",
  light: hex("#ff9ac0"),
  gait: { style: "float", speed: 118, height: 26, orbit: 92, bob: 7 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [30, 130],
      lift: 90,
      wind: 0.5,
      lasts: 0.4,
      rest: 0.8,
      cool: [1.4, 2.2],
      lean: -26,
      pushes: [{ from: 0, to: 0.34, home: 330 }],
      strikes: [{ from: 0, to: 0.34, box: [-8, -6, 16, 6], hit: 12 }],
    },
    {
      id: "ray",
      color: "red",
      reach: [40, 150],
      lift: 90,
      wind: RAY_WIND,
      lasts: 0.7,
      rest: 1,
      cool: [3, 4.4],
      warns: [{ at: 0, play: (e) => fireBeam(e, RAY) }],
    },
  ],
});
