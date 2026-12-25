import type { Enemy } from "./enemy";
import type { VfxRamp } from "./stageView";
import type { Box } from "./world";

export type Button = "light" | "heavy" | "evade" | "core" | "skill" | "burst";

export type BlowKind = Button | "execute";

export type BlowWeight = "light" | "heavy" | "crush";

export type Span = readonly [from: number, to: number];

export interface HitSpec {
  at: number;
  until?: number;
  every?: number;
  box: Box;
  power: number;
  breaks?: number;
  push?: number;
  pull?: number;
  launch?: number;
  spike?: boolean;
  stun?: number;
  weight?: BlowWeight;
  kind?: BlowKind;
  around?: boolean;
  tag?: string;
}

export interface MotionSpec {
  at: number;
  until: number;
  vx?: number;
  vy?: number;
  settle?: boolean;
}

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
  time: number;
  link?: number;
  cancel?: number;
  gravity?: number;
  steer?: number;
  turns?: boolean;
  through?: boolean;
  safe?: Span;
  armor?: Span;
  energy?: number;
  lands?: boolean;
  needs?: "floor" | "air";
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
  struck: Set<Enemy>;
  landed: number;
  fresh: number;
  held: boolean;
  heldFor: number;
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

export interface FoeBlow {
  damage: number;
  fromX: number;
  foe: Enemy | null;
  red: boolean;
  shot: boolean;
}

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

export interface FormLook {
  ramp: VfxRamp;
  accent: string;
}
