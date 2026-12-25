import type { Pose } from "../types/pose";

/** poses are sampled at this rate, so limbs move in pixel-art beats; keyframe times are whole frames of it */
export const ANIM_FPS = 30;
/** the time of this animation frame, in seconds */
export const frame = (n: number): number => n / ANIM_FPS;

/** limb lengths in pixels */
export const BODY = { upperArm: 5.5, foreArm: 5.5, thigh: 7.5, shin: 7, bladeLength: 17 } as const;

/** where a hero stands when a run starts, in art pixels */
export const HERO_START_X = 70;

export const STAND: Pose = {
  hx: 0,
  hy: -14,
  cb: 0,
  nx: 1,
  ny: -24,
  fx: 6,
  fy: -15,
  fe: 0,
  bx: -3,
  by: -15,
  be: 0,
  ffx: 3,
  ffy: 0,
  fa: 0,
  bfx: -3,
  bfy: 0,
  ba: 0,
  sa: 1.15,
  tw: 0,
  mr: 0,
  oa: 1.15,
  bs: 0,
};
/** a pose that changes only some joints of the standing pose */
export const pose = (o: Partial<Pose>): Pose => ({ ...STAND, ...o });
