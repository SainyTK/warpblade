import { rankXp } from "../combat";
import { MAX_LEVEL, PICK_SCHEDULE } from "../constants/growth";
import { LEVEL_UP_RESTORE } from "../constants/progression";
import { armoryBonus, runRates } from "../store/meta";
import { formOf } from "../utils/forms";
import { xpToNext } from "../utils/progression";
import { computeStats } from "../utils/stats";
import { isAdventure } from "./adventure";
import { character, freshProgress, game, hero, progress } from "./state";

export function refreshProgress(): void {
  progress.stats = computeStats(character, formOf(character, hero.form), progress.level, armoryBonus());
  hero.hp = Math.min(hero.hp, progress.stats.hp);
  hero.energy = Math.min(hero.energy, progress.stats.energy);
}

export function gainXp(amount: number): void {
  if (progress.level >= MAX_LEVEL) return;
  progress.xp += amount;
  const from = progress.level;
  const arena = !isAdventure();
  while (progress.level < MAX_LEVEL && progress.xp >= xpToNext(progress.level, arena)) {
    progress.xp -= xpToNext(progress.level, arena);
    progress.level++;
    const kind = PICK_SCHEDULE[progress.level];
    if (kind) progress.picks = [...progress.picks, kind];
  }
  if (progress.level === from) return;
  refreshProgress();
  hero.hp = Math.min(progress.stats.hp, hero.hp + progress.stats.hp * LEVEL_UP_RESTORE);
}

export const earnXp = (amount: number): void => gainXp(amount * runRates().xp * rankXp());

export function openPicks(): void {
  if (progress.picks.length && game.mode === "play") game.mode = "pick";
}

export function leavePicks(): void {
  if (game.mode === "pick") game.mode = "play";
}

export function resetProgress(): void {
  Object.assign(progress, freshProgress());
}
