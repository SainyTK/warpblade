import { own, tech } from "../../../combat";

const MOST = 3;
const MORE_SECONDS = 1.5;
const MORE_POWER = 0.12;

export interface NightState {
  flawless: number;
  unhurt: boolean;
}

export const freshNight = (): NightState => ({ flawless: 0, unhurt: true });

export function beginNight(): void {
  own<NightState>().unhurt = true;
}

export function spoilNight(): void {
  own<NightState>().unhurt = false;
}

export function endNight(): void {
  const state = own<NightState>();
  state.flawless = state.unhurt && tech("ve_ed_flawless") > 0 ? Math.min(MOST, state.flawless + 1) : 0;
}

export const nightSeconds = (): number => MORE_SECONDS * own<NightState>().flawless;

export const nightGain = (): number => (tech("ve_ed_flawless") > 1 ? 1 + MORE_POWER * own<NightState>().flawless : 1);
