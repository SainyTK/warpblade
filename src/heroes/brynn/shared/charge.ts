import { buttonHeld, formRamp, heldDirection, own, pressLag, start } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { markTiers } from "./tierMarks";

const CHEST = 18;
const NONE = -1;
const TRUE_MARK = 1;
const LIFT = "lift";

export interface ChargeState {
  chargeT: number;
  tier: number;
  pulseAt: number;
  primed: number;
}

export interface ChargePlan {
  swings: readonly string[];
  holdFrom: number;
  stances: readonly [string, string, string, string];
  releases: readonly [string, string, string, string];
  tiers: readonly [number, number, number];
  trueWindow(): number;
  overhold: number | null;
  pay?(tier: number): boolean;
}

export const freshCharge = (): ChargeState => ({ chargeT: NONE, tier: 0, pulseAt: 0, primed: 0 });

export const isTrue = (n: number): boolean => n === TRUE_MARK;

export const charging = (plan: ChargePlan): boolean => {
  const id = hero.run?.id;
  return id !== undefined && plan.stances.includes(id);
};

export const lifting = (): boolean => hero.run?.id === LIFT;

export function primeCharge(tier: number): void {
  const state = own<ChargeState>();
  state.primed = Math.max(state.primed, tier);
}

function pulse(tier: number): void {
  const ramp = formRamp();
  const y = hero.y - CHEST;
  sfx.chargeStep(tier);
  vfx({ kind: "ring", x: hero.x, y, ramp, radius: 12 + tier * 9, life: 0.18, bend: 0.15 + tier * 0.1 });
  vfx({
    kind: "sparks",
    x: hero.x - hero.face * 10,
    y: y - 10,
    ramp,
    count: 3 + tier * 3,
    speed: 90 + tier * 30,
    life: 0.22,
  });
}

function reach(plan: ChargePlan, tier: number): void {
  const state = own<ChargeState>();
  state.tier = tier;
  state.pulseAt = state.chargeT;
  pulse(tier);
  start(plan.stances[tier]);
}

function climb(plan: ChargePlan): void {
  const state = own<ChargeState>();
  while (state.tier < plan.tiers.length && state.chargeT >= plan.tiers[state.tier]) {
    if (plan.pay && !plan.pay(state.tier + 1)) {
      state.chargeT = plan.tiers[state.tier];
      return;
    }
    reach(plan, state.tier + 1);
  }
}

function begin(plan: ChargePlan, heldFor: number): void {
  const state = own<ChargeState>();
  const primed = state.primed > 0 ? plan.tiers[state.primed - 1] : 0;
  state.chargeT = Math.max(heldFor, primed);
  state.tier = 0;
  state.primed = 0;
  start(plan.stances[0]);
  climb(plan);
}

function overheld(plan: ChargePlan): boolean {
  const state = own<ChargeState>();
  return plan.overhold !== null && state.tier === 3 && state.chargeT >= plan.tiers[2] + plan.overhold;
}

export function tickCharge(plan: ChargePlan, dt: number): void {
  const state = own<ChargeState>();
  const run = hero.run;
  if (run && plan.swings.includes(run.id) && run.held && run.t >= plan.holdFrom) {
    begin(plan, run.t);
    return;
  }
  if (state.chargeT < 0) {
    return;
  }
  markTiers(state.tier, dt);
  if (!charging(plan)) {
    if (!lifting()) {
      state.chargeT = NONE;
    }
    return;
  }
  const dir = heldDirection();
  if (dir) {
    hero.face = dir;
  }
  state.chargeT += dt;
  if (overheld(plan)) {
    state.chargeT = plan.tiers[0];
    sfx.denied();
    reach(plan, 1);
    return;
  }
  climb(plan);
}

export function letGo(plan: ChargePlan): boolean {
  if (!charging(plan)) {
    return false;
  }
  const state = own<ChargeState>();
  const window = plan.trueWindow();
  const clean = state.tier > 0 && window > 0 && state.chargeT - state.pulseAt - pressLag() <= window;
  const tier = state.tier;
  state.chargeT = NONE;
  return start(plan.releases[tier], { n: clean ? TRUE_MARK : 0 });
}

export function liftCharge(plan: ChargePlan): boolean {
  return charging(plan) && start(LIFT);
}

export function endLift(plan: ChargePlan, cut: boolean): void {
  const state = own<ChargeState>();
  if (cut || state.chargeT < 0) {
    state.chargeT = NONE;
    return;
  }
  const tier = Math.min(3, state.tier + 1);
  if (!buttonHeld("light")) {
    state.chargeT = NONE;
    start(plan.releases[tier]);
    return;
  }
  state.chargeT = plan.tiers[tier - 1];
  reach(plan, tier);
}

export function chargeNow(plan: ChargePlan): void {
  begin(plan, 0);
}
