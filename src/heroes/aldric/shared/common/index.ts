import type { HitSpec, Landed, MoveRun } from "../../../../types/moves";
import { type AnswerState, answerEnded, answerLanded, freshAnswer } from "./answer";
import { type FollowState, followBegan, followEnded, followShape, freshFollow, tickFollow } from "./followThrough";
import { freshWeight, type WeightState, weightBegan, weightLanded, weightShape } from "./fullWeight";
import { freshLanding, type LandingState, landingBegan } from "./landing";
import { freshVow, tickVow, type VowState, vowLanded } from "./vow";

export { answered } from "./answer";
export { landingBlow, landingReach } from "./landing";
export { standFast } from "./standFast";
export { vowShare } from "./vow";

export type CommonState = AnswerState & FollowState & WeightState & LandingState & VowState;

export const freshCommon = (): CommonState => ({
  ...freshAnswer(),
  ...freshFollow(),
  ...freshWeight(),
  ...freshLanding(),
  ...freshVow(),
});

export function commonBegan(run: MoveRun): void {
  landingBegan(run);
  weightBegan(run);
  followBegan(run);
}

export function commonEnded(run: MoveRun): void {
  followEnded(run);
  answerEnded(run);
}

export const commonShape = (spec: HitSpec, run: MoveRun | null): HitSpec =>
  run?.def.hits?.includes(spec) ? followShape(weightShape(spec, run), run) : spec;

export function commonLanded(hit: Landed): void {
  vowLanded(hit);
  weightLanded(hit);
  answerLanded(hit);
}

export function commonTick(dt: number): void {
  tickVow(dt);
  tickFollow(dt);
}
