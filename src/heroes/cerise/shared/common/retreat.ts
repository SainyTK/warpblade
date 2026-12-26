import { own, tech } from "../../../../combat";
import type { MoveRun } from "../../../../types/moves";

export interface RetreatState {
  retreatFor: number;
  retreatRun: MoveRun | null;
}

export const freshRetreat = (): RetreatState => ({ retreatFor: 0, retreatRun: null });

export const RETREAT_STABS = 2;
const READY = 0.7;
const MORE_BREAKS = 2;

const ready = (): boolean => own<RetreatState>().retreatFor > 0;

export const retreatStabs = (): number => (ready() ? RETREAT_STABS : 0);

export const lungeBreaks = (run: MoveRun): number =>
  tech("ce_retreat") > 1 && own<RetreatState>().retreatRun === run ? MORE_BREAKS : 0;

export function retreatBegan(run: MoveRun): void {
  const state = own<RetreatState>();
  if (run.id.startsWith("lunge") && ready()) {
    Object.assign(state, { retreatFor: 0, retreatRun: run });
  }
}

export function retreatEnded(run: MoveRun): void {
  if (run.id === "step" && tech("ce_retreat") > 0) {
    own<RetreatState>().retreatFor = READY;
  }
}

export function tickRetreat(dt: number): void {
  const state = own<RetreatState>();
  state.retreatFor = Math.max(0, state.retreatFor - dt);
}
