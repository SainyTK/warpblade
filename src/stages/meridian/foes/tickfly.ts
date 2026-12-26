import { paintedFoe } from "../../../game/enemies/moveset";
import { LIGHTS } from "../inks";

export const tickfly = paintedFoe({
  body: { half: 7, tall: 13 },
  role: "flyer",
  light: LIGHTS.sapphire,
  gait: { style: "float", speed: 80, height: 20, orbit: 46, bob: 5 },
  attacks: [
    {
      id: "sting",
      color: "gold",
      reach: [0, 74],
      lift: 90,
      wind: 0.54,
      lasts: 0.34,
      rest: 0.7,
      cool: [2, 3],
      lean: -30,
      pushes: [{ from: 0, to: 0.28, home: 240 }],
      strikes: [{ from: 0, to: 0.28, box: [-4, -5, 13, 7], hit: 7 }],
    },
  ],
});
