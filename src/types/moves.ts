import type { Enemy } from "./enemy";
import type { VfxRamp } from "./stageView";
import type { Box } from "./world";

export type Button = "light" | "heavy" | "evade" | "core" | "skill" | "burst";

/** what a blow counts as: the button that made it, or an execution */
export type BlowKind = Button | "execute";

/** how a blow lands: its stop, its shake and its sparks */
export type BlowWeight = "light" | "heavy" | "crush";

export type Span = readonly [from: number, to: number];

/** one blow of a move, in art pixels from the feet as if facing right, and in seconds from the move's start */
export interface HitSpec {
  at: number;
  until?: number;
  /** strikes the same foe again after this long, while the blow lasts */
  every?: number;
  box: Box;
  /** times attack damage */
  power: number;
  /** taken from a foe's break bar; by default none for a light, 1 for a heavy */
  breaks?: number;
  /** thrown away from the hero this fast */
  push?: number;
  /** pulled toward this many art pixels ahead of the hero */
  pull?: number;
  launch?: number;
  spike?: boolean;
  stun?: number;
  weight?: BlowWeight;
  kind?: BlowKind;
  /** strikes foes behind the hero away from the hero too */
  around?: boolean;
  tag?: string;
}

/** the hero's own speed through part of a move, along the way it faces */
export interface MotionSpec {
  at: number;
  until: number;
  vx?: number;
  vy?: number;
  /** eases the speed out to nothing over the span */
  settle?: boolean;
}

/** which drawing shows from a moment on, and how it is bent for life: a squash that springs back, a lean */
export interface FrameSpec {
  at: number;
  frame: string;
  squash?: readonly [x: number, y: number];
  angle?: number;
  dx?: number;
  dy?: number;
  ghost?: boolean;
}

export interface MoveCue {
  at: number;
  play(run: MoveRun): void;
}

export interface MoveDef {
  name: string;
  button: Button;
  kind?: BlowKind;
  /** seconds until the hero is free again */
  time: number;
  /** a string's next press may start from here; left out, `cancel` */
  link?: number;
  /** any other button may cut the move from here; left out, a moment after its last blow */
  cancel?: number;
  /** a share of gravity while it plays: 0 hangs in the air */
  gravity?: number;
  /** a share of the walk the held direction keeps */
  steer?: number;
  /** left out, the hero turns to the held direction as the move starts */
  turns?: boolean;
  /** its own motion carries the hero through foes; left out, a foe right ahead stops a cut's step */
  through?: boolean;
  safe?: Span;
  /** gold blows do not interrupt it, and it takes `ARMOR.taken` of them */
  armor?: Span;
  energy?: number;
  /** ends as the hero lands, or needs the floor or the air to start */
  lands?: boolean;
  needs?: "floor" | "air";
  /** never goes stale, for moves that are a stance or a tool */
  always?: boolean;
  frames: readonly FrameSpec[];
  hits?: readonly HitSpec[];
  motion?: readonly MotionSpec[];
  cues?: readonly MoveCue[];
}

export interface MoveRun {
  id: string;
  def: MoveDef;
  t: number;
  /** foes struck so far, once each */
  struck: Set<Enemy>;
  landed: number;
  /** the share of its damage a repeated move has left */
  fresh: number;
  /** false once the button that started it was let go */
  held: boolean;
  heldFor: number;
  /** free numbers for the kit */
  n: number;
  power: number;
}

export interface Landed {
  foe: Enemy;
  spec: HitSpec;
  kind: BlowKind;
  move: string | null;
  damage: number;
  killed: boolean;
  crushed: boolean;
  broke: boolean;
  behind: boolean;
}

/** a foe's blow about to land */
export interface FoeBlow {
  damage: number;
  fromX: number;
  foe: Enemy | null;
  /** nothing counters or stops a red blow */
  red: boolean;
  /** a projectile or a hazard, not the foe's own body */
  shot: boolean;
}

/**
 * How a kit answers a blow. `evade` lets it pass, `stop` takes nothing, `counter` also breaks the foe, `soak` takes a
 * share of the damage and is not interrupted. Null lets it land.
 */
export type BlowAnswer =
  | { kind: "evade" }
  | { kind: "stop" }
  | { kind: "counter"; breaks?: number; stagger?: number }
  | { kind: "soak"; share: number }
  | null;

export type GaugeView =
  | { kind: "pips"; label: string; value: number; max: number; lit?: boolean; hot?: number }
  | { kind: "bar"; label: string; value: number; max: number; lit?: boolean; marks?: readonly number[] }
  | { kind: "balance"; label: string; value: number; max: number; lit?: boolean };

/** a class's look in effects */
export interface FormLook {
  ramp: VfxRamp;
  accent: string;
}
