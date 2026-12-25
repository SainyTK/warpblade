import { formRamp, own, tech } from "../../../combat";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";
import { vfx } from "../../../vfx";

export interface RoseState {
  roses: Map<Enemy, number>;
  planted: number;
}

export const freshRoses = (): RoseState => ({ roses: new Map(), planted: 0 });

const MOST_ON_ONE = 3;
const JUMP_EVERY = 3;
const QUICK_JUMP_EVERY = 2;
const JUMP_REACH = 110;
const THORN_CHILL = 0.3;
const ABOVE = 5;
const GAP = 7;
const SWAY = { speed: 3, angle: 8 } as const;

const roses = (): Map<Enemy, number> => own<RoseState>().roses;

export const rosesOn = (e: Enemy): number => roses().get(e) ?? 0;

const alive = (e: Enemy): boolean => e.hp > 0 && game.enemies.includes(e);

function neighbourOf(e: Enemy): Enemy | null {
  let best: Enemy | null = null;
  for (const other of game.enemies) {
    if (other === e || !alive(other) || Math.abs(other.x - e.x) > JUMP_REACH) {
      continue;
    }
    if (!best || Math.abs(other.x - e.x) < Math.abs(best.x - e.x)) {
      best = other;
    }
  }
  return best;
}

function leap(from: Enemy, to: Enemy): void {
  const [ax, ay] = enemyCenter(from);
  const [bx, by] = enemyCenter(to);
  const ramp = formRamp();
  vfx({ kind: "line", x: ax, y: ay - 10, toX: bx, toY: by - 10, width: 2, ramp, life: 0.2 });
  vfx({ kind: "book", book: "petals", x: bx, y: by - 10, ramp, size: 20, life: 0.24 });
}

function grow(e: Enemy, count: number): void {
  if (!alive(e)) {
    return;
  }
  roses().set(e, Math.min(MOST_ON_ONE, rosesOn(e) + count));
}

export function plant(e: Enemy, count = 1): void {
  if (!alive(e)) {
    return;
  }
  grow(e, count);
  const state = own<RoseState>();
  const every = tech("ce_m_thorn") > 1 ? QUICK_JUMP_EVERY : JUMP_EVERY;
  const before = state.planted;
  state.planted += count;
  if (Math.floor(state.planted / every) === Math.floor(before / every)) {
    return;
  }
  const next = neighbourOf(e);
  if (next) {
    grow(next, 1);
    leap(e, next);
  }
}

export function plantAround(x: number, reach: number, count = 1): void {
  for (const e of game.enemies) {
    if (alive(e) && Math.abs(e.x - x) <= reach) {
      plant(e, count);
    }
  }
}

export function takeRoses(): [Enemy, number][] {
  const all = [...roses()].filter(([e]) => alive(e));
  roses().clear();
  return all.sort(([a], [b]) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x));
}

export function takeOldest(): [Enemy, number] | null {
  const first = [...roses()].find(([e]) => alive(e));
  if (!first) {
    return null;
  }
  roses().delete(first[0]);
  return first;
}

export function tickRoses(): void {
  for (const e of roses().keys()) {
    if (!alive(e)) {
      roses().delete(e);
    } else if (tech("ce_m_thorn") > 0) {
      e.chill = Math.max(e.chill, THORN_CHILL);
    }
  }
}

export function roseViews(): SpriteView[] {
  return [...roses()].flatMap(([e, count]) => {
    const [, top] = enemyBox(e);
    return Array.from(
      { length: count },
      (_, i): SpriteView => ({
        sheet: "cerise/rosemaestra",
        frame: "rose",
        x: e.x + (i - (count - 1) / 2) * GAP,
        y: top - ABOVE,
        face: 1,
        angle: Math.sin(game.t * SWAY.speed + i) * SWAY.angle,
        layer: "front",
      }),
    );
  });
}
