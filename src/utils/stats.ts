import { LEVEL_GROWTH } from "../constants/growth";
import type { CharacterDef } from "../types/character";
import type { FormDef } from "../types/form";
import type { StatKey, Stats } from "../types/stats";

export const STAT_KEYS: readonly StatKey[] = ["ad", "hp", "energy", "crit", "move"];

export function computeStats(c: CharacterDef, formDef: FormDef, level: number, bonus: Partial<Stats> = {}): Stats {
  const out = { ...c.base };
  for (const k of STAT_KEYS) {
    out[k] += bonus[k] ?? 0;
  }
  out.ad *= LEVEL_GROWTH.attack ** (level - 1);
  out.hp *= LEVEL_GROWTH.hp ** (level - 1) * formDef.stats.hp;
  return out;
}
