import type { DrillMotion } from "../../../../types/drill";

export const VESPER_MOTION: Partial<DrillMotion> = {
  run: 126,
  groundAccel: 3500,
  airAccel: 1800,
  airBrake: 900,
  riseGravity: 880,
  fallGravity: 1250,
  rise: 344,
  release: 136,
  fall: 400,
  dash: 292,
  dashBurst: 46,
  dashJump: 236,
  wallSlide: 54,
  wallKick: 186,
  jumpGrace: 0.085,
};
