import { FLINCH } from "../../constants/combat";
import { FLYER_TOUGHNESS, FOE_BAND, OFF_LADDER_HITS } from "../../constants/stageArc";
import type { LadderFoe } from "../../types/campaign";
import type { Enemy, EnemyType } from "../../types/enemy";
import { ladderEntry } from "../../utils/ladder";
import { xpToNext } from "../../utils/progression";
import { bandDamage, ladderHp, packEliteHp, type StageMods } from "../../utils/stageArc";
import { coop } from "../coopHooks";
import { makeEnemy, makeFoe } from "../enemies/enemy";
import { kindOf } from "../enemies/kinds";
import { game } from "../state";
import { defense } from "./defense";

function entryFor(type: EnemyType, level: number): LadderFoe {
  const ladder = defense?.stage.ladder ?? [];
  const known = ladderEntry(ladder, type);
  if (known) return known;
  const rung = Math.max(1, ...ladder.filter((entry) => entry.level <= level).map((entry) => entry.level));
  return { foe: type, level: rung, hits: OFF_LADDER_HITS };
}

/** a stage foe's HP alone, before a room scales it */
export function stageFoeHp(type: EnemyType, level: number, elite: boolean, mods: StageMods): number {
  const { flies } = kindOf(type);
  if (elite) return packEliteHp(level, flies, mods);
  const toughness = flies ? FLYER_TOUGHNESS : 1;
  return Math.max(1, Math.round(ladderHp(entryFor(type, level), mods) * toughness));
}

export function stageFoe(type: EnemyType, x: number, y: number, level: number, xp: number, elite = false): Enemy {
  const run = defense;
  if (!run) return makeEnemy(type, x, y, 1);
  const entry = entryFor(type, level);
  const hp = stageFoeHp(type, level, elite, run.mods);
  const enemy = makeFoe(type, x, y, { hp, damage: bandDamage(level, run.mods), xp });
  enemy.elite = elite;
  enemy.fodder = !elite && enemy.rank === "minion" && entry.hits <= 1;
  enemy.armored ||= entry.level >= FLINCH.armoredFrom;
  const room = coop();
  if (room && entry.hits > 1) enemy.hp = enemy.max = room.scaleFoeHp(enemy.rank, enemy.max);
  return enemy;
}

export function summonFoe(type: EnemyType, x: number, y: number, xpShare: number): Enemy {
  if (!defense) return makeEnemy(type, x, y, game.wave, xpShare);
  const xp = xpShare * FOE_BAND.summonXpOfLevel * xpToNext(Math.round(defense.band));
  return stageFoe(type, x, y, defense.band, xp);
}

export function claimFoe(enemy: Enemy): Enemy {
  defense?.authored.add(enemy);
  game.enemies.push(enemy);
  return enemy;
}
