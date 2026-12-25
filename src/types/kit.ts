import type { Enemy } from "./enemy";
import type { BlowAnswer, Button, FoeBlow, GaugeView, HitSpec, Landed, MoveDef, MoveRun } from "./moves";
import type { SpriteView } from "./stageView";

export interface StandingFrame {
  frame: string;
  angle?: number;
  scaleX?: number;
  scaleY?: number;
}

/**
 * How one form of a hero plays. The engine in `src/combat` runs the moves, the walk and the rules every hero shares;
 * the kit answers the buttons and owns the hero's Core.
 */
export interface HeroKit {
  moves: Readonly<Record<string, MoveDef>>;
  /** the kit's own state at the start of a run; `own()` in `src/combat` reads it */
  own(): object;
  /** a button went down and the hero may act: true when the press was used, false keeps it waiting a moment */
  press(button: Button): boolean;
  /** a button that was down was let go, whatever the hero is doing */
  release?(button: Button): void;
  /** every step, before presses are read */
  tick?(dt: number): void;
  began?(run: MoveRun): void;
  ended?(run: MoveRun, cut: boolean): void;
  /** changes a blow as it is thrown: a technique's reach, a charge's power */
  shape?(spec: HitSpec, run: MoveRun | null): HitSpec;
  /** a multiplier on what a blow deals to this foe: a named rival takes more; left out, 1 */
  against?(foe: Enemy): number;
  landed?(hit: Landed): void;
  felled?(hit: Landed): void;
  /** a foe's blow reaches the hero; red blows come here too, and only a kit that says so may answer them */
  meets?(blow: FoeBlow): BlowAnswer;
  hurt?(damage: number): void;
  perfect?(blow: FoeBlow): void;
  landedOnFloor?(): void;
  /** what is drawn besides the body: a planted sword, a circling blade */
  views?(): readonly SpriteView[];
  /** the drawing of the free hero in a stance of the kit's own; null for the usual walk, run and jump */
  stands?(): StandingFrame | null;
  /** a prefix for the drawings of the free hero (`bare` turns `run1` into `bareRun1`), for a hero whose weapon is away;
   *  a drawing the sheet does not have falls back to the usual one. Left out or empty, the usual drawings */
  guise?(): string;
  gauge(): GaugeView;
  /** multipliers on the walk; left out, 1 */
  pace?(): number;
  /** how fast the hero's moves run; left out, 1 */
  haste?(): number;
  /** how solid the body is drawn, 0 to 1 */
  alpha?(): number;
  /** no foe sees the hero: none turns to them or starts an attack at them */
  hidden?(): boolean;
  /** gravity while falling with jump held, for heroes that glide; left out, 1 */
  glide?(): number;
}
