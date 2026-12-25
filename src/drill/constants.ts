import { KEEN } from "../constants/combo";
import { frame } from "../constants/hero";
import type { DrillForce, DrillMotion, DrillProfile, DrillTier } from "../types/drill";

export const TARGET_RADIUS = 6;
export const SPELL_HEIGHT = 15;
export const DEFENSE = { parryWindow: 0.12, parryPoseTime: 0.19, cueLife: 0.31, stun: 0.22 };
export const PARRY_STRIKE_LOAD = frame(2);

export const MOTION: DrillMotion = {
  run: 118,
  groundAccel: 3200,
  groundBrake: 3800,
  airAccel: 1700,
  airBrake: 1200,
  riseGravity: 940,
  fallGravity: 1380,
  rise: 331,
  release: 122,
  fall: 430,
  dash: 278,
  dashBurst: 40,
  dashTime: 0.16,
  dashRecovery: 0.26,
  dashJump: 220,
  wallSlide: 62,
  wallKick: 176,
  wallLock: 0.11,
  jumpGrace: 0.09,
  buffer: 0.13,
  landing: 1,
};

export const drillMotion = (profile: DrillProfile): DrillMotion => ({ ...MOTION, ...profile.motion });

export const DASH_LOCKOUT = MOTION.dashTime + MOTION.dashRecovery;
export const WARP_TRACE_LIFE = 0.32;
export const INFUSION_HITS = 3;
export const SPELL_SELECTION_CUE = 0.9;
export const SPELL_RELEASE_RECOVERY = 0.19;
export const SPELL_RELEASE_CUT = 0.07;
export const SPELL_IMPACT_TIME = 0.38;
export const KEEN_WINDOW = KEEN.window;
export const CHARGE_START = 0.2;
export const TIER_FORCE = {
  1: { push: 70, stagger: 0.4, heavy: true },
  2: { push: 100, stagger: 0.5, heavy: true },
  3: { push: 120, stagger: 0.6, heavy: true, launch: -190 },
  4: { push: 150, stagger: 0.8, heavy: true, launch: -250 },
} as const satisfies Record<DrillTier["level"], DrillForce>;
export const TIER_IMPACT = {
  1: { stop: 0.05, shake: [0.16, 1.5] },
  2: { stop: 0.07, shake: [0.2, 2.5] },
  3: { stop: 0.09, shake: [0.26, 3.5] },
  4: { stop: 0.12, shake: [0.34, 5] },
} as const;
export const SKILL_CUT = 0.24;
export const SKILL_CUT_SHELTER = 0.25;
export const CHARGE_PRICE = {
  mp: [8, 16, 26, 38],
  cooldown: [1.6, 3, 4.6, 6.5],
} as const;
export const CHARGE_REFUSED_CUE_LIFT = 44;
export const AIR_SLASHES = 2;
export const AIR_HIT_LIFT = 40;
export const DASH_PATIENCE = 0.09;
export const STRIKE_RESTART = 0.8;
export const STRIKE_CHAIN = 0.71;
export const STRIKE_LEAN = { push: 9, clearance: 18 } as const;
export const DASH_CARRY = 22;
