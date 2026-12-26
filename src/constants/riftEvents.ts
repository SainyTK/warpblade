export const EVENT_SHARES: readonly (readonly [from: number, to: number])[] = [
  [0.19, 0.25],
  [0.5, 0.6],
  [0.4, 0.46],
];

export const EVENT_USUAL = 2;

export const LEG_EVENT = { chance: 0.5, from: 0.35, to: 0.55 } as const;

export const FALLING_STAR = {
  warn: 2.4,
  stays: 15,
  blows: 3,
  near: 90,
  far: 210,
  half: 10,
  tall: 24,
  strike: { power: 5, breaks: 3, push: 220, launch: -200 },
  reach: 64,
} as const;

export const GOLD_THIEF = { seconds: 15, coins: 34, perBlow: 1, hits: 14 } as const;

export const RED_HOUR = { seconds: 16, pace: 1.22, gold: 2 } as const;

export const STILL_HOUR = { seconds: 9, pace: 0.35, big: 0.7 } as const;

export const CRYSTAL_RAIN = { count: 9, every: 0.7, stays: 12, charge: 0.1, spread: 230, reach: 14 } as const;

export const RIFT_STORM = {
  seconds: 9,
  every: 0.62,
  warn: 0.95,
  live: 0.14,
  half: 15,
  hit: 14,
  strike: { power: 4, breaks: 2, stun: 0.4 },
  spread: 250,
} as const;

export const WAR_BANNER = {
  blows: 7,
  away: 170,
  reach: 120,
  taken: 0.5,
  mend: 0.12,
  half: 8,
  tall: 48,
  seconds: 30,
} as const;

export const TWIN_RIVALS = { away: 190 } as const;

export const BOUNTY = { seconds: 24, away: 210, coins: 24, toughness: 1.5 } as const;

export const ANVIL = { price: 40, away: 70, half: 14, tall: 22, seconds: 22 } as const;
