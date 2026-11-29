import { ARENA_PICKS, MAX_LEVEL, SKILL_SLOT_LEVELS, STAGE_PICKS } from "../constants/growth";
import { levelAtShare } from "./defenseClock";

export const skillSlots = (level: number): number => SKILL_SLOT_LEVELS.filter((at) => level >= at).length;

/** the hero levels that give a pick in a stage: where the band stands at even steps of the clock */
export const PICK_LEVELS: readonly number[] = Array.from({ length: STAGE_PICKS }, (_, i) =>
  Math.round(levelAtShare((i + 1) / (STAGE_PICKS + 1))),
);

/** a level gives a pick on the stage schedule, or every few levels in the wave arena */
function picksAtLevel(level: number, arena: boolean): number {
  if (level < 2 || level > MAX_LEVEL) return 0;
  if (arena) return level <= ARENA_PICKS.everyLevelTo || level % ARENA_PICKS.thenEvery === 0 ? 1 : 0;
  return PICK_LEVELS.includes(level) ? 1 : 0;
}

export function picksBetween(from: number, to: number, arena = false): number {
  let picks = 0;
  for (let level = from + 1; level <= to; level++) picks += picksAtLevel(level, arena);
  return picks;
}
