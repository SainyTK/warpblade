import { formRamp, own, strike, tech } from "../../../combat";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { poolAt, WATER_RADIUS } from "./stillWater";

const EVERY = 0.2;
const TALL = 80;
const FLAT = 0.35;
const BLOW = { power: 0.8, breaks: 0.25, weight: "light" } as const;
const LONGER = 0.5;
const MOST_LONGER = 5;

export interface WhirlState {
  whirlIn: number;
}

export const freshWhirl = (): WhirlState => ({ whirlIn: 0 });

export function tickWhirl(dt: number): void {
  const state = own<WhirlState>();
  state.whirlIn = Math.max(0, state.whirlIn - dt);
}

export function whirl(crashed: readonly Enemy[]): void {
  const pool = poolAt(crashed[0].x);
  if (!pool || tech("yu_mi_drown") === 0) {
    return;
  }
  if (tech("yu_mi_drown") > 1 && pool.longer < MOST_LONGER) {
    pool.longer += LONGER;
    pool.left += LONGER;
  }
  const state = own<WhirlState>();
  if (state.whirlIn > 0) {
    return;
  }
  state.whirlIn = EVERY;
  const { x, y } = pool;
  vfx({
    kind: "book",
    book: "spin",
    x,
    y: y - 4,
    ramp: formRamp(),
    size: WATER_RADIUS * 2 * FLAT,
    stretch: 1 / FLAT,
    life: 0.24,
  });
  strike([x - WATER_RADIUS, y - TALL, x + WATER_RADIUS, y + 6], BLOW, {
    kind: "core",
    move: "whirlpool",
    fromX: x,
    but: new Set(crashed),
  });
}
