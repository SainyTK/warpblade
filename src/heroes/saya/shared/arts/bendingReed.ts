import { buttonHeld, own, tech } from "../../../../combat";
import { game, hero } from "../../../../game/state";
import type { MoveRun } from "../../../../types/moves";
import { makeReady } from "../focus";
import { beginStance, isStance } from "../stance";
import type { Glint } from "../timing";

const BEFORE_GLINT = 0.03;

export interface ReedState {
  leftStance: { at: number; charge: number } | null;
  keptCharge: number;
}

export const freshReed = (): ReedState => ({ leftStance: null, keptCharge: 0 });

export function leaveStance(run: MoveRun): void {
  if (isStance(run)) {
    own<ReedState>().leftStance = { at: game.t, charge: run.t };
  }
}

export function bendAway(run: MoveRun): void {
  const state = own<ReedState>();
  const { leftStance } = state;
  state.leftStance = null;
  if (run.def.button === "evade" && leftStance?.at === game.t && tech("sa_reed") > 0) {
    state.keptCharge = leftStance.charge;
  }
}

export function springBack(glint: Glint): void {
  const state = own<ReedState>();
  if (state.keptCharge <= 0) {
    return;
  }
  if (!buttonHeld("light")) {
    state.keptCharge = 0;
    return;
  }
  if (hero.run || !beginStance() || !hero.run) {
    return;
  }
  const back: MoveRun = hero.run;
  back.t = Math.min(state.keptCharge, glint.at - BEFORE_GLINT);
  state.keptCharge = 0;
}

export function readyAfterDodge(): void {
  if (tech("sa_reed") > 1) {
    makeReady();
  }
}
