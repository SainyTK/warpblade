import type { Color } from "./color";

export type ViewLayer = "back" | "body" | "front";

export type VfxRamp = readonly [core: Color, light: Color, mid: Color, edge: Color];

export interface Breath {
  chest: number;
  head: number;
}

export interface SpriteView {
  sheet: string;
  frame: string;
  instead?: string;
  x: number;
  y: number;
  face: number;
  angle?: number;
  scaleX?: number;
  scaleY?: number;
  alpha?: number;
  layer?: ViewLayer;
  tint?: Color;
  tintAmount?: number;
  rim?: Color;
  add?: boolean;
  dissolve?: number;
  breath?: Breath;
}

export type VfxBook =
  | "crescent"
  | "crescentThin"
  | "uppercut"
  | "spin"
  | "thrust"
  | "cross"
  | "smash"
  | "burst"
  | "burstHeavy"
  | "shards"
  | "pillar"
  | "groundWave"
  | "smoke"
  | "dust"
  | "flame"
  | "lightning"
  | "petals"
  | "orb"
  | "rune"
  | "tornado"
  | "beam"
  | "muzzle";

interface CueAt {
  x: number;
  y: number;
  layer?: ViewLayer;
  delay?: number;
}

export interface BookCue extends CueAt {
  kind: "book";
  book: VfxBook;
  ramp: VfxRamp;
  face?: number;
  angle?: number;
  size: number;
  stretch?: number;
  life?: number;
  alpha?: number;
  vx?: number;
  vy?: number;
}

export interface ArcCue extends CueAt {
  kind: "arc";
  ramp: VfxRamp;
  face: number;
  radius: number;
  from: number;
  to: number;
  width: number;
  squash?: number;
  life?: number;
}

export interface LineCue extends CueAt {
  kind: "line";
  ramp: VfxRamp;
  toX: number;
  toY: number;
  width: number;
  life?: number;
}

export interface RingCue extends CueAt {
  kind: "ring";
  ramp: VfxRamp;
  radius: number;
  life?: number;
  bend?: number;
}

export interface SparksCue extends CueAt {
  kind: "sparks";
  ramp: VfxRamp;
  count: number;
  angle?: number;
  face?: number;
  spread?: number;
  speed: number;
  gravity?: number;
  life?: number;
  length?: number;
}

export interface GhostCue {
  kind: "ghost";
  sprite: SpriteView;
  life: number;
  color: Color;
}

export interface PunchCue {
  kind: "punch";
  x: number;
  y: number;
  zoom: number;
  life: number;
}

export interface ImpactFrameCue {
  kind: "impactFrame";
  life: number;
  color?: Color;
}

export interface SpeedLinesCue {
  kind: "speedLines";
  x: number;
  y: number;
  life: number;
  color: Color;
}

export interface HushCue {
  kind: "hush";
  life: number;
  amount: number;
}

export interface TrailCue {
  kind: "trail";
  id: string;
  x: number;
  y: number;
  ramp: VfxRamp;
  width: number;
  life?: number;
  layer?: ViewLayer;
}

export type VfxCue =
  | BookCue
  | ArcCue
  | LineCue
  | RingCue
  | SparksCue
  | GhostCue
  | PunchCue
  | ImpactFrameCue
  | SpeedLinesCue
  | HushCue
  | TrailCue;
