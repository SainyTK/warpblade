import { evade, own, tech } from "../../../combat";
import { type ChargePlan, type ChargeState, charging } from "./charge";

const NEARLY_FULL = 0.85;

export const stridePace = (plan: ChargePlan, crawl: number): number =>
  tech("br_stride") > 0 && charging(plan) ? NEARLY_FULL / crawl : 1;

export function strideEvade(plan: ChargePlan, id = "evade"): boolean {
  const state = own<ChargeState>();
  const kept = tech("br_stride") > 1 && charging(plan) ? { t: state.chargeT, tier: state.tier } : null;
  if (!evade(id)) {
    return false;
  }
  state.kept = kept;
  return true;
}
