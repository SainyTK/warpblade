import type { Color } from "./color";
import type { Enemy, EnemyState, EnemyType } from "./enemy";

export interface BossCombo {
  states: readonly EnemyState[];
  chance: number;
  cast(e: Enemy): void;
}

export interface BossSignature {
  every: readonly [calm: number, enraged: number];
  telegraph: number;
  cast(e: Enemy, count: number): void;
  strikes(count: number): boolean;
}

/** low strikes are jumped, tall ones are left, high ones pass over a hero who stays on the floor */
export type StrikeShape = "low" | "tall" | "high";

/** what a strike is made of: the boss's own stuff, so its ground and its body match */
export type StrikeMatter = "root" | "mud" | "ice" | "bolt" | "storm" | "ink" | "fire" | "rift" | "rot" | "void";

/** a stretch of floor one strike covers; a ripple runs from `from` to `to` over that many seconds */
export interface StrikeZone {
  from: number;
  to: number;
  shape: StrikeShape;
  delay?: number;
  ripple?: number;
}

export interface BeatAim {
  zones: readonly StrikeZone[];
  face?: number;
  leapTo?: number;
  rushTo?: number;
}

export interface BeatLeap {
  seconds: number;
  height: number;
  pose: EnemyState;
}

/** one lit wind-up and the strike it ends in */
export interface ScriptBeat {
  wind: number;
  hold: number;
  poses: readonly [wind: EnemyState, strike: EnemyState];
  leap?: BeatLeap;
  aim(e: Enemy): BeatAim;
}

/** a boss's main attack: beats to read, and an opening when no hero was caught by any of them */
export interface BossScript {
  every: readonly [calm: number, raging: number];
  matter: StrikeMatter;
  /** how it stands as it roars on arrival and at a phase change */
  roar: EnemyState;
  hit: number;
  beats(phase: number): readonly ScriptBeat[];
}

export interface BossProfile {
  epithet: string;
  power: number;
  /** its share of a big foe's usual HP: more for one that is easy to stay beside, less for one that keeps heroes off */
  hp?: number;
  light: Color;
  adds: readonly EnemyType[];
  combo?: BossCombo;
  signature?: BossSignature;
  script?: BossScript;
  drivesPhase?: boolean;
}

export interface StageFights {
  mini: { type: EnemyType; script: BossScript };
  boss: { type: EnemyType; profile: BossProfile };
}

export type BossMoment = "gather" | "entrance" | "fight" | "shift" | "finale" | "over";

export type BossCardTone = "boss" | "art" | "fallen";

export interface BossCard {
  label: string;
  name: string;
  sub: string;
  tone: BossCardTone;
}

export interface BossBar {
  marks: readonly number[];
  phase: number;
  shielded: boolean;
  poise: number;
  broken: boolean;
  enrageIn: number | null;
}

export type BigFoeKind = "elite" | "mini" | "boss";

export type FightKind = Exclude<BigFoeKind, "elite">;
