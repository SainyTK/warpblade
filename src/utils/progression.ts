import { ARENA_XP_CURVE, MAX_LEVEL, XP_CURVE } from "../constants/growth";
import { AGGRESSION, STAGE_WAVES, WAVE_SCALE } from "../constants/waves";
import type { FoeScale } from "../types/enemy";

/** experience needed to go from this level to the next; 0 at the cap */
export function xpToNext(level: number, arena = false): number {
  if (level >= MAX_LEVEL) return 0;
  if (arena) return ARENA_XP_CURVE.base + ARENA_XP_CURVE.step * (level - 1);
  return Math.round(XP_CURVE.base * XP_CURVE.growth ** (level - 1));
}

/** experience from level 1 up to the start of a level */
export function xpToReach(level: number, arena = false): number {
  let total = 0;
  for (let l = 1; l < Math.min(level, MAX_LEVEL); l++) total += xpToNext(l, arena);
  return total;
}

/**
 * how much a wave scales foe HP and experience (compounding), foe damage (linear), and how much shorter foes' pauses and
 * wind-ups get
 */
export function waveScale(wave: number): FoeScale & { cooldown: number; windup: number } {
  const n = Math.max(0, Math.min(STAGE_WAVES, wave) - 1);
  return {
    hp: WAVE_SCALE.hp ** n,
    damage: 1 + WAVE_SCALE.damage * n,
    xp: WAVE_SCALE.xp ** n,
    cooldown: Math.max(AGGRESSION.cooldownFloor, 1 - AGGRESSION.cooldown * n),
    windup: Math.max(AGGRESSION.windupFloor, 1 - AGGRESSION.windup * n),
  };
}
