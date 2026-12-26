import type { HitSpec, Landed, MoveRun } from "../../../../types/moves";
import { type CoupState, coupLanded, freshCoup, tickCoup } from "./coup";
import { freshWaltz, type WaltzState, waltzLanded, waltzShape } from "./highWaltz";
import { freshPhrase, type PhraseState } from "./phrase";
import { freshRetreat, type RetreatState, tickRetreat } from "./retreat";

export { coupHolds } from "./coup";
export { airStabs, airTempo } from "./highWaltz";
export { cutPassed } from "./passing";
export { breakPhrase, growPhrase, phraseOf } from "./phrase";
export {
  lungeBreaks,
  RETREAT_STABS,
  retreatBegan as commonBegan,
  retreatEnded as commonEnded,
  retreatStabs,
} from "./retreat";
export { runFarther } from "./through";

export type CommonState = CoupState & WaltzState & PhraseState & RetreatState;

export const freshCommon = (): CommonState => ({
  ...freshCoup(),
  ...freshWaltz(),
  ...freshPhrase(),
  ...freshRetreat(),
});

export const commonShape = (spec: HitSpec, run: MoveRun | null): HitSpec =>
  run?.def.hits?.includes(spec) ? waltzShape(spec, run) : spec;

export function commonLanded(hit: Landed): void {
  coupLanded(hit);
  waltzLanded(hit);
}

export function commonTick(dt: number): void {
  tickCoup(dt);
  tickRetreat(dt);
}
