import { own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { GaugeView } from "../../../types/moves";
import { clamp } from "../../../utils/math";

export const MOMENTUM = {
  most: 100,
  perPixel: 0.07,
  turn: 18,
  fullTurnAfter: 80,
  vault: 16,
  bounce: 10,
  stillAfter: 0.3,
  stillSpeed: 20,
  stillDrain: 75,
  repeatsAllowed: 2,
  repeatLoss: 20,
  dizzyAfter: 6,
  roadDizzyAfter: 9,
  dizzyLoss: 24,
  hurtLoss: 30,
  marks: [40, 75],
} as const;

const POWER = { least: 0.7, most: 1.5 } as const;
const HASTE = { least: 0.85, most: 1.25 } as const;
const PACE = { least: 0.85, most: 1.3 } as const;

export interface MomentumState {
  momentum: number;
  still: number;
  lastX: number;
  lastDir: number;
  sameDir: number;
  spins: number;
  turnX: number;
  spending: boolean;
}

export const freshMomentum = (): MomentumState => ({
  momentum: 0,
  still: 0,
  lastX: 0,
  lastDir: 0,
  sameDir: 0,
  spins: 0,
  turnX: 0,
  spending: false,
});

const state = (): MomentumState => own<MomentumState>();

export const momentum = (): number => state().momentum;

export const momentumShare = (): number => state().momentum / MOMENTUM.most;

const scale = ({ least, most }: { least: number; most: number }): number => least + (most - least) * momentumShare();

export const momentumPower = (): number => scale(POWER);

export const momentumHaste = (): number => scale(HASTE);

export const momentumPace = (): number => scale(PACE);

export const nextMark = (): number => MOMENTUM.marks.find((mark) => state().momentum < mark) ?? MOMENTUM.most;

export const momentumTier = (): number => MOMENTUM.marks.filter((mark) => state().momentum >= mark).length;

export function giveMomentum(amount: number): void {
  const s = state();
  s.momentum = clamp(s.momentum + amount, 0, MOMENTUM.most);
}

export function spendMomentum(amount: number): boolean {
  if (state().momentum < amount) {
    return false;
  }
  giveMomentum(-amount);
  return true;
}

export const fillToNextMark = (): void => giveMomentum(nextMark() - state().momentum);

export function setSpending(on: boolean): void {
  state().spending = on;
}

export const nextInRow = (dir: number): number => (dir === state().lastDir ? state().sameDir + 1 : 1);

export const dizzy = (): boolean =>
  state().spins > (tech("za_road") > 0 ? MOMENTUM.roadDizzyAfter : MOMENTUM.dizzyAfter);

export function noteSpin(dir: number): boolean {
  const s = state();
  const turned = s.lastDir !== 0 && dir !== s.lastDir;
  s.sameDir = nextInRow(dir);
  s.lastDir = dir;
  s.spins++;
  if (turned) {
    giveMomentum(MOMENTUM.turn * Math.min(1, Math.abs(hero.x - s.turnX) / MOMENTUM.fullTurnAfter));
    s.turnX = hero.x;
  }
  if (s.sameDir > MOMENTUM.repeatsAllowed && tech("za_road") === 0) {
    giveMomentum(-MOMENTUM.repeatLoss);
  }
  if (dizzy()) {
    giveMomentum(-MOMENTUM.dizzyLoss);
  }
  return turned && !dizzy();
}

export function restFromSpins(): void {
  state().spins = 0;
}

export const wouldTurn = (dir: number): boolean => state().lastDir !== 0 && dir !== state().lastDir;

export function tickMomentum(dt: number, steady: boolean): void {
  const s = state();
  const moved = Math.abs(hero.x - s.lastX);
  s.lastX = hero.x;
  if (!s.spending && moved < MOMENTUM.most) {
    giveMomentum(moved * MOMENTUM.perPixel);
  }
  const still = hero.ground && Math.abs(hero.vx) < MOMENTUM.stillSpeed;
  s.still = still ? s.still + dt : 0;
  if (s.still > MOMENTUM.stillAfter && !steady && !s.spending) {
    giveMomentum(-MOMENTUM.stillDrain * dt);
  }
}

export function loseMomentumOnHurt(): void {
  giveMomentum(-MOMENTUM.hurtLoss);
}

export const momentumGauge = (lit: boolean): GaugeView => ({
  kind: "bar",
  label: "MOMENTUM",
  value: state().momentum,
  max: MOMENTUM.most,
  lit,
  marks: MOMENTUM.marks,
});
