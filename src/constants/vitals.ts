import type { ShardKind } from "../types/game";

export const SHARD_GAIN: Readonly<Record<ShardKind, number>> = { heart: 3, mana: 2 };

export const SHARD_DROP = {
  eliteChance: 0.1,
  minionChance: 0.0015,
} as const;

export const SHARD_MOTION = {
  gravity: 420,
  bounce: 0.35,
  pull: 7,
  reach: 13,
  pullAccel: 700,
  pullStart: 50,
  pullSpeed: 420,
  steer: 14,
} as const;

/** in a big foe fight a shard shows as a word this high over the hero, with no plate across the stage */
export const SHARD_CUE_LIFT = 38;

export const SHARD_NAME: Readonly<Record<ShardKind, string>> = { heart: "Heart Shard", mana: "Energy Shard" };

export const VITAL_BAR = { start: 0.6, fullShards: { heart: 36, mana: 21 } } as const;
