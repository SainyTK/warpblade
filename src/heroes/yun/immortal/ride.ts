import { ascended, downHeld, giveEnergy, own, strike, tech } from "../../../combat";
import { isHeld } from "../../../game/input";
import { hero } from "../../../game/state";
import type { StandingFrame } from "../../../types/kit";

const DRAIN = 5;
const LEAST = 1;
const PACE = 0.8;
const DIVE = { speed: 170, every: 0.2, power: 0.6 } as const;

export interface RideState {
  riding: boolean;
  diveCut: number;
}

export const freshRide = (): RideState => ({ riding: false, diveCut: 0 });

export const riding = (): boolean => own<RideState>().riding;

const drain = (): number => (ascended("yu_cloudsea") ? 0 : DRAIN * (tech("yu_im_ride") > 0 ? 0.5 : 1));

function dive(dt: number): void {
  const state = own<RideState>();
  hero.vy = DIVE.speed;
  state.diveCut -= dt;
  if (state.diveCut > 0) {
    return;
  }
  state.diveCut = DIVE.every;
  strike(
    [hero.x - 18, hero.y - 30, hero.x + 18, hero.y + 12],
    { power: DIVE.power, push: 30, weight: "light" },
    { kind: "light", move: "dive" },
  );
}

export function tickRide(dt: number): void {
  const state = own<RideState>();
  state.riding = !hero.ground && isHeld("jump") && hero.vy >= 0 && hero.energy > LEAST;
  if (!state.riding) {
    return;
  }
  giveEnergy(-drain() * dt);
  if (downHeld() && !hero.run && tech("yu_im_ride") > 1) {
    dive(dt);
  }
}

export const rideFall = (fall: number): number => (riding() && !downHeld() ? 0 : fall);

export const ridePace = (): number => (riding() ? PACE : 1);

export const rideStance = (): StandingFrame | null => (riding() ? { frame: downHeld() ? "rideDive" : "ride" } : null);
