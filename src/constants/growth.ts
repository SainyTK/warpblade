import type { PickKind } from "../types/build";

export const MAX_LEVEL = 30;
/** experience for the next level in a stage: base x growth^(level - 1) */
export const XP_CURVE = { base: 15, growth: 1.3 } as const;
/** the wave arena pays fixed experience a foe, growing by wave: base + step x (level - 1) */
export const ARENA_XP_CURVE = { base: 120, step: 80 } as const;
/** attack damage and HP multiply by these every level */
export const LEVEL_GROWTH = { attack: 1.085, hp: 1.022 } as const;

/** the levels that give a choice, and what kind: the class at 8, the ascension at 22, techniques between */
export const PICK_SCHEDULE: Readonly<Record<number, PickKind>> = {
  3: "technique",
  5: "technique",
  8: "class",
  10: "technique",
  12: "technique",
  14: "technique",
  16: "technique",
  18: "technique",
  20: "technique",
  22: "ascension",
  25: "technique",
  28: "technique",
};

export const PICK_COUNT = 3;
export const TECHNIQUE_RANKS = 2;
/** how likely a held technique's second rank is dealt beside a new one */
export const CARD_WEIGHT = { fresh: 10, second: 9, ownClass: 13 } as const;
export const PICK_TOOLS = { rerolls: 2, skips: 2, banishes: 1 } as const;
/** a rest gives back this share of HP and Energy */
export const REST = { hp: 0.5, energy: 1 } as const;

/** Class Mastery: points to reach ranks 2 to 5, and what a run earns */
export const MASTERY = {
  ranks: [120, 350, 750, 1400],
  perStageShare: 60,
  clear: 60,
  perExecution: 0.5,
  hyper: 1.5,
} as const;

export const CHEST_MOTION = {
  pop: 120,
  gravity: 520,
  bounce: 0.3,
  /** seconds before a chest can be opened, so it is seen first */
  settle: 0.4,
  /** how close a hero's feet must come, in art pixels */
  reach: 11,
  /** seconds between glints */
  glint: 1.4,
} as const;

export const CHEST_NOTICE = {
  seconds: 3.5,
  perReward: 0.8,
} as const;
