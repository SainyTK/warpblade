import { EVOLVE_PARTNER_LEVEL, MASTERY, SKILL_MAX_LEVEL, SKILL_RANK_LEVELS } from "../constants/growth";
import { CHARACTERS } from "../heroes/roster";
import type { Build } from "../types/build";
import type { CharacterDef } from "../types/character";
import type { SkillDef, SkillLevel } from "../types/skill";

/** one of the hero's skills by id */
export const skillOf = (c: CharacterDef, id: string): SkillDef | undefined => c.skills.find((s) => s.id === id);

/** every hero's skills, for what is kept across runs by skill id (recipes) */
export const ALL_SKILLS: readonly SkillDef[] = CHARACTERS.flatMap((c) => c.skills);

/** any hero's skill by id */
export const findSkill = (id: string): SkillDef | undefined => ALL_SKILLS.find((s) => s.id === id);

/** the row a skill reads at a level: its evolution's once evolved */
export function skillRow(def: SkillDef, level: number, evolved: boolean): SkillLevel {
  if (evolved) return def.evolution.row;
  return def.levels[Math.max(1, Math.min(def.levels.length, level)) - 1];
}

/** the rows of every skill the build holds */
export function heldRows(c: CharacterDef, b: Build): SkillLevel[] {
  return c.skills.filter((s) => b.skills[s.id]).map((s) => skillRow(s, b.skills[s.id], b.evolved.includes(s.id)));
}

export function growthRows(b: Build): Pick<SkillLevel, "stats" | "scale">[] {
  const mastered = Object.values(b.mastery).reduce((sum, level) => sum + level, 0);
  const power = mastered * MASTERY.power;
  return [{ scale: { ad: power, ap: power } }];
}

/** a skill's rank at a level: 0 when not held, `SKILL_RANKS` at its top */
export const skillRank = (level: number): number => SKILL_RANK_LEVELS.filter((at) => level >= at).length;

/** the level a held skill reaches with one more rank */
export const nextRankLevel = (level: number): number => SKILL_RANK_LEVELS.find((at) => at > level) ?? SKILL_MAX_LEVEL;

/** the level a skill was at one rank below `level`: 0 for its first rank */
export const previousRankLevel = (level: number): number => SKILL_RANK_LEVELS.filter((at) => at < level).at(-1) ?? 0;

/** what a rank brings: the card lines of every level it passes, from the level after `from` to `to` */
export const rankLines = (def: SkillDef, from: number, to: number): string[] =>
  def.levels.slice(Math.max(1, from + 1) - 1, to).map((row) => row.text);

/** skills ready to evolve: at their top level, not evolved yet, with their partner held at `EVOLVE_PARTNER_LEVEL` */
export function readyEvolutions(c: CharacterDef, b: Build): string[] {
  return c.skills
    .filter(
      (s) =>
        (b.skills[s.id] ?? 0) >= SKILL_MAX_LEVEL &&
        !b.evolved.includes(s.id) &&
        (b.skills[s.evolution.partner] ?? 0) >= EVOLVE_PARTNER_LEVEL,
    )
    .map((s) => s.id);
}
