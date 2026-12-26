import type { EnemyKind, KindRole } from "../game/enemies/kinds/kind";
import type { Color, Ramp } from "./color";
import type { Tell } from "./duel";
import type { Enemy } from "./enemy";
import type { Box } from "./world";

export interface FoeStrike {
  from: number;
  to: number;
  box: Box;
  hit: number;
}

export interface FoePush {
  from: number;
  to: number;
  vx?: number;
  vy?: number;
  home?: number;
}

export interface FoeCue {
  at: number;
  play(e: Enemy): void;
}

export interface FoeLeap {
  height: number;
  until: number;
  ahead?: number;
}

export interface FoeAttack {
  id: string;
  color: Tell;
  reach: readonly [near: number, far: number];
  lift?: number;
  weight?: number;
  phase?: 1 | 2 | 3;
  when?(e: Enemy): boolean;
  wind: number;
  lasts: number;
  rest: number;
  cool: readonly [least: number, most: number];
  lean?: number;
  tracks?: boolean;
  pushes?: readonly FoePush[];
  leap?: FoeLeap;
  strikes?: readonly FoeStrike[];
  warns?: readonly FoeCue[];
  cues?: readonly FoeCue[];
  then?: string;
}

export type FoeGait =
  | { style: "march"; speed: number; keep: number; back?: number }
  | { style: "hop"; speed: number; rise: number; every: number; keep: number }
  | { style: "float"; speed: number; height: number; orbit: number; bob: number }
  | { style: "root" };

export interface PaintedFoe {
  body: { half: number; tall: number };
  role: KindRole;
  breakBar?: number;
  light: Color;
  gait: FoeGait;
  attacks: readonly [FoeAttack, ...FoeAttack[]];
  first?: readonly [least: number, most: number];
  guards?: boolean;
  always?(e: Enemy, dt: number): void;
  more?: Partial<EnemyKind>;
}

export type ShotStyle = "orb" | "needle" | "petal" | "stone" | "bubble" | "ring" | "card" | "bone" | "flame" | "star";

export interface ShotLook {
  style: ShotStyle;
  ramp: Ramp;
  size: number;
}

export interface ShotSpec {
  look: ShotLook;
  speed: number;
  hit: number;
  gravity?: number;
  life?: number;
  homing?: number;
  bounces?: number;
  ends?(x: number, y: number): void;
}

export interface FloorWave {
  speed: number;
  reach: number;
  tall: number;
  half: number;
  hit: number;
  ramp: Ramp;
}

export interface FloorBlast {
  half: number;
  tall: number;
  warn: number;
  live: number;
  hit: number;
  ramp: Ramp;
  delay?: number;
}

export interface Beam {
  from: readonly [ahead: number, up: number];
  length: number;
  half: number;
  warn: number;
  live: number;
  hit: number;
  ramp: Ramp;
  sweep: readonly [from: number, to: number];
}

export interface FloorPool {
  half: number;
  seconds: number;
  every: number;
  hit: number;
  ramp: Ramp;
}
