import { formRamp, own, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import type { MoveRun } from "../../../../types/moves";
import { vfx } from "../../../../vfx";
import { PERFECT_DRAWS } from "../drawMoves";

const MISSED: ReadonlySet<string> = new Set(["hastyDraw", "airHasty", "tiredDraw", "airTired"]);
const PER_DRAW = 0.1;
const FULL = 5;
const CHEST = 18;

export interface MindState {
  row: number;
}

export const freshMind = (): MindState => ({ row: 0 });

const rowFull = (): boolean => own<MindState>().row >= FULL;

export const rowBreak = (): number => (tech("sa_row") > 1 && rowFull() ? 1 : 0);

export function countRow(run: MoveRun): void {
  const state = own<MindState>();
  if (MISSED.has(run.id)) {
    state.row = 0;
    return;
  }
  if (!PERFECT_DRAWS.has(run.id)) {
    return;
  }
  if (tech("sa_row") > 0) {
    run.power *= 1 + PER_DRAW * state.row;
  }
  if (tech("sa_row") > 0 && rowFull()) {
    vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), radius: 34, life: 0.2, bend: 0.4 });
  }
  state.row = Math.min(FULL, state.row + 1);
}
