import type { BlowKind } from "../types/moves";

/** quick blows in a row a foe takes before it steels itself, by role, and how long without one clears the count */
export const PRESSURE = { fighter: 3, guard: 4, brute: 3, elite: 4, big: 6, calm: 1.5 } as const;

/** steeled: how long, the share quick blows deal, and the pause before it strikes back */
export const STEEL = { seconds: 2.4, quickTaken: 0.35, bigQuickTaken: 0.6, answerIn: 0.12 } as const;

/** break bars by role, and how they mend */
export const BREAK_BAR = {
  fighter: 3,
  guard: 4,
  brute: 5,
  flyer: 2,
  caster: 2,
  elite: 8,
  mini: 14,
  boss: 18,
  mendAfter: 5,
  mendPerSecond: 0.8,
  openShare: 2,
} as const;

/** what a blow takes from a break bar when it does not say, and what a crush adds */
export const BREAKS: Readonly<Record<BlowKind, number>> & { crush: number; counter: number } = {
  light: 0,
  heavy: 1,
  evade: 0,
  core: 1,
  skill: 1,
  burst: 3,
  execute: 0,
  crush: 2,
  counter: 3,
};

export const BROKEN = { seconds: 2.8, taken: 1.5, bigSeconds: 4 } as const;

export const EXECUTE = {
  ahead: 40,
  behind: 8,
  lift: 40,
  power: 9,
  bigPower: 16,
  shock: 60,
  shockPower: 1.4,
  heal: 0.07,
  burst: 14,
  slow: 0.25,
} as const;

export const RED_EVERY = { fighter: 5, guard: 4, brute: 3, flyer: 5, caster: 4, elite: 3, big: 2 } as const;

/** an evade that began this short before a blow is perfect */
export const PERFECT_EVADE = { window: 0.18, slow: 0.55, opening: 1.4, energy: 12, refund: 1 } as const;

/** the share of time that passes for the world while it is slowed; heroes keep their own */
export const WORLD_SLOW = 0.3;

export const COUNTER = { slow: 0.3, stagger: 1, energy: 14, safe: 0.45 } as const;

export const ARMOR_TAKEN = 0.5;

export const ENERGY = {
  start: 40,
  perHit: { light: 2.2, heavy: 4.5, evade: 2, core: 3, skill: 0, burst: 0, execute: 12 },
  crowdShare: 0.35,
  perSecond: 1.5,
  onBreak: 10,
} as const;

export const BURST = {
  full: 100,
  perHit: { light: 0.45, heavy: 1.1, evade: 0.3, core: 0.8, skill: 0.8, burst: 0, execute: 0 },
  perfect: 5,
  counter: 7,
  crush: 3,
  hurt: 4,
} as const;

export const RANKS = ["D", "C", "B", "A", "S"] as const;

export const RANK = {
  top: 4.99,
  damage: [1, 1.1, 1.22, 1.38, 1.6],
  xp: [1, 1.05, 1.12, 1.2, 1.3],
  gain: { light: 0.045, heavy: 0.13, evade: 0.05, core: 0.12, skill: 0.14, burst: 0.2, execute: 0.4 },
  crush: 0.3,
  counter: 0.45,
  perfect: 0.35,
  crowdShare: 0.25,
  lostOnHurt: 1.2,
  holdsFor: 2,
  drain: 0.22,
} as const;

/** a move seen this often in the last `memory` moves deals this share */
export const STALE = { memory: 6, shares: [1, 1, 0.78, 0.62, 0.5, 0.45, 0.45] } as const;

export const HERO_DAMAGE = { crit: 1.6, behind: 1.25, air: 1.2 } as const;
