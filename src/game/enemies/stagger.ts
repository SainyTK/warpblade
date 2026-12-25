import { ENEMY_AIR, STAGGER } from "../../constants/combat";
import { GROUND } from "../../constants/stage";
import type { Enemy } from "../../types/enemy";
import { isRiftGate } from "../../utils/riftGate";
import { clampStageX } from "../adventure";
import { hero } from "../state";
import { kindOf } from "./kinds";

/**
 * Stagger a minion for `seconds`: whatever it was doing is cut, and it cannot act until the stagger ends. A foe in the
 * air or knocked down is already out of the fight, so only the timer is kept. Mini bosses and bosses never stagger.
 */
export function staggerFoe(e: Enemy, seconds: number): void {
  if (seconds <= 0 || e.rank !== "minion" || isRiftGate(e) || kindOf(e.type).stance?.(e)) return;
  if (e.stagger <= 0 && !e.air && e.stun <= 0) {
    Object.assign(e, { state: kindOf(e.type).rest, st: 0 });
    // the blow stops a charge or lunge dead: only speed away from the hero is kept, so the foe never slides through them
    if (e.vx * (hero.x - e.x) > 0) e.vx = 0;
    if (!kindOf(e.type).flies && e.y >= GROUND) e.vy = 0;
  }
  e.stagger = Math.max(e.stagger, seconds);
}

/** count a stagger down; true while it holds the foe: it slides to a stop, and a walker caught off the floor drops to it */
export function updateStagger(e: Enemy, dt: number): boolean {
  if (e.stagger > 0 && kindOf(e.type).stance?.(e)) e.stagger = 0;
  if (e.stagger <= 0) return false;
  e.stagger -= dt;
  if (e.air || e.stun > 0) return false;
  e.vx -= e.vx * STAGGER.friction * dt;
  e.x = clampStageX(e.x + e.vx * dt, 10);
  if (kindOf(e.type).flies) e.vy -= e.vy * STAGGER.friction * dt;
  else e.vy = e.y < GROUND ? e.vy + ENEMY_AIR.gravity * dt : 0;
  e.y += e.vy * dt;
  if (!kindOf(e.type).flies) e.y = Math.min(e.y, GROUND);
  if (e.stagger > 0) return true;
  // back on its feet: a moment before it may attack, walk on or hurt by touch
  e.cd = Math.max(e.cd, STAGGER.rest);
  e.halt = Math.max(e.halt, STAGGER.rest);
  return true;
}

