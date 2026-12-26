import { own, tech } from "../../../combat";

const MOST = 3;
const MORE = 5;
const PETAL_GAIN = 1.5;
const READY_SECONDS = 1.6;

export interface FocusState {
  focus: number;
  ready: number;
}

export const freshFocus = (): FocusState => ({ focus: 0, ready: 0 });

export const focusCap = (): number => (tech("sa_petals") > 0 ? MORE : MOST);

export const petalGain = (): number => (tech("sa_petals") > 1 ? PETAL_GAIN : 1);

export function giveFocus(count = 1): void {
  const state = own<FocusState>();
  state.focus = Math.min(focusCap(), state.focus + count);
}

export function spendFocus(): boolean {
  const state = own<FocusState>();
  if (state.focus < 1) {
    return false;
  }
  state.focus--;
  return true;
}

export function makeReady(seconds = READY_SECONDS): void {
  const state = own<FocusState>();
  state.ready = Math.max(state.ready, seconds);
}

export function takeReady(): boolean {
  const state = own<FocusState>();
  if (state.ready <= 0) {
    return false;
  }
  state.ready = 0;
  return true;
}

export function tickFocus(dt: number): void {
  const state = own<FocusState>();
  state.ready = Math.max(0, state.ready - dt);
}
