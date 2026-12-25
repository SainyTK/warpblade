import { heldDirection, own, start, tech } from "../../../combat";
import { EVADES } from "../../../constants/walk";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { Landed } from "../../../types/moves";
import { giveMomentum, MOMENTUM, noteSpin, wouldTurn } from "./momentum";

const AIR_SPINS = 2;
const BOUNCE_RISE = { low: 270, high: 340 } as const;

export interface SpinState {
  flip: boolean;
  bounced: Enemy | null;
}

export const freshSpins = (): SpinState => ({ flip: false, bounced: null });

export const SPIN_MOVES: ReadonlySet<string> = new Set(["spin1", "spin2", "turn", "airSpin"]);

export type SpinTurned = (dir: number) => void;

function airSpin(dir: number, turned?: SpinTurned): boolean {
  if (hero.airBlows >= AIR_SPINS || !start("airSpin")) {
    return false;
  }
  hero.airBlows++;
  if (noteSpin(dir)) {
    turned?.(dir);
  }
  return true;
}

export function pressSpin(turned?: SpinTurned): boolean {
  const dir = heldDirection() || hero.face;
  if (!hero.ground) {
    return airSpin(dir, turned);
  }
  const state = own<SpinState>();
  const turning = wouldTurn(dir);
  const id = turning ? "turn" : state.flip ? "spin2" : "spin1";
  if (!start(id)) {
    return false;
  }
  noteSpin(dir);
  if (turning) {
    turned?.(dir);
  } else {
    state.flip = !state.flip;
  }
  return true;
}

export function bounceOff(hit: Landed): void {
  const run = hero.run;
  if (!run || run.id !== "airSpin" || hit.move !== "airSpin" || hero.ground || run.n > 0) {
    return;
  }
  const state = own<SpinState>();
  if (hit.foe === state.bounced && tech("za_kite") < 2) {
    return;
  }
  run.n = 1;
  state.bounced = hit.foe;
  hero.evades = Math.min(EVADES.most, hero.evades + 1);
  hero.airBlows = 0;
  giveMomentum(MOMENTUM.bounce);
  if (start("bounce")) {
    hero.vy = -(tech("za_kite") > 0 ? BOUNCE_RISE.high : BOUNCE_RISE.low);
    hero.ground = false;
  }
}

export function settleSpins(): void {
  own<SpinState>().bounced = null;
}
