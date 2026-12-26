import type { DefenseSide } from "../types/defense";

/** anchors over the stage's progress, from 0 at the start to 1 when the clock runs out */
type Anchors = readonly (readonly [share: number, value: number])[];

export const DEFENSE_SECONDS = 300;

export const FIELD = { half: 440, edgeClear: 134, ledgeNudge: 60, crystalClear: 60, edgeInset: 24 } as const;

/** the level band: fast early, slower toward the top, since each level costs more experience */
export const LEVEL_BY_SHARE: Anchors = [
  [0, 1],
  [0.1, 7.2],
  [0.25, 13.1],
  [0.45, 18.5],
  [0.7, 23.8],
  [0.85, 27],
  [1, 30],
];

export const FOES_PER_HUNDREDTH: Anchors = [
  [0, 4],
  [0.07, 5],
  [0.2, 5],
  [0.45, 5.6],
  [0.8, 6.2],
  [1, 7],
];

export const ALIVE_CAP_BY_SHARE: Anchors = [
  [0, 14],
  [0.45, 23],
  [1, 30],
];

export const THIN_FIELD_BY_SHARE: Anchors = [
  [0, 12],
  [0.2, 16],
  [0.45, 20],
  [1, 26],
];

export const THIN_FIELD_HASTE = 5;

export const BREATHER_SECONDS = 3;

export const PACK_SIZE_BY_SHARE: Anchors = [
  [0, 3],
  [0.33, 3.5],
  [0.75, 4.5],
  [1, 5],
];

/** the rifts tear open at `at`: the two edges open, the alive cap jumps to `cap` and packs of the ladder's older,
 *  weaker foes (`rungsBack` steps back) pour in every `every` seconds until it is reached; the burst carries `xpShare` of
 *  the stage's experience on top. Every rift is at an edge, so the swarm has to cross the field to reach the crystal */
export const SWARM = {
  at: 0.7,
  cap: 34,
  every: 0.12,
  xpShare: 0.05,
  rungsBack: 2,
  sides: ["west", "east"],
  banner: "The rifts tear open",
} as const;

export interface Front {
  from: number;
  sides: readonly DefenseSide[];
  openAtOnce: number;
  /** shares of the stage between swaps and surges */
  turnEvery?: number;
  surgeEvery?: number;
}

export const FRONTS: readonly Front[] = [
  { from: 0, sides: ["west", "east"], openAtOnce: 1, turnEvery: 0.05 },
  { from: 0.35, sides: ["west", "east", "sky"], openAtOnce: 2, turnEvery: 0.042 },
  { from: 0.6, sides: ["west", "east", "sky", "below"], openAtOnce: 4, surgeEvery: 0.033 },
];

export const OPENING_WAVES: readonly (readonly DefenseSide[])[] = [["west"], ["east"]];

export const WAVE_JITTER = { least: 0.6, most: 1.4 } as const;

export const SURGING_SIDE_SHARE = 0.6;

/** while a mini boss or the boss stands, packs come at this share of the clock's rate */
export const BIG_FIGHT_PACE = 0.3;

export const BIG_FIGHT_ALIVE_CAP = 9;

export const SIDE_WARNING_SECONDS = 4;

export interface SideStyle {
  flies: boolean;
  packScale: number;
  eliteEvery: number;
  rungsBack: number;
  label: string;
}

export const SIDE_STYLE: Readonly<Record<DefenseSide, SideStyle>> = {
  west: { flies: false, packScale: 1.5, eliteEvery: 0, rungsBack: 1, label: "West" },
  east: { flies: false, packScale: 0.67, eliteEvery: 10, rungsBack: 0, label: "East" },
  sky: { flies: true, packScale: 1, eliteEvery: 0, rungsBack: 0, label: "Sky" },
  below: { flies: false, packScale: 0.75, eliteEvery: 0, rungsBack: 0, label: "Below" },
};

export const BELOW_RIFT_DISTANCE = { near: 70, far: 150 } as const;

export const SKY_RIFT_DISTANCE = { near: 110, far: 260 } as const;

export interface BigFoeCall {
  /** share of the stage */
  at: number;
  kind: "elite" | "mini" | "boss";
  distance: number;
}

export const BIG_FOE_CALLS: readonly BigFoeCall[] = [
  { at: 0.16, kind: "elite", distance: 240 },
  { at: 0.3, kind: "mini", distance: 260 },
  { at: 0.75, kind: "boss", distance: 280 },
];

/** a big foe carries the experience of this share of the stage's clock */
export const BIG_FOE_XP_SHARE = { elite: 0.02, mini: 0.042, boss: 0.067 } as const;

/** in a stage a called elite and the mini boss always leave a chest; any other elite only every `eliteEvery` elites */
export const STAGE_CHEST = { eliteEvery: 16 } as const;

export const COOP_ALIVE_CAP_SCALE = 1.5;

export const HERO_HUNT_RANGE = { minion: 185, mini: 190, boss: 240 } as const;

export const HUNT = { keep: 1.25, provokedRange: 340, provokedSeconds: 4, most: 5 } as const;

export const MARCH = { from: 34, ease: 20, closing: 110, speed: 230, fullAt: 180, slowest: 18, most: 8 } as const;

export const CRYSTAL = {
  hp: 370,
  secondsBetweenHitsByOneFoe: 1,
  guarded: { strikeShare: 0.05, strikeMost: 3, blowsPerSecond: 1.5 },
  heroAway: { farFrom: 380, strikeShare: 0.2, strikeMost: 6, blowsPerSecond: 3 },
  heroDown: { strikeShare: 0.4, strikeMost: 10, blowsPerSecond: 6 },
  siege: { calm: 2.5, freshSteps: 2, chime: 5 },
  siegeReach: 60,
  shotReach: 90,
  strikeSoundGap: 0.18,
  recoil: 2,
  strikeFlecks: 6,
  lowShare: 0.3,
  flashSeconds: 0.25,
  shatterSeconds: 2.2,
  height: 30,
  floatY: 14,
} as const;

export const CRYSTAL_WARD = { seconds: 0.25, gap: 2, alpha: 0.9, flecks: 3, drift: 4 } as const;

export const REVIVE = { firstSeconds: 6, growth: 1.35, mostSeconds: 16, guardSeconds: 2 } as const;

export const RISEN = { after: 1.3, toughness: 0.45 } as const;

export const PICK_DELAY_SECONDS = 0.35;
