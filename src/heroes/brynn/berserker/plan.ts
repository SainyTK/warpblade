import { ascended, own, tech } from "../../../combat";
import type { ChargePlan } from "../shared/charge";
import { hpShare, payBlood } from "./blood";

export const LOW = { half: 0.5, quarter: 0.25 } as const;
export const SWINGS = ["gash1", "gash2"] as const;
const TIER_COST = 0.04;
const PULSE = 0.08;
const TOP = 3;

export interface PlanState {
  spent: number;
}

export const freshPlan = (): PlanState => ({ spent: 0 });

export const low = (share: number): boolean => hpShare() < share;

function pay(tier: number): boolean {
  const state = own<PlanState>();
  if (tier === 1) {
    state.spent = 0;
  }
  if (tier === TOP && tech("br_bb_edge") > 0 && low(LOW.half)) {
    return true;
  }
  if (!payBlood(TIER_COST)) {
    return false;
  }
  state.spent += TIER_COST;
  return true;
}

export const pulseWindow = (tier: number): number => (tier === TOP && tech("br_bb_pulse") > 0 ? PULSE : 0);

export const whirlsAtOnce = (): boolean => ascended("br_bb_cyclone");

export const BLOOD_PLAN: ChargePlan = {
  swings: SWINGS,
  holdFrom: 0.17,
  stances: ["crouch0", "crouch1", "crouch2", "crouch3"],
  get releases() {
    const whirl = tech("br_bb_edge") > 1 && low(LOW.half) ? "whirlLong" : "whirl";
    return ["gash1", "rip", "maul", whirl] as const;
  },
  tiers: [0.17, 0.27, 0.37],
  trueWindow: pulseWindow,
  overhold: null,
  pay,
};

export const CHARGE_BLOWS: ReadonlySet<string> = new Set(["rip", "maul", "whirl", "whirlLong", "cyclone"]);
