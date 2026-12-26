import { buttonHeld, own, start, tech } from "../../../combat";
import type { MoveRun } from "../../../types/moves";
import { type ChargeState, charging } from "../shared/charge";
import { payBlood } from "./blood";
import { BLOOD_PLAN, LOW, low, pulseWindow, whirlsAtOnce } from "./plan";

const TURN_COST = 0.02;
const TOP = 3;
const SPIN = "cyclone";
const SPARED = 1;

export function openCyclone(): void {
  const state = own<ChargeState>();
  if (!whirlsAtOnce() || !charging(BLOOD_PLAN) || state.tier < TOP) {
    return;
  }
  if (state.chargeT - state.pulseAt > pulseWindow(TOP)) {
    start(SPIN);
  }
}

export function turnCyclone(run: MoveRun, cut: boolean): void {
  if (run.id !== SPIN || cut || !buttonHeld("light")) {
    return;
  }
  const spares = tech("br_bb_edge") > 1 && low(LOW.half);
  const free = spares && run.n !== SPARED;
  if (free || payBlood(TURN_COST)) {
    start(SPIN, { n: free ? SPARED : 0 });
  }
}
