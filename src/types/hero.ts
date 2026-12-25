import type { FormId } from "./heroSheet";
import type { MoveRun } from "./moves";
import type { Platform } from "./world";

export type HeroState = "idle" | "run" | "air" | "land" | "act" | "hurt" | "dead";

/** why a press was refused */
export type DenyReason = "energy" | "burst" | "core";

export interface RankState {
  /** 0 is D, 4 is S; the part after the point is how far to the next */
  level: number;
  /** the last moves used, newest first */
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
  /** 0 to 100 */
  burst: number;
  /** seconds nothing can hurt the hero */
  inv: number;
  jumps: number;
  drop: number;
  droppedPlatform: Platform | null;
  /** seconds of footing left after walking off a ledge */
  footing: number;
  run: MoveRun | null;
  /** the string so far: how many J in a row, and seconds left to go on */
  chain: number;
  link: number;
  /** air blows since the floor */
  airBlows: number;
  evades: number;
  evadeIn: number;
  /** seconds since an evade began, while a blow still counts as perfectly evaded */
  slip: number;
  /** seconds left in which the next heavy crushes */
  opening: number;
  strideAt: number;
  hitCount: number;
  hitIdle: number;
  rank: RankState;
  form: FormId;
  denied: Record<DenyReason, number>;
  struckAt: number;
}
