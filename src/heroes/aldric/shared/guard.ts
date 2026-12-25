import { buttonHeld, cutRun, heldDirection, own, refuseCore, start } from "../../../combat";
import { hero } from "../../../game/state";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import { fromFront, stoppable } from "./front";
import { blockFx, guardBrokenFx } from "./guardFx";
import { gainOath, loseOath, oathFor, spendOath } from "./oath";

export const GUARD = "guard";
const TURN = "turn";
const COUNTER = "counter";
const REARM = 0.35;
const BROKEN_FOR = 0.7;
const RED_COST = 20;
const SKID = 110;
const RIM_COST = 6;
const RIM_TAKEN = 0.5;

export interface GuardRules {
  /** seconds of perfect guard after the shield goes up */
  perfect: number;
  /** seconds the back must be held before the shield turns */
  turn: number;
  /** a red blow from the front breaks the guard, or is held at this share */
  red: "break" | number;
  /** walking pace behind the shield */
  pace: number;
  /** whether the shield can go up at all */
  armed(): boolean;
  /** red blows are stopped like gold ones */
  holdsRed?(): boolean;
  stopped?(blow: FoeBlow, perfect: boolean): void;
}

export interface GuardState {
  guardDown: number;
  sinceGuard: number;
  turning: number;
}

export const freshGuard = (): GuardState => ({ guardDown: 0, sinceGuard: REARM, turning: 0 });

export const guarding = (): boolean => hero.run?.id === GUARD;

export function raiseGuard(rules: GuardRules): boolean {
  const state = own<GuardState>();
  if (state.guardDown > 0 || !rules.armed()) {
    refuseCore();
    return true;
  }
  return start(GUARD, { n: state.sinceGuard >= REARM ? 1 : 0 });
}

function lowerGuard(): void {
  cutRun();
  hero.state = hero.ground ? "idle" : "air";
}

function mayRaiseAgain(rules: GuardRules): boolean {
  const state = own<GuardState>();
  return (
    !hero.run &&
    hero.ground &&
    buttonHeld("core") &&
    state.guardDown <= 0 &&
    rules.armed() &&
    hero.state !== "hurt" &&
    hero.state !== "dead"
  );
}

export function tickGuard(dt: number, rules: GuardRules): void {
  const state = own<GuardState>();
  state.guardDown = Math.max(0, state.guardDown - dt);
  const run = hero.run;
  if (run?.id !== GUARD) {
    state.sinceGuard += dt;
    state.turning = 0;
    if (mayRaiseAgain(rules)) {
      start(GUARD, { n: 0 });
    }
    return;
  }
  state.sinceGuard = 0;
  if (!run.held && run.t > rules.perfect) {
    lowerGuard();
    return;
  }
  if (heldDirection() !== -hero.face) {
    state.turning = 0;
    return;
  }
  state.turning += dt;
  if (state.turning >= rules.turn) {
    state.turning = 0;
    start(TURN, { face: -hero.face });
  }
}

const perfectNow = (rules: GuardRules): boolean => {
  const run = hero.run;
  return run !== null && run.n === 1 && run.t <= rules.perfect;
};

function breakGuard(): void {
  own<GuardState>().guardDown = BROKEN_FOR;
  loseOath(RED_COST);
  guardBrokenFx();
}

/** the shield meets a blow; undefined when the shield is not up */
export function meetGuard(blow: FoeBlow, rules: GuardRules): BlowAnswer | undefined {
  if (!guarding()) {
    return undefined;
  }
  if (!fromFront(blow)) {
    return null;
  }
  const perfect = perfectNow(rules);
  if (!stoppable(blow) && !rules.holdsRed?.()) {
    if (rules.red === "break") {
      breakGuard();
      return null;
    }
    loseOath(RED_COST);
    blockFx();
    return { kind: "soak", share: rules.red };
  }
  gainOath(oathFor(blow) * (perfect ? 2 : 1));
  rules.stopped?.(blow, perfect);
  if (perfect && blow.foe) {
    start(COUNTER);
    return { kind: "counter" };
  }
  blockFx();
  hero.vx = -hero.face * SKID;
  return { kind: "stop" };
}

/** cuts thrown from behind the shield spend Oath to take half of a gold blow from the front */
export function meetRim(blow: FoeBlow, moves: ReadonlySet<string>): BlowAnswer | undefined {
  const run = hero.run;
  if (!run || !moves.has(run.id) || !fromFront(blow) || !stoppable(blow) || !spendOath(RIM_COST)) {
    return undefined;
  }
  blockFx();
  return { kind: "soak", share: RIM_TAKEN };
}

export const guardPace = (rules: GuardRules): number => (guarding() ? rules.pace : 1);
