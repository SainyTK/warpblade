import { FOE_BAND } from "../../constants/stageArc";
import type { Enemy, EnemyType } from "../../types/enemy";
import { ladderEntry } from "../../utils/ladder";
import { xpToNext } from "../../utils/progression";
import { bandDamage, packEliteHp, roleHp, type StageMods } from "../../utils/stageArc";
import { coop } from "../coopHooks";
import { makeEnemy, makeFoe } from "../enemies/enemy";
import { kindOf } from "../enemies/kinds";
import { game } from "../state";
import { defense } from "./defense";

function isFodder(type: EnemyType): boolean {
  const ladder = defense?.stage.ladder ?? [];
  const first = Math.min(...ladder.map((entry) => entry.level));
  return ladderEntry(ladder, type)?.level === first;
}

export function stageFoeHp(type: EnemyType, level: number, elite: boolean, mods: StageMods, toughness = 1): number {
  const kind = kindOf(type);
  if (elite) {
    return packEliteHp(level, kind.flies, mods);
  }
  return roleHp(isFodder(type) ? "fodder" : kind.duel.role, level, mods, toughness);
}

export function stageFoe(
  type: EnemyType,
  x: number,
  y: number,
  level: number,
  xp: number,
  elite = false,
  toughness = 1,
): Enemy {
  const run = defense;
  if (!run) {
    return makeEnemy(type, x, y, 1);
  }
  const hp = stageFoeHp(type, level, elite, run.mods, toughness);
  const enemy = makeFoe(type, x, y, { hp, damage: bandDamage(level, run.mods), xp });
  enemy.elite = elite;
  enemy.fodder = !elite && enemy.rank === "minion" && isFodder(type);
  const room = coop();
  if (room && !enemy.fodder) {
    enemy.hp = enemy.max = room.scaleFoeHp(enemy.rank, enemy.max);
  }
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
