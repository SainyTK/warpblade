import type { Build, PickKind } from "./build";
import type { Stats } from "./stats";

/** One run's growth: it starts over when the run does. */
export interface Progress {
  level: number;
  xp: number;
  /** choices waiting, the oldest first */
  picks: readonly PickKind[];
  /** derived from the hero, the class, the level, the Armory and the shards picked up */
  stats: Stats;
  build: Build;
  heartShards: number;
  manaShards: number;
}
