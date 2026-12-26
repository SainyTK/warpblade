import { paintedFoe } from "../../../game/enemies/moveset";
import { OATH_LIGHT } from "../colors";

export const swordwisp = paintedFoe({
  body: { half: 7, tall: 17 },
  role: "flyer",
  light: OATH_LIGHT,
  gait: { style: "float", speed: 72, height: 16, orbit: 50, bob: 7 },
  attacks: [
    {
      id: "cut",
      color: "gold",
      reach: [0, 74],
      lift: 84,
      wind: 0.54,
      lasts: 0.42,
      rest: 0.75,
      cool: [1.7, 2.8],
      lean: -26,
      pushes: [{ from: 0, to: 0.32, home: 205 }],
      strikes: [{ from: 0, to: 0.32, box: [-5, -8, 22, 9], hit: 7 }],
    },
  ],
});
