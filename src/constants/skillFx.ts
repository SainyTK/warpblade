import type { ElementId } from "../types/campaign";
import { PK } from "../types/particle";
import type { ElementLook, FxTier, TierFeel } from "../types/skillFx";
import { hex, ramp, WHITE } from "../utils/color";
import { SPARKS } from "./palette";

export const FX_TIER_ORDER: readonly FxTier[] = ["early", "mid", "late", "evolved"];

export const FX_TIERS: Readonly<Record<FxTier, TierFeel>> = {
  early: {
    rank: 0,
    size: 1,
    life: 0.24,
    particles: 4,
    light: 16,
    lightStrength: 0.16,
    bloom: 0,
    shake: null,
    stop: 0,
    afterimages: 0,
    debris: 0,
    cracks: 0,
    embers: 0,
    sounds: 1,
  },
  mid: {
    rank: 1,
    size: 1.25,
    life: 0.3,
    particles: 8,
    light: 22,
    lightStrength: 0.18,
    bloom: 0,
    shake: [0.08, 1],
    stop: 0.015,
    afterimages: 1,
    debris: 0,
    cracks: 0,
    embers: 2,
    sounds: 1,
  },
  late: {
    rank: 2,
    size: 1.55,
    life: 0.38,
    particles: 14,
    light: 30,
    lightStrength: 0.2,
    bloom: 0,
    shake: [0.16, 2.4],
    stop: 0.045,
    afterimages: 1,
    debris: 4,
    cracks: 3,
    embers: 5,
    sounds: 2,
  },
  evolved: {
    rank: 3,
    size: 2,
    life: 0.48,
    particles: 22,
    light: 40,
    lightStrength: 0.22,
    bloom: 0.08,
    shake: [0.3, 4],
    stop: 0.08,
    afterimages: 1,
    debris: 8,
    cracks: 4,
    embers: 8,
    sounds: 3,
  },
};

export const FX_TIER_COST: Readonly<Record<FxTier, number>> = { early: 1, mid: 2, late: 3, evolved: 5 };

export const FX_INTENSITY = {
  levelWeight: 1,
  masteryStep: 0.1,
  evolvedBonus: 1,
  punchPerDoubling: 1 / 3,
  punchLow: -0.3,
  punchHigh: 0.6,
  most: 3,
  midFrom: 0.35,
  lateFrom: 0.8,
  evolvedFrom: 1.8,
  minorDrop: 0.5,
  fillsScreenFrom: 2.4,
  gradeSpan: 0.3,
} as const;

export const FX_BUDGET = {
  costSoftCap: 9,
  costHardCap: 16,
  glowFrom: 0.5,
  particlesPerFrame: 90,
  lightsLive: 5,
  feelGap: 0.12,
  stopGap: 0.3,
  soundGap: 0.06,
  maxGlow: 56,
  maxShakeAmp: 5,
} as const;

export const FX_MASTERY = {
  radiusMin: 18,
  radiusMost: 40,
  radiusShare: 0.6,
  arcFrom: -Math.PI * 0.92,
  arcTo: -Math.PI * 0.08,
  turn: 0.9,
  showFrom: 0.04,
  showUntil: 0.9,
  arm: 2.5,
  armPerLevel: 0.5,
  glow: 0.22,
} as const;

export const FX_REDUCED_MOTION = { stopScale: 0.5, afterimages: 0 } as const;

const STORM_SPARKS = [hex("#fff6c0"), hex("#ffe066"), hex("#ffc21f"), hex("#e0901a")];
const VENOM_SPARKS = [WHITE, hex("#d4ff9a"), hex("#9fe05a"), hex("#5aa82a")];
const VOID_SPARKS = [hex("#efe0ff"), hex("#c79bff"), hex("#9a5cff"), hex("#6a35d0")];

export const ELEMENT_FX: Readonly<Record<ElementId, ElementLook>> = {
  blaze: {
    ramp: ramp(["#4a1712", "#c9281f", "#f2561d", "#ff8a2a", "#ffe26b", "#fff8d8"]),
    sparks: SPARKS.hot,
    dark: hex("#3a1a0c"),
    particle: PK.FIRE,
    linger: PK.EMBER,
    sound: "spellBlaze",
    rumble: "boom",
  },
  frost: {
    ramp: ramp(["#0e2a5c", "#1f5aa8", "#2f86d4", "#5ec0f2", "#a0e2ff", "#d4f4ff"]),
    sparks: SPARKS.ice,
    dark: hex("#102a48"),
    particle: PK.SHARD,
    linger: PK.FLAKE,
    sound: "spellFrost",
    rumble: "shatter",
  },
  storm: {
    ramp: ramp(["#3a2408", "#8a5410", "#e0901a", "#ffc21f", "#ffe066", "#fff6c0"]),
    sparks: STORM_SPARKS,
    dark: hex("#3a3010"),
    particle: PK.SPARK,
    linger: PK.STAR,
    sound: "spellStorm",
    rumble: "thunder",
  },
  venom: {
    ramp: ramp(["#1c3410", "#2f6a1a", "#5aa82a", "#9fe05a", "#d4ff9a", "#e4ffb8"]),
    sparks: VENOM_SPARKS,
    dark: hex("#1c3410"),
    particle: PK.MOTE,
    linger: PK.VAPOUR,
    sound: "spellVenom",
    rumble: "boom",
  },
  void: {
    ramp: ramp(["#1a0f3d", "#3d1f8a", "#6a35d0", "#9a5cff", "#b98cff", "#dcc4ff"]),
    sparks: VOID_SPARKS,
    dark: hex("#120a1e"),
    particle: PK.STAR,
    linger: PK.MOTE,
    sound: "spellVoid",
    rumble: "warp",
  },
};
