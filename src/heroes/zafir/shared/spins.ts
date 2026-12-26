import { heldDirection, own, start, tech } from "../../../combat";
import { EVADES } from "../../../constants/walk";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { HitSpec, Landed } from "../../../types/moves";
import { giveMomentum, MOMENTUM, nextInRow, noteSpin, wouldTurn } from "./momentum";

const AIR_SPINS = { few: 2, many: 4 } as const;
const BOUNCE_RISE = { low: 270, high: 340 } as const;
const SKY = { most: 5, harder: 0.2 } as const;
const FAR_EVERY = 3;

export interface SpinState {
  flip: boolean;
  bounced: Enemy | null;
  bounces: number;
}

export const freshSpins = (): SpinState => ({ flip: false, bounced: null, bounces: 0 });

export const SPIN_MOVES: ReadonlySet<string> = new Set(["spin1", "spin2", "spinFar", "turn", "airSpin"]);

export interface SpinHooks {
  turned?(dir: number): void;
  bounced?(hit: Landed): void;
  airIsFree?(): boolean;
}

const airSpins = (): number => (tech("za_sky") > 0 ? AIR_SPINS.many : AIR_SPINS.few);

function airSpin(dir: number, { turned, airIsFree }: SpinHooks): boolean {
  const free = airIsFree?.() ?? false;
  if ((!free && hero.airBlows >= airSpins()) || !start("airSpin")) {
    return false;
  }
  hero.airBlows += free ? 0 : 1;
  if (noteSpin(dir)) {
    turned?.(dir);
  }
  return true;
}

function floorSpin(dir: number, turning: boolean): string {
  if (turning) {
    return "turn";
  }
  if (tech("za_road") > 1 && nextInRow(dir) % FAR_EVERY === 0) {
    return "spinFar";
  }
  return own<SpinState>().flip ? "spin2" : "spin1";
}

export function pressSpin(hooks: SpinHooks): boolean {
  const dir = heldDirection() || hero.face;
  if (!hero.ground) {
    return airSpin(dir, hooks);
  }
  const state = own<SpinState>();
  const turning = wouldTurn(dir);
  if (!start(floorSpin(dir, turning))) {
    return false;
  }
  if (noteSpin(dir)) {
    hooks.turned?.(dir);
  }
  if (!turning) {
    state.flip = !state.flip;
  }
  return true;
}

export function bounceOff(hit: Landed, { bounced }: SpinHooks): void {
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
  state.bounces++;
  hero.evades = Math.min(EVADES.most, hero.evades + 1);
  hero.airBlows = 0;
  giveMomentum(MOMENTUM.bounce);
  if (start("bounce")) {
    hero.vy = -(tech("za_kite") > 0 ? BOUNCE_RISE.high : BOUNCE_RISE.low);
    hero.ground = false;
  }
  bounced?.(hit);
}

export function skyBlow(hit: HitSpec): HitSpec {
  if (hero.ground || tech("za_sky") < 2) {
    return hit;
  }
  return { ...hit, power: hit.power * (1 + SKY.harder * Math.min(SKY.most, own<SpinState>().bounces)) };
}

export function settleSpins(): void {
  Object.assign(own<SpinState>(), { bounced: null, bounces: 0 });
}
