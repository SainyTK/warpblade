import { own } from "../../../combat";
import { progress } from "../../../game/state";
import type { FoeBlow, GaugeView } from "../../../types/moves";
import { clamp } from "../../../utils/math";

export const OATH = { full: 100, mark: 50, fadeAfter: 5, fade: 6, least: 8, most: 30, perHp: 40 } as const;

export interface OathState {
  oath: number;
  oathIdle: number;
}

export const freshOath = (): OathState => ({ oath: 0, oathIdle: 0 });

export const oathHeld = (): number => own<OathState>().oath;

export function gainOath(amount: number): void {
  const state = own<OathState>();
  state.oath = Math.min(OATH.full, state.oath + amount);
  state.oathIdle = 0;
}

export function loseOath(amount: number): void {
  const state = own<OathState>();
  state.oath = Math.max(0, state.oath - amount);
}

export function spendOath(amount: number): boolean {
  const state = own<OathState>();
  if (state.oath < amount) {
    return false;
  }
  state.oath -= amount;
  return true;
}

export function tickOath(dt: number): void {
  const state = own<OathState>();
  state.oathIdle += dt;
  if (state.oathIdle > OATH.fadeAfter) {
    state.oath = Math.max(0, state.oath - OATH.fade * dt);
  }
}

/** harder blows give more */
export const oathFor = (blow: FoeBlow): number =>
  clamp(OATH.least + (OATH.perHp * blow.damage) / progress.stats.hp, OATH.least, OATH.most);

export const oathGauge = (lit: boolean): GaugeView => ({
  kind: "bar",
  label: "OATH",
  value: oathHeld(),
  max: OATH.full,
  lit,
  marks: [OATH.mark],
});
