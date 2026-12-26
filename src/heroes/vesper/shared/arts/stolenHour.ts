import { ghost, own, tech } from "../../../../combat";
import { hero } from "../../../../game/state";

const SECONDS = 4;
const MOST_SECONDS = 6;
const PER_BLOW = 0.25;
const PACE = 4 / 3;

export interface HourState {
  hourLeft: number;
}

export const freshHour = (): HourState => ({ hourLeft: 0 });

export function stealHour(): void {
  if (tech("ve_hour") > 0) {
    own<HourState>().hourLeft = SECONDS;
  }
}

export function lengthenHour(): void {
  const state = own<HourState>();
  if (state.hourLeft > 0 && tech("ve_hour") > 1) {
    state.hourLeft = Math.min(MOST_SECONDS, state.hourLeft + PER_BLOW);
  }
}

export function trailHour(): void {
  if (own<HourState>().hourLeft > 0) {
    ghost();
  }
}

export function tickHour(dt: number): void {
  const state = own<HourState>();
  state.hourLeft = Math.max(0, state.hourLeft - dt);
}

export function hourPace(): number {
  const button = hero.run?.def.button;
  const blade = button === "light" || button === "heavy";
  return blade && own<HourState>().hourLeft > 0 ? PACE : 1;
}
