import { buttonHeld, own, pressLag, start, tech } from "../../../combat";
import type { MoveRun } from "../../../types/moves";
import { type ChargePlan, type ChargeState, charging, NO_CHARGE, reach } from "./charge";

const TRUE_MARK = 1;
const LIFT = "lift";

export const isTrue = (n: number): boolean => n === TRUE_MARK;

export function letGo(plan: ChargePlan): boolean {
  if (!charging(plan)) {
    return false;
  }
  const state = own<ChargeState>();
  const tier = state.tier;
  const window = plan.trueWindow(tier);
  const clean = tier > 0 && window > 0 && state.chargeT - state.pulseAt - pressLag() <= window;
  state.chargeT = NO_CHARGE;
  return start(plan.releases[tier], { n: clean ? TRUE_MARK : 0 });
}

export function liftCharge(plan: ChargePlan): boolean {
  return charging(plan) && start(LIFT);
}

export function endLift(plan: ChargePlan, run: MoveRun, cut: boolean): void {
  const state = own<ChargeState>();
  if (cut || state.chargeT < 0) {
    state.chargeT = NO_CHARGE;
    return;
  }
  const tiers = tech("br_horns") > 1 && run.landed > 0 ? 2 : 1;
  const tier = Math.min(plan.tiers.length, state.tier + tiers);
  if (!buttonHeld("light")) {
    state.chargeT = NO_CHARGE;
    start(plan.releases[tier]);
    return;
  }
  state.chargeT = plan.tiers[tier - 1];
  reach(plan, tier);
}
