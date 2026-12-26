import { paintedFoe } from "../../../game/enemies/moveset";
import { HIVE_LIGHT } from "../colors";

export const workerbee = paintedFoe({
  body: { half: 7, tall: 13 },
  role: "flyer",
  light: HIVE_LIGHT,
  gait: { style: "float", speed: 84, height: 18, orbit: 48, bob: 9 },
  attacks: [
    {
      id: "sting",
      color: "gold",
      reach: [0, 72],
      lift: 84,
      wind: 0.52,
      lasts: 0.4,
      rest: 0.7,
      cool: [1.4, 2.4],
      lean: -30,
      pushes: [{ from: 0, to: 0.3, home: 215 }],
      strikes: [{ from: 0, to: 0.3, box: [-4, -6, 10, 7], hit: 8 }],
    },
  ],
});
