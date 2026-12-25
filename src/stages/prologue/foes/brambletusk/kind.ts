import { GUARD } from "../../../../constants/combat";
import { GROUND } from "../../../../constants/stage";
import { DAY_COLORS } from "../../../../game/enemies/day/colors";
import type { EnemyKind } from "../../../../game/enemies/kinds/kind";
import { TUSK_LOOK } from "./constants";
import { drawBrambleTusk } from "./draw";
import { wakeTusk } from "./gore";
import { steadyTusk, trotting, tuskTakes, updateBrambleTusk } from "./moves";

export const brambletusk: EnemyKind = {
  flies: false,
  box: (e) => [e.x - 20, e.y - 26, e.x + 20, e.y],
  center: (e) => [e.x + e.face * 4, e.y - 14],
  rest: "walk",
  duel: { role: "brute", attacks: { wind: "gold", lunge: "gold", swipe: "gold" } },
  firstCooldown: () => 1.4,
  rift: { height: 22, y: () => GROUND, riftY: () => GROUND - 16 },
  update: updateBrambleTusk,
  draw: drawBrambleTusk,
  glow: { radius: TUSK_LOOK.glowRadius, color: DAY_COLORS.crack, eyeY: -4 },
  guardFrom: GUARD.fromWave,
  guarding: trotting,
  takes: tuskTakes,
  steady: steadyTusk,
  afterStun: wakeTusk,
  holdsSignature: (e) => !trotting(e),
  orbs: 4,
  heartChance: 0.3,
};
