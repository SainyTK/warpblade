export const EXPECTED_HERO_DAMAGE: readonly (readonly [level: number, times: number])[] = [
  [1, 1],
  [5.1, 1.15],
  [9.6, 2],
  [15.5, 2.4],
  [24.4, 25],
  [30, 210],
];

export const CROWD_TOUGHNESS: readonly (readonly [level: number, times: number])[] = [
  [1, 1],
  [14, 1],
  [17, 3.2],
  [24.4, 0.97],
  [30, 0.36],
];

export const HERO_DPS_AT_LEVEL_1 = 30;

export const TIME_TO_KILL = { elite: 20, mini: 420, boss: 300 } as const;

export const FOE_HIT = 10;

/** a pack foe takes this share of its ladder step's hits, since a stage brings all its foes in five minutes */
export const PACK_HITS = 0.62;

export const OFF_LADDER_HITS = 4;

export const LADDER_RUNGS = [
  { level: 1, hits: 1 },
  { level: 5.1, hits: 20 },
  { level: 8.4, hits: 26 },
  { level: 12, hits: 30 },
  { level: 14.9, hits: 32 },
  { level: 16.4, hits: 34 },
  { level: 19, hits: 38 },
  { level: 23.8, hits: 42 },
] as const;

export const FLYER_TOUGHNESS = 0.5;

export const PACK_ELITE = { hits: 36, flyer: 0.7, spacing: 1.7 } as const;

export const FOE_BAND = {
  damagePerLevel: 0.034,
  goldShare: 0.4,
  summonXpOfLevel: 0.1,
} as const;

export const BIG_FOE_POWER = 0.85;

export const HYPER = { foePace: 1.25, coins: 2 } as const;

export const LADDER_PICK = [4, 2, 1] as const;
