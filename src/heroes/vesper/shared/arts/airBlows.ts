import { own, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import type { Landed, MoveRun } from "../../../../types/moves";

const MORE = 2;
const PER_BLOW = 0.15;
const MOST = 6;

export interface AirBlowState {
  airLanded: number;
  airRun: MoveRun | null;
}

export const freshAirBlows = (): AirBlowState => ({ airLanded: 0, airRun: null });

export const airBlowsIn = (plain: number): number => (tech("ve_air") > 0 ? plain * MORE : plain);

export function sharpenAir(run: MoveRun): void {
  if (!hero.ground && tech("ve_air") > 1) {
    run.power *= 1 + PER_BLOW * Math.min(MOST, own<AirBlowState>().airLanded);
  }
}

export function countAirBlow(hit: Landed): void {
  const state = own<AirBlowState>();
  const ownBlow = hero.run !== null && hit.move === hero.run.id;
  if (hero.ground || (ownBlow && state.airRun === hero.run)) {
    return;
  }
  state.airRun = ownBlow ? hero.run : state.airRun;
  state.airLanded++;
}

export function landFromAir(): void {
  own<AirBlowState>().airLanded = 0;
}
