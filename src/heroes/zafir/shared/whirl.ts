import { own, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HitSpec, MoveRun } from "../../../types/moves";
import { giveMomentum, MOMENTUM, momentum, momentumShare, setSpending, spendMomentum } from "./momentum";

const WHIRL = { holdFrom: 0.2, least: 12, drain: 26, slowDrain: 0.5 } as const;
const FLING = { least: 0.6, most: 1.5, crushFrom: 0.66 } as const;
const BREAK_STEPS = 2;
const EYE_PULL = 1.5;
const HOOK_PULL = 14;
const KEPT = 1 / 3;

export interface WhirlState {
  flung: number;
  whirledFrom: number;
}

export const freshWhirl = (): WhirlState => ({ flung: 0, whirledFrom: 0 });

const KICKS: ReadonlySet<string> = new Set(["kick", "airKick"]);

export const pressKick = (): boolean => start(hero.ground ? "kick" : "airKick");

export const whirling = (): boolean => hero.run?.id === "whirl";

export const flungShare = (): number => own<WhirlState>().flung;

function fling(): void {
  const state = own<WhirlState>();
  const lastTurn = tech("za_last");
  state.flung = lastTurn > 0 ? Math.max(state.whirledFrom, momentumShare()) : momentumShare();
  spendMomentum(momentum());
  if (lastTurn > 1) {
    giveMomentum(MOMENTUM.most * state.whirledFrom * KEPT);
  }
  setSpending(false);
  start("fling");
}

export function tickWhirl(dt: number, drainShare = 1): void {
  const run = hero.run;
  if (run && KICKS.has(run.id) && run.held && run.t >= WHIRL.holdFrom && momentum() >= WHIRL.least && start("whirl")) {
    own<WhirlState>().whirledFrom = momentumShare();
    setSpending(true);
    return;
  }
  if (run?.id !== "whirl") {
    return;
  }
  const slow = tech("za_eye") > 1 ? WHIRL.slowDrain : 1;
  spendMomentum(Math.min(momentum(), WHIRL.drain * slow * drainShare * dt));
  if (!run.held || momentum() <= 0) {
    fling();
  }
}

export function endWhirl(run: MoveRun): void {
  if (run.id === "whirl") {
    setSpending(false);
  }
}

export function whirlBlow(spec: HitSpec, run: MoveRun): HitSpec {
  if (run.id === "whirl" && tech("za_eye") > 0) {
    const [x0, y0, x1, y1] = spec.box;
    return { ...spec, box: [x0 * EYE_PULL, y0, x1 * EYE_PULL, y1] };
  }
  if (KICKS.has(run.id)) {
    return tech("za_hook") > 0 ? { ...spec, pull: HOOK_PULL, breaks: tech("za_hook") > 1 ? 2 : spec.breaks } : spec;
  }
  if (run.id !== "fling") {
    return spec;
  }
  const flung = flungShare();
  return {
    ...spec,
    power: spec.power * (FLING.least + (FLING.most - FLING.least) * flung),
    breaks: 1 + Math.round(BREAK_STEPS * flung),
    weight: flung >= FLING.crushFrom ? "crush" : spec.weight,
  };
}
