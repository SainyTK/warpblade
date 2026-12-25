import { formRamp, ghost, own, refuseCore, start } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { BlowAnswer } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { giveFocus, makeReady } from "./focus";

const EVERY = 0.8;
const OPEN_UNTIL = 0.26;
const SLOW = 0.22;
const CHEST = 17;

export interface FlowState {
  flowIn: number;
  /** a blow passed through this step already */
  passed: boolean;
}

export const freshFlow = (): FlowState => ({ flowIn: 0, passed: false });

const flowing = (): boolean => hero.run?.id === "flow" && hero.run.t <= OPEN_UNTIL;

export function pressFlow(every = EVERY): boolean {
  const state = own<FlowState>();
  if (state.flowIn > 0) {
    refuseCore();
    return true;
  }
  if (!start("flow")) {
    return false;
  }
  state.flowIn = every;
  state.passed = false;
  return true;
}

/** a blow that meets the step passes through her: the next draw is ready and she gains a petal */
export function flowMeets(onPass?: () => void): BlowAnswer {
  if (!flowing()) {
    return null;
  }
  const state = own<FlowState>();
  if (!state.passed) {
    state.passed = true;
    makeReady();
    giveFocus();
    game.slow = Math.max(game.slow, SLOW);
    ghost(0.35);
    vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), radius: 30, life: 0.3, bend: 0.4 });
    sfx.chime(3);
    sfx.dodge();
    onPass?.();
  }
  return { kind: "evade" };
}

export function tickFlow(dt: number): void {
  const state = own<FlowState>();
  state.flowIn = Math.max(0, state.flowIn - dt);
}

/** the step may be taken again at once */
export function readyStep(): void {
  own<FlowState>().flowIn = 0;
}
