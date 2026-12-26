import { own, tech } from "../../../combat";
import { primeCharge } from "./charge";

export interface WindUpState {
  wound: boolean;
}

export const freshWindUp = (): WindUpState => ({ wound: false });

export function unwind(): void {
  own<WindUpState>().wound = false;
}

export function windUp(swing: number): void {
  const state = own<WindUpState>();
  if (swing === 0) {
    state.wound = true;
    return;
  }
  const rank = tech("br_windup");
  if (state.wound && rank > 0) {
    primeCharge(rank);
  }
  state.wound = false;
}
