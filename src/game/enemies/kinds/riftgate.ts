import { PAL } from "../../../constants/palette";
import { RIFT_GATE } from "../../../constants/riftGate";
import { GROUND } from "../../../constants/stage";
import { clamp } from "../../../utils/math";
import { drawRiftGate } from "../riftgate/drawRiftGate";
import type { EnemyKind } from "./kind";

const GLOW = { radius: 30, hotter: 18 } as const;

export const riftgate: EnemyKind = {
  flies: false,
  box: (e) => [e.x - RIFT_GATE.half, e.y - RIFT_GATE.height, e.x + RIFT_GATE.half, e.y],
  center: (e) => [e.x, e.y - RIFT_GATE.height / 2],
  rest: "walk",
  duel: { role: "fighter", attacks: {} },
  firstCooldown: () => Number.POSITIVE_INFINITY,
  rift: { height: RIFT_GATE.height / 2, y: () => GROUND, riftY: () => GROUND - RIFT_GATE.height / 2 },
  update(e, dt) {
    e.x = e.ax;
    e.vx = 0;
    e.pinned = Number.POSITIVE_INFINITY;
    e.ay += dt;
    e.n = clamp(e.n - dt / RIFT_GATE.heatFade);
  },
  draw: drawRiftGate,
  glow: { radius: GLOW.radius, color: PAL.shadow[3], eyeY: 0 },
  glowRadius: (e) => GLOW.radius + GLOW.hotter * e.n,
  steady: () => true,
  stance: () => true,
  orbs: 4,
  heartChance: 0,
};
