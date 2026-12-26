import type { EraId } from "../constants/eras";
import type { VowId } from "./bond";
import type { Color } from "./color";
import type { EnemyType } from "./enemy";
import type { Platform, Point } from "./world";

export type StageId =
  | "prologue"
  | "marsh"
  | "moonlit"
  | "veil"
  | "foundry"
  | "glacier"
  | "skyway"
  | "blight"
  | "archive"
  | "citadel"
  | FarStageId;

export type FarStageId =
  | "sunken"
  | "lantern"
  | "dunes"
  | "orchard"
  | "meridian"
  | "theatre"
  | "crater"
  | "mirrormere"
  | "hive"
  | "firstrift";

export type ArtId =
  | "mirespit"
  | "gloamlantern"
  | "riftlance"
  | "forgeflare"
  | "rimefang"
  | "galecall"
  | "sporeburst"
  | "inkwave";

export interface Patrol extends Point {
  kind: "ground" | "flyer";
  type?: EnemyType;
  elite?: boolean;
}

export interface Pack {
  hold: number;
  foes: readonly [Patrol, ...Patrol[]];
}

export interface LadderFoe {
  foe: EnemyType;
  level: number;
  most?: number;
}

export type StageTier = 1 | 2 | 3 | 4 | 5 | 6;

export interface StageTwist {
  name: string;
  text: string;
  heartChance?: number;
  crowd?: number;
  foeHp?: number;
  foeDamage?: number;
  foePace?: number;
  eliteEvery?: number;
  coins?: number;
  heroGravity?: number;
  throws?: number;
  rises?: number;
  elitePairs?: boolean;
  quickens?: number;
}

export type MiniMove = "pillars" | "spikes" | "call" | "thorns";

export interface MiniBossDef {
  name: string;
  epithet: string;
  base: EnemyType;
  light: Color;
  power: number;
  hp?: number;
  /** moves cast beside its own; left out by a mini boss that fights by a script */
  moves?: readonly [MiniMove, ...MiniMove[]];
  adds: readonly EnemyType[];
}

export interface Approach {
  roomCap: number;
  parSeconds: number;
  length: number;
  slabs: readonly Platform[];
  walls: readonly Platform[];
  arenaSlabs: readonly Platform[];
  packs: readonly Pack[];
  mentorSites: readonly [Point, ...Point[]];
  spikes: readonly Platform[];
}

export interface StageHazard {
  reset(): void;
  update(dt: number): void;
  drawBack?(cameraX: number, t: number): void;
  drawFront?(cameraX: number, t: number): void;
}

export interface StageDef {
  id: StageId;
  name: string;
  mapBlurb: string;
  era: EraId;
  ladder: readonly LadderFoe[];
  boss: EnemyType;
  mini: MiniBossDef;
  twist: StageTwist;
  weakTo?: ArtId;
  calls?: readonly EnemyType[];
  areas: readonly [Approach, ...Approach[]];
  hazard?: StageHazard;
}

export interface StageChoice {
  stage: StageId;
  hyper: boolean;
  vows?: readonly VowId[];
  daily?: string;
}
