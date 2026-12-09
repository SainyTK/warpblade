import { BOSS_PHASES } from "../../../../constants/bossFight";
import { game } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import { waveScale } from "../../../../utils/progression";
import { MARSHAL, MARSHAL_CRACK } from "./constants";

export const frenzied = (e: Enemy): boolean => e.hp / e.max <= BOSS_PHASES.third;

export function anvilWindTime(e: Enemy, chain: number): number {
  const base = chain > 0 ? MARSHAL.chainWind : e.phase > 1 ? MARSHAL.rageWind : MARSHAL.wind;
  return base * waveScale(game.wave).windup;
}

export const crackSegments = (e: Enemy, chain: number): number =>
  chain > 0 || e.phase > 1 ? MARSHAL_CRACK.rageSegments : MARSHAL_CRACK.segments;

export const bashWindTime = (): number => MARSHAL.bashWind * waveScale(game.wave).windup;

export function stuckTime(e: Enemy, crystal: boolean): number {
  if (crystal) return MARSHAL.crystalStuck;
  return frenzied(e) ? MARSHAL.frenzyStuck : MARSHAL.stuck;
}

export const restCooldown = (roll: number): number =>
  (MARSHAL.rest[0] + (MARSHAL.rest[1] - MARSHAL.rest[0]) * roll) * waveScale(game.wave).cooldown;
