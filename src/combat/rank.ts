import { RANK, STALE } from "../constants/duel";
import { feat } from "../game/feat";
import { hero } from "../game/state";
import type { RankState } from "../types/hero";
import type { BlowKind, MoveDef } from "../types/moves";
import { clamp } from "../utils/math";

export const freshRank = (): RankState => ({ level: 0, recent: [] });

export const rankStep = (): number => Math.floor(hero.rank.level);
export const rankDamage = (): number => RANK.damage[rankStep()];
export const rankXp = (): number => RANK.xp[rankStep()];

/** the share of its damage a move has left, from how often it was used lately; using it counts */
export function useMove(id: string, def: MoveDef): number {
  const recent = hero.rank.recent;
  if (def.always) {
    return 1;
  }
  const seen = recent.filter((used) => used === id).length;
  hero.rank = { ...hero.rank, recent: [id, ...recent].slice(0, STALE.memory) };
  return STALE.shares[Math.min(seen, STALE.shares.length - 1)];
}

export function raiseRank(amount: number): void {
  const before = rankStep();
  hero.rank = { ...hero.rank, level: clamp(hero.rank.level + amount, 0, RANK.top) };
  if (rankStep() > before) {
    feat({ kind: "rankReached", rank: rankStep() });
  }
}

export function rankHit(kind: BlowKind, fresh: number, first: boolean): void {
  if (fresh < 1) {
    return;
  }
  raiseRank(RANK.gain[kind] * (first ? 1 : RANK.crowdShare));
}

export function dropRank(): void {
  raiseRank(-RANK.lostOnHurt);
}

export function tickRank(dt: number): void {
  if (hero.hitIdle < RANK.holdsFor && hero.hitCount > 0) {
    return;
  }
  raiseRank(-RANK.drain * dt);
}
