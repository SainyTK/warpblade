import { frontHand } from "../../../../constants/drillPose";
import { pose } from "../../../../constants/hero";
import type { DrillPoses } from "../../../../types/drill";

export const PRISM_STANCE = pose({
  hx: 0,
  hy: -11.5,
  nx: 1.5,
  ny: -21.5,
  cb: 0.4,
  fx: 7,
  fy: -15,
  ...frontHand(3.5, -17),
  ffx: 7,
  bfx: -7,
  sa: 0.5,
});
const BREATHE = { ...PRISM_STANCE, hy: -12.1, ny: -22.2, fy: -15.4, by: -17.4 };
const LOW = pose({
  hx: -2,
  hy: -7,
  nx: 5,
  ny: -16,
  cb: 0.5,
  fx: 10,
  fy: -9,
  ...frontHand(6, -11),
  ffx: 9,
  bfx: -9,
  sa: 0.9,
});
const TOUCHDOWN = { ...LOW, hx: -2, hy: -11, nx: 2, ny: -21, fx: 9, fy: -14, by: -16, fa: -0.2 };
const BRAKE = pose({
  hx: -4,
  hy: -9.5,
  nx: -0.5,
  ny: -19.5,
  fx: 9,
  fy: -14,
  ...frontHand(5, -16),
  ffx: 11,
  bfx: -9,
  sa: 0.6,
});

export const PRISM_POSES: Partial<DrillPoses> = {
  stance: PRISM_STANCE,
  breathe: BREATHE,
  low: LOW,
  touchdown: TOUCHDOWN,
  brake: BRAKE,
};

export const PRISM_PLANT = {
  stance: { drop: 1.5, widen: 1 },
  run: { drop: 1, widen: 0 },
} as const;
