import type { VfxCue } from "../types/stageView";

const MOST_WAITING = 256;
let waiting: VfxCue[] = [];

export function vfx(cue: VfxCue): void {
  if (waiting.length < MOST_WAITING) {
    waiting.push(cue);
  }
}

export function takeVfx(): readonly VfxCue[] {
  const cues = waiting;
  waiting = [];
  return cues;
}

export { RAMPS, ramp } from "./ramps";
