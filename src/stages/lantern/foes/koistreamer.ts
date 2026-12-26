import { paintedFoe } from "../../../game/enemies/moveset";
import { hex } from "../../../utils/color";

export const koistreamer = paintedFoe({
  body: { half: 17, tall: 16 },
  role: "flyer",
  light: hex("#5a9aff"),
  gait: { style: "float", speed: 84, height: 12, orbit: 118, bob: 8 },
  attacks: [
    {
      id: "whirl",
      color: "gold",
      reach: [0, 52],
      lift: 60,
      wind: 0.52,
      lasts: 0.34,
      rest: 0.7,
      cool: [1.4, 2.2],
      pushes: [{ from: 0, to: 0.16, home: 150 }],
      strikes: [{ from: 0.02, to: 0.2, box: [-4, -14, 28, 14], hit: 11 }],
    },
    {
      id: "dash",
      color: "red",
      reach: [60, 260],
      lift: 70,
      wind: 0.82,
      lasts: 0.8,
      rest: 1.1,
      cool: [1.8, 2.8],
      lean: -34,
      pushes: [{ from: 0, to: 0.72, home: 360 }],
      strikes: [{ from: 0, to: 0.72, box: [-14, -7, 20, 7], hit: 15 }],
    },
  ],
});
