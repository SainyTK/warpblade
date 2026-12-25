import { own, start } from "../../../combat";

const KEEP = 0.6;

export interface TapState {
  /** seconds the second tap of the string stays open */
  tapLeft: number;
}

export const freshTaps = (): TapState => ({ tapLeft: 0 });

/** J tapped: the first blow, or the second inside the string */
export function tapString(first: string, second: string): boolean {
  const state = own<TapState>();
  const id = state.tapLeft > 0 ? second : first;
  state.tapLeft = id === first ? KEEP : 0;
  return start(id);
}

export function tickTaps(dt: number): void {
  const state = own<TapState>();
  state.tapLeft = Math.max(0, state.tapLeft - dt);
}
