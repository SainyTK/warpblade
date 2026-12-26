import { buttonHeld, formRamp, freeFrom, heldDirection, own, start } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { markTiers } from "./tierMarks";

const CHEST = 18;
const LIFT = "lift";
export const NO_CHARGE = -1;

interface KeptCharge {
  t: number;
  tier: number;
}

export interface ChargeState {
  chargeT: number;
  tier: number;
  pulseAt: number;
  primed: number;
  free: number;
  kept: KeptCharge | null;
}

export interface ChargePlan {
  swings: readonly string[];
  holdFrom: number;
  stances: readonly string[];
  releases: readonly string[];
  tiers: readonly number[];
  trueWindow(tier: number): number;
  overhold: number | null;
  pay?(tier: number): boolean;
}

export const freshCharge = (): ChargeState => ({
  chargeT: NO_CHARGE,
  tier: 0,
  pulseAt: 0,
  primed: 0,
  free: 0,
  kept: null,
});

export const charging = (plan: ChargePlan): boolean => {
  const id = hero.run?.id;
  return id !== undefined && plan.stances.includes(id);
};

export const lifting = (): boolean => hero.run?.id === LIFT;

export function primeCharge(tier: number, free = false): void {
  const state = own<ChargeState>();
  state.primed = Math.max(state.primed, tier);
  state.free = free ? Math.max(state.free, tier) : state.free;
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

export function reach(plan: ChargePlan, tier: number): void {
  const state = own<ChargeState>();
  state.tier = tier;
  state.pulseAt = state.chargeT;
  pulse(tier);
  start(plan.stances[tier]);
}

function climb(plan: ChargePlan): void {
  const state = own<ChargeState>();
  while (state.tier < plan.tiers.length && state.chargeT >= plan.tiers[state.tier]) {
    const free = state.tier < state.free;
    if (plan.pay && !free && !plan.pay(state.tier + 1)) {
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
  state.free = 0;
}

function overheld(plan: ChargePlan): boolean {
  const state = own<ChargeState>();
  const top = plan.tiers.length;
  return plan.overhold !== null && state.tier === top && state.chargeT >= plan.tiers[top - 1] + plan.overhold;
}

export function raiseCharge(plan: ChargePlan): void {
  const state = own<ChargeState>();
  if (state.tier < plan.tiers.length) {
    state.chargeT = plan.tiers[state.tier];
    reach(plan, state.tier + 1);
  }
}

function takeUpKept(plan: ChargePlan): boolean {
  const state = own<ChargeState>();
  const run = hero.run;
  const evading = run?.def.button === "evade";
  if (!state.kept || (evading && run.t < freeFrom(run.def))) {
    return false;
  }
  const { t, tier } = state.kept;
  state.kept = null;
  if (!buttonHeld("light") || hero.state === "hurt" || (run && !evading)) {
    return false;
  }
  state.free = tier;
  begin(plan, t);
  state.pulseAt = NO_CHARGE;
  return true;
}

export function tickCharge(plan: ChargePlan, dt: number): void {
  const state = own<ChargeState>();
  const run = hero.run;
  if (takeUpKept(plan)) {
    return;
  }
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
      state.chargeT = NO_CHARGE;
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

export function chargeNow(plan: ChargePlan): void {
  begin(plan, 0);
}
