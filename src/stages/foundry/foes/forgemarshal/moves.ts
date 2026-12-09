import { GROUND } from "../../../../constants/stage";
import { clampStageX } from "../../../../game/adventure";
import { bossCharging } from "../../../../game/bossFight";
import { foeSees } from "../../../../game/enemies/awareness";
import { facesHero, turnToHero } from "../../../../game/enemies/facing";
import { fxRng, game, hero } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import { approach } from "../../../../utils/math";
import { restAnvil, sootPuff, startAnvil, strikeAnvil, stuck, windAnvil } from "./anvil";
import { bashReady, restBash, startBash, swingBash, windBash } from "./bash";
import { MARSHAL, MARSHAL_LOOK, MARSHAL_MOVE, MARSHAL_REST } from "./constants";
import { marshalMemory } from "./memory";

export const marching = (e: Enemy): boolean => e.state === "walk";

export const steadyMarshal = (e: Enemy): boolean => e.state === "wind";

export const marshalTakes = (e: Enemy, dmg: number, loud: boolean): number =>
  loud && stuck(e) ? dmg * MARSHAL.stuckTaken : dmg;

function march(e: Enemy, dt: number): void {
  turnToHero(e, dt);
  const memory = marshalMemory(e);
  const rearing = bossCharging(e) > 0;
  if (memory.rearing && !rearing) memory.calmUntil = game.t + MARSHAL.afterVolley;
  memory.rearing = rearing;
  const gap = Math.abs(hero.x - e.x);
  const moving = (!foeSees(e) || gap > MARSHAL.stand) && e.halt <= 0 && !rearing;
  e.vx = approach(e.vx, moving ? e.face * MARSHAL.pace : 0, 200 * dt);
  if (rearing || game.t < memory.calmUntil || hero.state === "dead" || !foeSees(e)) return;
  if (e.cd <= 0 && facesHero(e) && gap < MARSHAL.anvilRange) startAnvil(e, 0);
  else if (bashReady(e)) startBash(e);
}

function act(e: Enemy, dt: number): void {
  const bash = e.n === MARSHAL_MOVE.bash;
  if (e.state === "walk") march(e, dt);
  else if (e.state === "wind" && bash) windBash(e, dt);
  else if (e.state === "wind") windAnvil(e, dt);
  else if (e.state === "swipe" && bash) swingBash(e);
  else if (e.state === "swipe") strikeAnvil(e);
  else if (e.state === "recover" && e.n === MARSHAL_REST.bash) restBash(e, dt);
  else if (e.state === "recover") restAnvil(e, dt);
  else Object.assign(e, { state: "walk", st: 0, n: 0 });
}

export function updateForgeMarshal(e: Enemy, dt: number, ts: number): void {
  const memory = marshalMemory(e);
  memory.bashCd = Math.max(0, memory.bashCd - dt);
  act(e, dt);
  e.x = clampStageX(e.x + e.vx * dt, MARSHAL.edge);
  e.y = GROUND;
  if (marching(e) && fxRng.chance(MARSHAL_LOOK.ventChance * ts)) sootPuff(e);
}
