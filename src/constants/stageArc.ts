export const EXPECTED_HERO_DAMAGE: readonly (readonly [level: number, times: number])[] = [
  [1, 1],
  [5, 1.93],
  [10, 3.13],
  [15, 5.06],
  [20, 8.14],
  [25, 13],
  [30, 20.8],
];

export const HERO_DPS_AT_LEVEL_1 = 30;

export const TIME_TO_KILL = { elite: 20, mini: 100, boss: 165 } as const;

export const FOE_HIT = 9;

export const ROLE_HITS = { fodder: 1.6, fighter: 6, guard: 7, brute: 11, flyer: 4, caster: 4, elite: 20 } as const;

export const SWARM_TOUGHNESS = 0.6;

export const LADDER_LEVELS = [1, 5.1, 8.4, 12, 14.9, 16.4, 19, 23.8] as const;

export const FODDER_PICK = 3;

export const PACK_ELITE = { flyer: 0.7, spacing: 1.7 } as const;

export const FOE_BAND = {
  damage: 2.5,
  damagePerLevel: 0.034,
  goldShare: 0.4,
  summonXpOfLevel: 0.1,
} as const;

export const BIG_FOE_POWER = 0.85;

export const HYPER = { foePace: 1.25, coins: 2 } as const;

export const LADDER_PICK = [4, 2, 1] as const;

export const STAGE_TIER = { hp: 0.045, damage: 0.045, pace: 0.02, crowd: 0.04 } as const;
