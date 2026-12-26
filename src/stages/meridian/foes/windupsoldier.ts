import { paintedFoe } from "../../../game/enemies/moveset";
import { LIGHTS } from "../inks";

const onlyAfterTheJab = (): boolean => false;

export const windupsoldier = paintedFoe({
  body: { half: 8, tall: 32 },
  role: "fighter",
  light: LIGHTS.scarlet,
  gait: { style: "march", speed: 32, keep: 30 },
  attacks: [
    {
      id: "jab",
      color: "gold",
      reach: [0, 42],
      wind: 0.56,
      lasts: 0.24,
      rest: 0.6,
      cool: [1.3, 2.1],
      lean: -10,
      pushes: [{ from: 0, to: 0.12, vx: 120 }],
      strikes: [{ from: 0.02, to: 0.14, box: [0, -26, 22, -8], hit: 10 }],
      then: "lunge",
    },
    {
      id: "lunge",
      color: "gold",
      reach: [0, 0],
      when: onlyAfterTheJab,
      wind: 0.46,
      lasts: 0.42,
      rest: 1,
      cool: [1.5, 2.4],
      pushes: [{ from: 0, to: 0.16, vx: 230 }],
      strikes: [{ from: 0.02, to: 0.2, box: [0, -24, 27, -6], hit: 14 }],
    },
  ],
});
