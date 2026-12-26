import { paintedFoe } from "../../../game/enemies/moveset";
import type { FoeAttack } from "../../../types/foeMoves";
import { hex } from "../../../utils/color";

const never = (): boolean => false;

const DASH = {
  color: "gold",
  lasts: 0.4,
  cool: [1.5, 2.3],
  pushes: [{ from: 0, to: 0.22, vx: 400 }],
  strikes: [{ from: 0, to: 0.22, box: [-12, -26, 26, 0], hit: 13 }],
} as const satisfies Partial<FoeAttack>;

export const rippleblade = paintedFoe({
  body: { half: 8, tall: 32 },
  role: "fighter",
  light: hex("#ff7a70"),
  gait: { style: "march", speed: 44, keep: 50, back: 30 },
  attacks: [
    { ...DASH, id: "strike", reach: [16, 74], wind: 0.6, rest: 0.4, then: "again" },
    { ...DASH, id: "again", reach: [0, 90], when: never, wind: 0.68, rest: 1.05, tracks: true },
  ],
});
