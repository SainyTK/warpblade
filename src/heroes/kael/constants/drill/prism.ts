import { FLOOR_SWEEP } from "../../../../constants/drillArc";
import type { DrillMotion, DrillStrike, DrillStrikeId } from "../../../../types/drill";

export const PRISM_MOTION: Partial<DrillMotion> = {
  run: 101,
  groundAccel: 2700,
  groundBrake: 3000,
  airAccel: 1150,
  rise: 318,
  fallGravity: 1440,
  dash: 250,
  dashRecovery: 0.36,
  dashJump: 196,
  wallKick: 166,
  landing: 1.4,
};

export const PRISM_WARP = { damage: 1.5, cooldown: 1.5 } as const;

export const PRISM_DRILL_SHARDS = {
  lodgedBy: ["second", "warp"],
  shatteredBy: ["third"],
  tierShattersFrom: 3,
} as const satisfies Record<string, unknown>;

export const PRISM_STRIKES: Readonly<Record<DrillStrikeId, DrillStrike>> = {
  first: {
    hit: 0.131,
    duration: 0.42,
    reach: 34,
    height: 16,
    step: 5,
    next: "second",
    damage: 1.75,
    finisher: false,
    force: { push: 50, stagger: 0.42, heavy: false },
    arc: { cx: 5, cy: -20, sy: 0.85, rot: -0.15, a0: -1.75, a1: 1.2, W: 14, hold: 0.05 },
  },
  second: {
    hit: 0.162,
    duration: 0.42,
    reach: 44,
    height: 14,
    step: 9,
    next: "third",
    damage: 1.75,
    finisher: false,
    force: { push: 70, stagger: 0.45, heavy: true },
    arc: { cx: 8, cy: -17, sy: 0.16, rot: 0, a0: -2.6, a1: 0.25, W: 6, sweep: 0.03, hold: 0.06, trail: 0.12 },
  },
  third: {
    hit: 0.263,
    duration: 0.6,
    reach: 38,
    height: 20,
    step: 6,
    next: null,
    damage: 2.8,
    finisher: true,
    behind: {
      reach: 36,
      share: 0.7,
      arc: { ...FLOOR_SWEEP, W: 12 },
    },
    force: { push: 110, stagger: 0.6, heavy: true },
    arc: { cx: 8, cy: -19, sy: 0.95, rot: 0.05, a0: -2.05, a1: 1.3, W: 15, hold: 0.08, trail: 0.24 },
  },
  air: {
    hit: 0.079,
    duration: 0.34,
    reach: 33,
    height: 22,
    step: 0,
    next: null,
    damage: 1.6,
    finisher: false,
    force: { push: 40, stagger: 0.4, heavy: false },
    arc: { cx: 5, cy: -16, sy: 0.9, rot: -0.1, a0: -1.88, a1: 1.32, W: 13, sweep: 0.042, hold: 0.05, trail: 0.13 },
  },
};
