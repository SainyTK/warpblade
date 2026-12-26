import { own, tech } from "../../../combat";
import { progress } from "../../../game/state";
import type { FoeBlow, GaugeView } from "../../../types/moves";

export const WRATH = {
  full: 100,
  mark: 50,
  drainAfter: 2,
  drain: 7,
  least: 10,
  perHp: 60,
  verdict: 8,
  boilsFor: 6,
} as const;

export interface WrathState {
  wrath: number;
  wrathIdle: number;
  verdict: number;
}

export const freshWrath = (): WrathState => ({ wrath: 0, wrathIdle: 0, verdict: 0 });

export const wrathHeld = (): number => own<WrathState>().wrath;

export const wrathShare = (): number => wrathHeld() / WRATH.full;

export function gainWrath(amount: number): void {
  const state = own<WrathState>();
  state.wrath = Math.min(WRATH.full, state.wrath + amount);
  state.wrathIdle = 0;
}

export function takeWrath(kept: number): number {
  const state = own<WrathState>();
  const all = state.wrath;
  if (state.verdict <= 0) {
    state.wrath = all * kept;
  }
  return all;
}

export function takeSomeWrath(amount: number): void {
  const state = own<WrathState>();
  if (state.verdict <= 0) {
    state.wrath = Math.max(0, state.wrath - amount);
  }
}

export function swearVerdict(): void {
  const state = own<WrathState>();
  state.verdict = WRATH.verdict;
  state.wrath = WRATH.full;
}

export function spendAllWrath(): void {
  own<WrathState>().wrath = 0;
}

const drainAfter = (wrath: number): number =>
  tech("al_ob_boil") > 1 && wrath >= WRATH.full ? WRATH.boilsFor : WRATH.drainAfter;

export function tickWrath(dt: number): void {
  const state = own<WrathState>();
  if (state.verdict > 0) {
    state.verdict -= dt;
    state.wrath = WRATH.full;
    return;
  }
  state.wrathIdle += dt;
  if (state.wrathIdle > drainAfter(state.wrath)) {
    const rate = WRATH.drain * (tech("al_ob_ember") > 0 ? 0.5 : 1);
    state.wrath = Math.max(0, state.wrath - rate * dt);
  }
}

export const wrathFor = (blow: FoeBlow): number => WRATH.least + (WRATH.perHp * blow.damage) / progress.stats.hp;

export const wrathGauge = (): GaugeView => {
  const state = own<WrathState>();
  return {
    kind: "bar",
    label: "WRATH",
    value: state.wrath,
    max: WRATH.full,
    lit: state.verdict > 0 || state.wrath >= WRATH.mark,
    marks: [WRATH.mark],
  };
};
