import { STAGE_FOE_DEFS } from "../stages/foeDefs";
import type { EnemyRank, EnemyType } from "../types/enemy";

const RANK_COINS: Record<EnemyRank, number> = { minion: 2, mini: 10, boss: 25 };
const STAGE_COINS = Object.fromEntries(
  Object.entries(STAGE_FOE_DEFS).map(([type, def]) => [type, RANK_COINS[def.rank]]),
) as Record<keyof typeof STAGE_FOE_DEFS, number>;

/** coins each foe drops; the basis for these numbers is in docs/meta-progress.md */
export const COIN_DROP: Record<EnemyType, number> = {
  wisp: 1,
  husk: 2,
  shepherd: 10,
  warden: 25,
  thornback: 2,
  moth: 1,
  oakheart: 8,
  mire: 2,
  stormkite: 1,
  boghulk: 10,
  golem: 2,
  sprite: 1,
  stalker: 2,
  eye: 1,
  maw: 9,
  sovereign: 40,
  unblinking: 60,
  riftgate: 6,
  goldimp: 0,
  ...STAGE_COINS,
};

/**
 * a normal wave pays its minions the coins of this many foes, base + one every `every` waves, at most `most` (the foes
 * a wave brought before waves streamed), shared over its whole quota; mini bosses, the Warden and elites are not shared
 */
export const COIN_PAID_FOES = { base: 3, every: 3, most: 9 } as const;

/** every foe drops this share more than its base; Lodestone's bonus adds to it */
export const COIN_BONUS = 0.25;

/** how dropped coins move: they pop out, fall and bounce, lie still, then fly to Kael */
export const COIN_MOTION = {
  gravity: 520,
  /** part of the speed kept after a bounce */
  bounce: 0.45,
  near: 150,
  nearPull: 0.4,
  pull: 1.3,
  magnetPull: 0.2,
  /** how close to Kael's chest a coin is picked up, in art pixels */
  reach: 12,
  pullStart: 50,
  pullAccel: 760,
  pullSpeed: 560,
  steer: 14,
} as const;
