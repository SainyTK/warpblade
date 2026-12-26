import { paintedFoe } from "../../../game/enemies/moveset";
import { LIGHTS } from "../inks";

export const paperbat = paintedFoe({
  body: { half: 8, tall: 13 },
  role: "flyer",
  light: LIGHTS.ink,
  gait: { style: "float", speed: 72, height: 12, orbit: 56, bob: 10 },
  attacks: [
    {
      id: "dart",
      color: "gold",
      reach: [0, 90],
      lift: 90,
      wind: 0.52,
      lasts: 0.72,
      rest: 0.5,
      cool: [1.5, 2.4],
      lean: -18,
      pushes: [{ from: 0, to: 0.64, home: 184 }],
      strikes: [{ from: 0, to: 0.64, box: [-6, -5, 11, 6], hit: 8 }],
    },
  ],
});
