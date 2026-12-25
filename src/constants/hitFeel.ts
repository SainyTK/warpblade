import type { HitWeight, HitWeightFeel } from "../types/hit";

export const HIT_WEIGHTS: Readonly<Record<HitWeight, HitWeightFeel>> = {
  crowd: { flash: 0.45, stop: 0.01, shake: null, spark: 0.7, impact: false, pulse: false, squash: 0.1, recoil: 0.8 },
  spell: { flash: 0.4, stop: 0.016, shake: null, spark: 0.8, impact: false, pulse: false, squash: 0.1, recoil: 0.8 },
  light: {
    flash: 0.72,
    stop: 0.042,
    shake: [0.08, 0.8],
    spark: 1,
    impact: true,
    pulse: false,
    squash: 0.16,
    recoil: 1,
  },
  heavy: {
    flash: 0.8,
    stop: 0.07,
    shake: [0.14, 1.6],
    spark: 1.35,
    impact: true,
    pulse: true,
    squash: 0.24,
    recoil: 1.5,
  },
  crit: {
    flash: 0.86,
    stop: 0.085,
    shake: [0.16, 2.2],
    spark: 1.55,
    impact: true,
    pulse: true,
    squash: 0.28,
    recoil: 1.7,
  },
};

export const HIT_CROWD = { halfLife: 0.12, from: 5, fullAtOnce: 3, sparksAtOnce: 4 } as const;

export const CONTACT_STOP = { lightest: 0.8, heaviest: 1.35 } as const;

/** every freeze but a big kill shares this budget of seconds, which refills with the half-life, so a crowd never drags */
export const HIT_STOP = { budget: 0.18, halfLife: 1.3, least: 0.006 } as const;

export const CONTACT_FLASH = {
  until: 0.7,
  seconds: 0.045,
  after: 0.15,
  repeatGap: 0.16,
  repeat: 0.06,
  rings: 3,
} as const;

export const GHOST = { alpha: 0.42, tint: 0.85 } as const;

export const HERO_STRUCK = { color: "#ff4058", amount: 0.36 } as const;

export const STAGE_PULSE = { radius: 40, strength: 0.14, life: 0.12 } as const;

export const HERO_RIM = { reach: 4, fadeIn: 0.08, fadeOut: 0.15 } as const;

export const DEFENCE_FLARE = { life: 0.34, bright: 0.14, width: 3 } as const;

export const BIG_FOE_HIT = { sparkScale: 0.7, sparkBand: 0.6, sparksPerFoe: 3, flash: 0.25, heavyFlash: 0.35 } as const;

export const HIT_SPARK = {
  life: 0.1,
  open: 0.02,
  length: 14,
  width: 1.5,
  back: 0.25,
  cross: 0.34,
  tilt: 0.35,
} as const;

export const REDUCED_SQUASH = 0.5;

export const SQUASH_BY_RANK = { minion: 1, mini: 0.65, boss: 0.4 } as const;

export const FROZEN_TINT_BY_RANK = {
  minion: { shade: 4, amount: 0.5 },
  mini: { shade: 3, amount: 0.25 },
  boss: { shade: 3, amount: 0.25 },
} as const;

export const BIG_KILL = {
  stop: 0.09,
  bossStop: 0.14,
  life: 0.32,
  core: 5,
  coreUntil: 0.25,
  ring: 30,
  bossRing: 46,
  rays: 10,
} as const;

export const HEAVY_SHAKE = { topSources: 5, share: 0.6, window: 0.15, hurtShare: 0.2 } as const;
