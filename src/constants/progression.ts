/**
 * experience orbs: about `share` experience each at wave 1, more each wave as foes give more, so a kill drops as many
 * orbs late as early, at most `most`; with `crowd` orbs lying about, kills drop fewer and past it they add to the nearest
 */
export const XP_ORB = { share: 6, most: 12, crowd: 60 } as const;
export const XP_ORB_MOTION = {
  gravity: 480,
  bounce: 0.4,
  near: 170,
  nearPull: 0.45,
  pull: 1.4,
  /** how close to Kael's chest an orb is picked up, in art pixels */
  reach: 14,
  pullStart: 60,
  pullAccel: 820,
  pullSpeed: 600,
  steer: 14,
} as const;
/** part of max HP and MP restored on a level up: a little, since a full run gains about 30 levels */
export const LEVEL_UP_RESTORE = 0.25;
