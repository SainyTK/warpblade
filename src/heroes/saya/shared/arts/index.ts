import type { MoveRun } from "../../../../types/moves";
import { bendAway, freshReed, leaveStance, type ReedState } from "./bendingReed";
import { countRow, freshMind, type MindState } from "./clearMind";
import { freshHighMoon, type HighMoonState, raiseMoon } from "./highMoon";

export { readyAfterDodge, springBack } from "./bendingReed";
export { breathMeets } from "./calmBreath";
export { rowBreak } from "./clearMind";
export { drawsAgain, lowerMoon } from "./highMoon";
export { endQuietly } from "./quietEnd";

export interface ArtsState extends HighMoonState, MindState, ReedState {}

export const freshArts = (): ArtsState => ({ ...freshHighMoon(), ...freshMind(), ...freshReed() });

export function artsBegan(run: MoveRun): void {
  raiseMoon(run);
  countRow(run);
  bendAway(run);
}

export const artsEnded = leaveStance;
