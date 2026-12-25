import type { Effect } from "./effect";

export interface KillBlow {
  dir: number;
  damage: number;
  heavy: boolean;
  bodiesPassed: number;
}

export interface Body extends Effect {
  bornAt: number;
  dissolveNow(): void;
}

export interface BodyFeel {
  speed: number;
  lift: number;
  spin: number;
  lie: number;
  fade: number;
  least: number;
}
