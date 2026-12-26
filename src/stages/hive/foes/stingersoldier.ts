import { paintedFoe } from "../../../game/enemies/moveset";
import type { FoeAttack } from "../../../types/foeMoves";
import { STING_LIGHT } from "../colors";

const stab = {
  color: "gold",
  lasts: 0.26,
  pushes: [{ from: 0, to: 0.1, vx: 230 }],
  strikes: [{ from: 0.01, to: 0.14, box: [4, -25, 37, -12], hit: 12 }],
} satisfies Partial<FoeAttack>;

export const stingersoldier = paintedFoe({
  body: { half: 7, tall: 32 },
  role: "fighter",
  light: STING_LIGHT,
  gait: { style: "march", speed: 38, keep: 44, back: 26 },
  attacks: [
    { ...stab, id: "first", reach: [12, 54], wind: 0.54, rest: 0.2, cool: [1.2, 2], lean: -16, then: "second" },
    { ...stab, id: "second", reach: [0, 0], when: () => false, wind: 0.4, rest: 0.95, cool: [1.4, 2.2], lean: -10 },
  ],
  more: { material: "armour" },
});
