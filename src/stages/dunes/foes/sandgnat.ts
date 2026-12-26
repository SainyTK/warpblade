import { paintedFoe } from "../../../game/enemies/moveset";
import { NOON } from "../colors";
import { shadedByNoon } from "./noonWard";

export const sandgnat = paintedFoe({
  body: { half: 7, tall: 13 },
  role: "flyer",
  light: NOON,
  gait: { style: "float", speed: 86, height: 16, orbit: 46, bob: 9 },
  attacks: [
    {
      id: "sting",
      color: "gold",
      reach: [0, 78],
      lift: 90,
      wind: 0.5,
      lasts: 0.36,
      rest: 0.8,
      cool: [1.4, 2.4],
      lean: -30,
      pushes: [{ from: 0, to: 0.3, home: 230 }],
      strikes: [{ from: 0, to: 0.3, box: [-4, -5, 13, 5], hit: 8 }],
    },
  ],
  more: { takes: shadedByNoon },
});
