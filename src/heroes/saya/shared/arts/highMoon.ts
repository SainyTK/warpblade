import { own, tech } from "../../../../combat";
import type { MoveRun } from "../../../../types/moves";

const AIR_DRAW = "airDraw";
const PER_DRAW = 0.2;
const MOST = 5;

export interface HighMoonState {
  airPerfects: number;
}

export const freshHighMoon = (): HighMoonState => ({ airPerfects: 0 });

export const drawsAgain = (run: MoveRun): boolean => run.id === AIR_DRAW && tech("sa_high") > 0;

export function raiseMoon(run: MoveRun): void {
  if (run.id !== AIR_DRAW) {
    return;
  }
  const state = own<HighMoonState>();
  run.power *= tech("sa_high") > 1 ? 1 + PER_DRAW * Math.min(MOST, state.airPerfects) : 1;
  state.airPerfects++;
}

export function lowerMoon(): void {
  own<HighMoonState>().airPerfects = 0;
}
