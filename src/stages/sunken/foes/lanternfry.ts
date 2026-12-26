import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const lanternfry = paintedFoe({
  body: { half: 8, tall: 14 },
  role: "flyer",
  light: hex("#ffd86a"),
  gait: { style: "float", speed: 74, height: 14, orbit: 40, bob: 7 },
  attacks: [
    {
      id: "bite",
      color: "gold",
      reach: [0, 64],
      lift: 80,
      wind: 0.5,
      lasts: 0.4,
      rest: 0.7,
      cool: [1.3, 2.2],
      lean: -24,
      pushes: [{ from: 0, to: 0.32, home: 200 }],
      strikes: [{ from: 0, to: 0.32, box: [-6, -7, 9, 7], hit: 10 }],
    },
  ],
});
