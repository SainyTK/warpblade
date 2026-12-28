import type { FormId } from "./heroSheet";
import type { MoveRun } from "./moves";
import type { Platform } from "./world";

export type HeroState = "idle" | "run" | "air" | "land" | "act" | "hurt" | "dead";

export type Step =
  | "free"
  | "still"
  | "start"
  | "run"
  | "skid"
  | "settle"
  | "turn"
  | "pivot"
  | "launch"
  | "rise"
  | "apex"
  | "drop"
  | "fall"
  | "touch"
  | "land"
  | "rebound"
  | "recoverLow"
  | "recoverHigh";

export type DenyReason = "energy" | "burst" | "core";

export interface RankState {
  level: number;
  recent: readonly string[];
}

export interface Hero {
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: number;
  ground: boolean;
  state: HeroState;
  st: number;
  hp: number;
  energy: number;
  burst: number;
  inv: number;
  jumps: number;
  drop: number;
  droppedPlatform: Platform | null;
  footing: number;
  run: MoveRun | null;
  chain: number;
  link: number;
  airBlows: number;
  evades: number;
  evadeIn: number;
  slip: number;
  opening: number;
  step: Step;
  stepFor: number;
  stride: number;
  hitCount: number;
  hitIdle: number;
  rank: RankState;
  form: FormId;
  denied: Record<DenyReason, number>;
  struckAt: number;
}
