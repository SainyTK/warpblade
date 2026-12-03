import { GROUND } from "../../../../constants/stage";
import { clampStageX } from "../../../../game/adventure";
import { bossCharging } from "../../../../game/bossFight";
import { foeSees } from "../../../../game/enemies/awareness";
import { DAY_SPARKS } from "../../../../game/enemies/day/colors";
import { facesHero, turnToHero } from "../../../../game/enemies/facing";
import { besiegingFoe } from "../../../../game/foeTarget";
import { fxRng, game, hero, particles } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import { approach } from "../../../../utils/math";
import { TUSK, TUSK_LOOK, TUSK_MOVE, TUSK_REST } from "./constants";
import { atFieldEdge, chargeGore, restGore, startGore, windGore } from "./gore";
import { hookReady, restHook, startHook, swingHook, windHook } from "./hook";
import { tuskMemory } from "./memory";

export const raging = (e: Enemy): boolean => e.hp / e.max <= TUSK_LOOK.rageAt;

export const tangled = (e: Enemy): boolean =>
  e.state === "recover" && (e.n === TUSK_REST.tangle || (e.n === TUSK_REST.skid && e.stun > 0));

export const steadyTusk = (e: Enemy): boolean => e.state === "wind" || e.state === "lunge";

export const tuskTakes = (e: Enemy, dmg: number, loud: boolean): number =>
  loud && tangled(e) ? dmg * TUSK.tangleTaken : dmg;

export const trotting = (e: Enemy): boolean => e.state === "walk";

function backOff(e: Enemy, dt: number): boolean {
  const memory = tuskMemory(e);
  const gap = Math.abs(hero.x - e.x);
  if (besiegingFoe() !== e || e.cd > 0 || (!memory.backing && gap >= TUSK.runUp)) {
    memory.backing = false;
    return false;
  }
  if (gap >= TUSK.runUp || atFieldEdge(e)) {
    memory.backing = false;
    e.face = Math.sign(hero.x - e.x) || e.face;
    return false;
  }
  memory.backing = true;
  e.face = -(Math.sign(hero.x - e.x) || e.face);
  e.vx = approach(e.vx, e.face * TUSK.pace, 200 * dt);
  return true;
}

function prowl(e: Enemy, dt: number): void {
  if (backOff(e, dt)) return;
  turnToHero(e, dt);
  const memory = tuskMemory(e);
  const rearing = bossCharging(e) > 0;
  if (memory.rearing && !rearing) memory.calmUntil = game.t + TUSK.afterVolley;
  memory.rearing = rearing;
  const gap = Math.abs(hero.x - e.x);
  const moving = (!foeSees(e) || gap > TUSK.stand) && e.halt <= 0 && !rearing;
  e.vx = approach(e.vx, moving ? e.face * TUSK.pace : 0, 200 * dt);
  if (rearing || game.t < memory.calmUntil || hero.state === "dead" || !foeSees(e)) return;
  if (e.cd <= 0 && facesHero(e) && gap < TUSK.chargeRange) startGore(e, 0);
  else if (hookReady(e)) startHook(e);
}

function embers(e: Enemy, ts: number): void {
  const rate = TUSK_LOOK.emberChance * (raging(e) ? 2 : 1);
  if (fxRng.chance(rate * ts))
    particles.spawn(PK.EMBER, e.x + fxRng.range(-12, 12), e.y - fxRng.range(8, 24), 0, -10, fxRng.range(0.4, 0.8), {
      sparks: DAY_SPARKS.rift,
    });
}

function act(e: Enemy, dt: number, ts: number): void {
  if (e.state === "walk") prowl(e, dt);
  else if (e.state === "wind" && e.n === TUSK_MOVE.hook) windHook(e, dt);
  else if (e.state === "wind") windGore(e, dt);
  else if (e.state === "lunge") chargeGore(e, ts);
  else if (e.state === "swipe") swingHook(e);
  else if (e.state === "recover" && e.n === TUSK_REST.hook) restHook(e, dt);
  else if (e.state === "recover") restGore(e, dt);
  else Object.assign(e, { state: "walk", st: 0, n: 0 });
}

export function updateBrambleTusk(e: Enemy, dt: number, ts: number): void {
  const memory = tuskMemory(e);
  memory.hookCd = Math.max(0, memory.hookCd - dt);
  act(e, dt, ts);
  e.x = clampStageX(e.x + e.vx * dt, 14);
  e.y = GROUND;
  embers(e, ts);
}
