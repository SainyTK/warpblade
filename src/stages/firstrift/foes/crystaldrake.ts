import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const crystaldrake = paintedFoe({
  body: { half: 18, tall: 24 },
  role: "flyer",
  light: hex("#9fd8ff"),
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
      strikes: [{ from: 0, to: 0.34, box: [-18, -12, 18, 12], hit: 11 }],
    },
  ],
});
