import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const meteormite = paintedFoe({
  body: { half: 8, tall: 13 },
  role: "flyer",
  light: hex("#ff8a30"),
  gait: { style: "float", speed: 72, height: 18, orbit: 44, bob: 6 },
  attacks: [
    {
      id: "strike",
      color: "gold",
      reach: [0, 66],
      lift: 84,
      wind: 0.52,
      lasts: 0.42,
      rest: 0.7,
      cool: [1.5, 2.4],
      lean: -22,
      pushes: [{ from: 0, to: 0.32, home: 205 }],
      strikes: [{ from: 0, to: 0.32, box: [-6, -6, 10, 6], hit: 9 }],
    },
  ],
});
