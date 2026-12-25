import type { Color } from "./color";

export type ViewLayer = "back" | "body" | "front";

/** four colours from the hottest core to the darkest edge: a painted effect is grey and takes its colour from here */
export type VfxRamp = readonly [core: Color, light: Color, mid: Color, edge: Color];

export interface SpriteView {
  /** "<hero>/<form>", the sheet the frame is cut from */
  sheet: string;
  frame: string;
  /** the drawing to use when the sheet has no `frame` */
  instead?: string;
  /** art pixels, where the frame's anchor stands */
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
  /** a one image pixel line around the silhouette */
  rim?: Color;
  add?: boolean;
  /** 0 is whole, 1 is gone: the sprite breaks up along noise */
  dissolve?: number;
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
  /** seconds before it shows */
  delay?: number;
}

/** a painted flipbook, played once over `life` */
export interface BookCue extends CueAt {
  kind: "book";
  book: VfxBook;
  ramp: VfxRamp;
  face?: number;
  angle?: number;
  /** its size in art pixels, across */
  size: number;
  stretch?: number;
  life?: number;
  alpha?: number;
  vx?: number;
  vy?: number;
}

/** a blade's sweep drawn as a ribbon from one angle to another, in degrees: 0 ahead, 90 up */
export interface ArcCue extends CueAt {
  kind: "arc";
  ramp: VfxRamp;
  face: number;
  radius: number;
  from: number;
  to: number;
  width: number;
  /** 1 is a circle, less lays the sweep flat */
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

/** a shock ring that bends the picture as it grows */
export interface RingCue extends CueAt {
  kind: "ring";
  ramp: VfxRamp;
  radius: number;
  life?: number;
  /** 0 bends nothing, 1 is the strongest */
  bend?: number;
}

export interface SparksCue extends CueAt {
  kind: "sparks";
  ramp: VfxRamp;
  count: number;
  /** degrees: 0 ahead, 90 up */
  angle?: number;
  face?: number;
  spread?: number;
  speed: number;
  gravity?: number;
  life?: number;
  length?: number;
}

/** a copy of a sprite left behind, fading */
export interface GhostCue {
  kind: "ghost";
  sprite: SpriteView;
  life: number;
  color: Color;
}

/** the camera leans in on a point for a moment */
export interface PunchCue {
  kind: "punch";
  x: number;
  y: number;
  /** 0.08 is 8% closer */
  zoom: number;
  life: number;
}

/** one or two drawings of stark light and dark, for the heaviest moments only */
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

/** the picture loses its colour except in heroes and their effects */
export interface HushCue {
  kind: "hush";
  life: number;
  amount: number;
}

/** a short tapering ribbon behind something thrown or flying: send one every step with the same id and its new position */
export interface TrailCue {
  kind: "trail";
  id: string;
  x: number;
  y: number;
  ramp: VfxRamp;
  /** art pixels across at the head */
  width: number;
  /** seconds each point stays, so the ribbon's length follows the speed */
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
