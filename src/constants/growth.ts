import type { PickKind } from "../types/build";

export const MAX_LEVEL = 30;
export const XP_CURVE = { base: 15, growth: 1.3 } as const;
export const LEVEL_GROWTH = { attack: 1.085, hp: 1.022 } as const;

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
export const CARDS_SHOWN = { least: 2, most: 4 } as const;
export const TECHNIQUE_RANKS = 2;
export const CARD_WEIGHT = { fresh: 10, second: 16, ownClass: 13, keystone: 34 } as const;
export const PICK_TOOLS = { rerolls: 2, skips: 2, banishes: 1 } as const;
export const REST = { hp: 0.5, energy: 1 } as const;

export const MASTERY = {
  ranks: [120, 350, 750, 1400, 2200, 3200, 4400, 5800, 7500],
  masterAt: 5,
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
