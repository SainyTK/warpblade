import type { HeroObject } from "../../../combat";
import type { Enemy } from "../../../types/enemy";

export type SwordMode = "flying" | "planted" | "leaping" | "returning";

export interface SwordCut {
  power: number;
  breaks?: number;
  half?: number;
  push?: number;
  pin?: number;
  launch?: number;
  nails?: boolean;
  rested?: boolean;
  home?: () => void;
  landed?: (sword: FlyingSword) => void;
  first?: (foe: Enemy) => void;
}

export interface FlyingSword extends HeroObject {
  x: number;
  y: number;
  mode: SwordMode;
  foe: Enemy | null;
  kept: number;
  dx: number;
  dy: number;
  left: number;
  wait: number;
  cut: SwordCut;
  struck: Set<Enemy>;
  high: boolean;
  size: number;
}

export const REST_SECONDS = 1;
