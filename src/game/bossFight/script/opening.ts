import { OPENING } from "../../../constants/bossScript";
import { GROUND } from "../../../constants/stage";
import { sfx } from "../../../services/audio";
import type { FightKind } from "../../../types/bossFight";
import type { Color } from "../../../types/color";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { approach, TAU } from "../../../utils/math";
import { lightLook } from "../../enemies/abyss/strikeLook";
import { enemyCenter } from "../../enemies/enemy";
import { kindOf } from "../../enemies/kinds";
import { fxRng, lights, particles } from "../../state";
import { shake } from "../../world";

export interface Opening {
  left: number;
  total: number;
}

export const flyerRest = GROUND - OPENING.flyerFloor;

export function startOpening(e: Enemy, kind: FightKind, light: Color): Opening {
  const total = OPENING.seconds[kind];
  const [x, y] = enemyCenter(e);
  const { sparks } = lightLook(light);
  for (let i = 0; i < OPENING.sparks; i++) {
    const a = fxRng.range(0, TAU);
    const v = fxRng.range(60, 170);
    particles.spawn(PK.SPARK, x, y, Math.cos(a) * v, Math.sin(a) * v - 40, fxRng.range(0.3, 0.55), { sparks });
  }
  lights.add(x, y, 50, light, 0.8, 0.35);
  Object.assign(e, { stun: total, vx: 0, vy: 0, st: 0 });
  shake(0.2, 2.5);
  sfx.shatter();
  return { left: total, total };
}

/** the boss stands dazed; true once it has gathered itself */
export function stepOpening(opening: Opening, e: Enemy, dt: number): boolean {
  opening.left -= dt;
  e.st += dt;
  if (kindOf(e.type).flies) e.y = approach(e.y, flyerRest, OPENING.fall * dt);
  if (opening.left > 0) {
    e.stun = opening.left;
    return false;
  }
  Object.assign(e, { stun: 0, state: "recover", st: 0 });
  return true;
}
