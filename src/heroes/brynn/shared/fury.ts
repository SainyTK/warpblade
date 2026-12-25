import { own, refuseCore, tech } from "../../../combat";
import type { GaugeView } from "../../../types/moves";

export interface FuryState {
  fury: number;
}

export const FURY = { full: 100, roar: 50, goldSoaked: 20, trueBlow: 12, tackle: 6, charged: 3 } as const;

export const freshFury = (): FuryState => ({ fury: 0 });

export function giveFury(amount: number): void {
  const state = own<FuryState>();
  state.fury = Math.min(FURY.full, state.fury + amount);
}

export function soakedGold(): void {
  giveFury(FURY.goldSoaked * (tech("br_fury") > 0 ? 2 : 1));
}

export const furyFull = (): boolean => own<FuryState>().fury >= FURY.full;

/** pay for a Roar; a refused press is still used, so it does not wait */
export function spendFury(): boolean {
  const state = own<FuryState>();
  if (state.fury < FURY.roar) {
    refuseCore();
    return false;
  }
  state.fury -= FURY.roar;
  return true;
}

export const furyGauge = (): GaugeView => {
  const { fury } = own<FuryState>();
  return { kind: "bar", label: "FURY", value: fury, max: FURY.full, marks: [FURY.roar], lit: fury >= FURY.roar };
};
