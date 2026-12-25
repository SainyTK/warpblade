import { buttonHeld, own } from "../../../combat";

export interface PressState {
  lightDown: boolean;
}

export const freshPress = (): PressState => ({ lightDown: false });

export function lightPressedNow(): boolean {
  const state = own<PressState>();
  const down = buttonHeld("light");
  const fresh = down && !state.lightDown;
  state.lightDown = down;
  return fresh;
}
