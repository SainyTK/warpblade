import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const prismdragonfly = paintedFoe({
  body: { half: 15, tall: 16 },
  role: "flyer",
  light: hex("#c0e4ff"),
  gait: { style: "float", speed: 60, height: 22, orbit: 44, bob: 6 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 70],
      wind: 0.5,
      lasts: 0.4,
      rest: 0.6,
      cool: [1.4, 2.2],
      lift: 90,
      lean: -20,
      pushes: [{ from: 0, to: 0.34, home: 210 }],
      strikes: [{ from: 0, to: 0.34, box: [-15, -8, 15, 8], hit: 11 }],
    },
  ],
});
