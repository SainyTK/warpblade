import { RED_EVERY } from "../../constants/duel";
import { kindOf } from "../../game/enemies/kinds";
import type { AttackColor } from "../../game/enemies/kinds/kind";
import type { Tell } from "../../types/duel";
import type { Enemy, EnemyState } from "../../types/enemy";
import { roleOf } from "./roleOf";

const CLOSING: ReadonlySet<EnemyState> = new Set(["recover", "drift", "walk"]);

const seenState = new WeakMap<Enemy, EnemyState>();
const held = new WeakMap<Enemy, { color: Tell; left: number }>();

export const winding = (e: Enemy): boolean => e.duel.tell !== null;

function counted(e: Enemy): Tell {
  const role = roleOf(e);
  if (role === "fodder" || role === "gate") {
    return "gold";
  }
  const every = role === "mini" || role === "boss" ? RED_EVERY.big : RED_EVERY[role];
  return e.duel.attacks % every === 0 ? "red" : "gold";
}

function attackColor(e: Enemy): AttackColor | null {
  const duel = kindOf(e.type).duel;
  return duel.pick ? duel.pick(e) : (duel.attacks[e.state] ?? null);
}

function begin(e: Enemy, color: AttackColor): void {
  e.duel.attacks++;
  Object.assign(e.duel, { tell: color === "count" ? counted(e) : color, tellFor: 0 });
}

export function holdTell(e: Enemy, color: Tell, seconds: number): void {
  held.set(e, { color, left: seconds });
  if (e.duel.tell !== color) {
    e.duel.attacks++;
    Object.assign(e.duel, { tell: color, tellFor: 0 });
  }
}

function tickHeld(e: Enemy, dt: number): boolean {
  const hold = held.get(e);
  if (!hold) {
    return false;
  }
  hold.left -= dt;
  if (hold.left <= 0 || e.hp <= 0 || e.duel.broken > 0) {
    held.delete(e);
    return false;
  }
  e.duel.tell = hold.color;
  e.duel.tellFor += dt;
  return true;
}

function able(e: Enemy): boolean {
  return e.stun <= 0 && !e.air && e.duel.broken <= 0 && e.state !== kindOf(e.type).rest && !CLOSING.has(e.state);
}

export function tickTell(e: Enemy, dt: number): void {
  if (tickHeld(e, dt)) {
    return;
  }
  const entered = seenState.get(e) !== e.state;
  seenState.set(e, e.state);
  if (!able(e)) {
    e.duel.tell = null;
    return;
  }
  const color = entered || e.duel.tell === null ? attackColor(e) : null;
  const shown = color === "count" ? null : color;
  if (color !== null && (e.duel.tell === null || (shown !== null && shown !== e.duel.tell))) {
    begin(e, color);
  }
  if (e.duel.tell !== null) {
    e.duel.tellFor += dt;
  }
}
