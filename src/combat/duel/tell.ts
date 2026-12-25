import { RED_EVERY } from "../../constants/duel";
import { kindOf } from "../../game/enemies/kinds";
import type { Tell } from "../../types/duel";
import type { Enemy, EnemyState } from "../../types/enemy";
import { roleOf } from "./roleOf";

const HARMLESS: ReadonlySet<EnemyState> = new Set(["recover", "drift", "walk"]);

export const winding = (e: Enemy): boolean => e.duel.tell !== null;

export const readTell = (e: Enemy | null): Tell => e?.duel.tell ?? "gold";

function nextColor(e: Enemy): Tell {
  const role = roleOf(e);
  if (role === "fodder" || role === "gate") {
    return "gold";
  }
  const every = role === "mini" || role === "boss" ? RED_EVERY.big : RED_EVERY[role];
  return e.duel.attacks % every === 0 ? "red" : "gold";
}

/** an attack begins: it takes its colour */
export function noteAttack(e: Enemy): void {
  e.duel.attacks++;
  Object.assign(e.duel, { tell: nextColor(e), tellFor: 0 });
}

/** watch a foe's state: leaving its rest state is the start of an attack, coming back ends it */
export function tickTell(e: Enemy, dt: number): void {
  const attacking = e.state !== kindOf(e.type).rest && !HARMLESS.has(e.state) && e.stun <= 0 && !e.air;
  if (!attacking) {
    e.duel.tell = null;
    return;
  }
  if (e.duel.tell === null) {
    noteAttack(e);
  }
  e.duel.tellFor += dt;
}
