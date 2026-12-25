import { own, tech } from "../../../combat";
import type { GaugeView } from "../../../types/moves";
import { clamp } from "../../../utils/math";
import type { Blade } from "./blades";

export const BALANCE_END = 5;
const FEEBLE = 0.35;
const STEADY_FEEBLE = 0.7;

export interface BalanceState {
  /** Dusk is below zero, Dawn above */
  balance: number;
}

export const freshBalance = (): BalanceState => ({ balance: 0 });

const lean = (blade: Blade): number => (blade === "dusk" ? -1 : 1);

/** the blade stands at its own end of the gauge, so its blows are feeble until the other blade is used */
export const leaning = (blade: Blade): boolean => own<BalanceState>().balance * lean(blade) >= BALANCE_END;

export const feebleShare = (): number => (tech("ve_steady") > 0 ? STEADY_FEEBLE : FEEBLE);

/** one step toward the blade's end; with Steady Hands, leaving the far end sets the gauge back to the middle */
export function tip(blade: Blade): void {
  const state = own<BalanceState>();
  if (tech("ve_steady") > 1 && state.balance * lean(blade) <= -BALANCE_END) {
    state.balance = 0;
    return;
  }
  state.balance = clamp(state.balance + lean(blade), -BALANCE_END, BALANCE_END);
}

export const balanced = (within: number): boolean => Math.abs(own<BalanceState>().balance) <= within;

export const balanceGauge = (lit: boolean): GaugeView => ({
  kind: "balance",
  label: "BALANCE",
  value: own<BalanceState>().balance,
  max: BALANCE_END,
  lit,
});
