import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";
import { dropLine } from "./effects/dropLine";

export const heronshade = paintedFoe({
  body: { half: 11, tall: 26 },
  role: "flyer",
  light: hex("#8a90d8"),
  gait: { style: "float", speed: 88, height: 58, orbit: 3, bob: 4 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 11],
      lift: 120,
      wind: 0.6,
      lasts: 0.42,
      rest: 1.3,
      cool: [1.6, 2.6],
      warns: [{ at: 0, play: dropLine }],
      pushes: [{ from: 0, to: 0.3, vy: 350 }],
      strikes: [{ from: 0, to: 0.32, box: [-9, -6, 9, 18], hit: 11 }],
    },
  ],
});
