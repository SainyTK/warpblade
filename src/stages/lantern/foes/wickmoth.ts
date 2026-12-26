import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const wickmoth = paintedFoe({
  body: { half: 9, tall: 15 },
  role: "flyer",
  light: hex("#ffb84a"),
  gait: { style: "float", speed: 78, height: 13, orbit: 46, bob: 10 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 68],
      lift: 80,
      wind: 0.52,
      lasts: 0.42,
      rest: 0.7,
      cool: [1.3, 2.2],
      lean: -26,
      pushes: [{ from: 0, to: 0.34, home: 205 }],
      strikes: [{ from: 0, to: 0.34, box: [-6, -7, 10, 7], hit: 9 }],
    },
  ],
});
