import { own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HitSpec } from "../../../types/moves";
import { loadRounds, type RoundState } from "./rounds";

type Blow = Omit<HitSpec, "at" | "box">;

export const LAST_ROUND = { power: 2.5, breaks: 2 } as const;
const HIGH_POWER = 1.5;
const LANDING_ROUNDS = 2;

export const lastRound = (): number => (own<RoundState>().last ? tech("ca_last") : 0);

export const volleyPower = (): number => (!hero.ground && tech("ca_high") > 0 ? HIGH_POWER : 1);

export function fired<B extends Blow>(blow: B): B {
  const last = lastRound();
  const high = own<RoundState>().high && tech("ca_high") > 0 ? HIGH_POWER : 1;
  return {
    ...blow,
    power: blow.power * high * (last > 0 ? LAST_ROUND.power : 1),
    breaks: (blow.breaks ?? 0) + (last > 1 ? LAST_ROUND.breaks : 0),
  };
}

export function landWithRounds(): void {
  const state = own<RoundState>();
  if (state.airShot && tech("ca_high") > 1) {
    loadRounds(LANDING_ROUNDS);
  }
  state.airShot = false;
}
