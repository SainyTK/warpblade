import { ARENA_PICKS, MAX_LEVEL, PICK_LEVELS, SKILL_SLOT_LEVELS } from "../constants/growth";

export const skillSlots = (level: number): number => SKILL_SLOT_LEVELS.filter((at) => level >= at).length;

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
