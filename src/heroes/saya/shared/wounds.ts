import { own } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { fxRng, game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { VfxRamp } from "../../../types/stageView";
import { vfx } from "../../../vfx";

const LASTS = 9;
const EMBER_EVERY = 0.09;
const MARK = { half: 7, rise: 5, gap: 3, width: 2 } as const;

interface Wound {
  count: number;
  left: number;
}

export interface WoundState {
  wounds: Map<Enemy, Wound>;
  emberIn: number;
}

export const freshWounds = (): WoundState => ({ wounds: new Map(), emberIn: 0 });

const wounds = (): Map<Enemy, Wound> => own<WoundState>().wounds;

export const woundsOn = (e: Enemy): number => wounds().get(e)?.count ?? 0;

/** every foe with an open wound, the nearest to a point first */
export function wounded(x: number): Enemy[] {
  return [...wounds().keys()].filter((e) => e.hp > 0).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
}

export const anyWound = (): boolean => [...wounds().keys()].some((e) => e.hp > 0);

export function openWound(e: Enemy, count: number, cap: number, lasts = LASTS): void {
  if (e.hp <= 0 || count <= 0) {
    return;
  }
  wounds().set(e, { count: Math.min(cap, woundsOn(e) + count), left: lasts });
}

/** close every wound of a foe and say how many there were */
export function closeWounds(e: Enemy): number {
  const count = woundsOn(e);
  wounds().delete(e);
  return count;
}

function drawMarks(e: Enemy, count: number, ramp: VfxRamp): void {
  const [cx, cy] = enemyCenter(e);
  for (let i = 0; i < count; i++) {
    const x = cx + (i - (count - 1) / 2) * MARK.gap + fxRng.range(-0.5, 0.5);
    vfx({
      kind: "line",
      x: x - MARK.half,
      y: cy + MARK.rise - i,
      toX: x + MARK.half,
      toY: cy - MARK.rise - i,
      width: MARK.width,
      ramp,
      life: EMBER_EVERY * 1.6,
    });
  }
}

/** wounds fade with time and close on the fallen; open ones show as fresh cuts across the foe */
export function tickWounds(dt: number, ramp: VfxRamp, forever = false): void {
  const state = own<WoundState>();
  state.emberIn -= dt;
  const draw = state.emberIn <= 0;
  if (draw) {
    state.emberIn = EMBER_EVERY;
  }
  for (const [e, wound] of state.wounds) {
    wound.left -= forever ? 0 : dt;
    if (e.hp <= 0 || wound.left <= 0 || !game.enemies.includes(e)) {
      state.wounds.delete(e);
    } else if (draw) {
      drawMarks(e, wound.count, ramp);
    }
  }
}
