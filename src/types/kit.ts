import type { Enemy } from "./enemy";
import type { BlowAnswer, Button, FoeBlow, GaugeView, HitSpec, Landed, MoveDef, MoveRun } from "./moves";
import type { SpriteView } from "./stageView";

export interface StandingFrame {
  frame: string;
  angle?: number;
  scaleX?: number;
  scaleY?: number;
}

export interface HeroKit {
  moves: Readonly<Record<string, MoveDef>>;
  own(): object;
  press(button: Button): boolean;
  release?(button: Button): void;
  tick?(dt: number): void;
  began?(run: MoveRun): void;
  ended?(run: MoveRun, cut: boolean): void;
  shape?(spec: HitSpec, run: MoveRun | null): HitSpec;
  against?(foe: Enemy): number;
  landed?(hit: Landed): void;
  felled?(hit: Landed): void;
  meets?(blow: FoeBlow): BlowAnswer;
  hurt?(damage: number): void;
  perfect?(blow: FoeBlow): void;
  landedOnFloor?(): void;
  views?(): readonly SpriteView[];
  stands?(): StandingFrame | null;
  guise?(): string;
  gauge(): GaugeView;
  pace?(): number;
  haste?(): number;
  alpha?(): number;
  hidden?(): boolean;
  glide?(): number;
}
