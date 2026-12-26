import { paintedFoe } from "../../../game/enemies/moveset";
import { LIGHTS } from "../inks";
import { letGoOfGear } from "./looseGears";

export const brassowl = paintedFoe({
  body: { half: 11, tall: 20 },
  role: "flyer",
  light: LIGHTS.turquoise,
  gait: { style: "float", speed: 74, height: 54, orbit: 6, bob: 4 },
  attacks: [
    {
      id: "drop",
      color: "gold",
      reach: [0, 20],
      lift: 120,
      weight: 2,
      wind: 0.6,
      lasts: 0.4,
      rest: 0.5,
      cool: [1.4, 2.2],
      cues: [{ at: 0, play: letGoOfGear }],
    },
    {
      id: "swoop",
      color: "gold",
      reach: [30, 110],
      lift: 120,
      wind: 0.56,
      lasts: 0.5,
      rest: 0.8,
      cool: [1.6, 2.6],
      lean: -26,
      pushes: [{ from: 0, to: 0.42, home: 230 }],
      strikes: [{ from: 0, to: 0.42, box: [-6, -8, 15, 11], hit: 12 }],
    },
  ],
  more: { material: "armour" },
});
