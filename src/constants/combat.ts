export const HERO_MOVE = { jumpRise: 62, doubleJumpRise: 50 } as const;

export const STAGGER = {
  rest: 0.35,
  friction: 6,
  kick: 3.5,
  lean: 0.14,
  leanEase: 0.15,
  downLean: 0.4,
} as const;

export const HIT_COUNT = { from: 3, window: 2, tiers: [10, 25, 50] } as const;

export const SKILL_FLASH_GAP = 0.3;

export const ENEMY_AIR = {
  gravity: 760,
  juggle: -110,
  wispRecover: 1.3,
  landStun: 0.45,
  spike: 340,
  bounce: -150,
} as const;

export const TURN_DELAY = { minion: 0.45, mini: 0.7, boss: 0.9 } as const;

export const GUARD = { fromWave: 3, chip: 0.1, breakStun: 0.7 } as const;

export const JUGGLE_LIMIT = 6;

export const HURT_INVULN = 0.8;

export const SHATTER_REACH = 42;

export const CHILL_PACE = 0.5;

export const HERO_GUARD = { attackerReach: 44 } as const;

export const MULTI_KILL = { from: 3, window: 0.7, rest: 7, slow: 0.2, show: 1.3, pitch: 0.62, volume: 0.9 } as const;
