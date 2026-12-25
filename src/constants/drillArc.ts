import type { SlashShape } from "../types/effect";

export const FLOOR_SWEEP = {
  cx: 0,
  cy: -7,
  sy: 0.22,
  rot: 0,
  a0: -2.4,
  a1: 0.7,
  hold: 0.06,
  trail: 0.22,
} as const satisfies Omit<SlashShape, "R" | "W">;
