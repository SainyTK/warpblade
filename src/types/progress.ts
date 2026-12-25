import type { Build, PickKind } from "./build";
import type { Stats } from "./stats";

export interface Progress {
  level: number;
  xp: number;
  picks: readonly PickKind[];
  stats: Stats;
  build: Build;
  heartShards: number;
  manaShards: number;
}
