import { paintedFoe } from "../../../game/enemies/moveset";
import { GRAVE_LIGHT } from "../colors";

export const skullbat = paintedFoe({
  body: { half: 8, tall: 14 },
  role: "flyer",
  light: GRAVE_LIGHT,
  gait: { style: "float", speed: 78, height: 24, orbit: 42, bob: 11 },
  attacks: [
    {
      id: "bite",
      color: "gold",
      reach: [0, 78],
      lift: 90,
      wind: 0.5,
      lasts: 0.38,
      rest: 0.8,
      cool: [1.4, 2.4],
      lean: -26,
      pushes: [{ from: 0, to: 0.32, home: 215 }],
      strikes: [{ from: 0, to: 0.32, box: [-6, -7, 11, 8], hit: 8 }],
    },
  ],
});
