import { addObject, formRamp, strike } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { Box } from "../../../types/world";
import { vfx } from "../../../vfx";
import { settleSparks, swordView, trail } from "./swordDraw";
import { forgetSword, keepSword } from "./swords";
import { type FlyingSword, REST_SECONDS, type SwordCut } from "./swordTypes";

const SPEED = 900;
const RETURN_SPEED = 820;
const LEAP_SPEED = 620;
const REACH = 9;
const HAND = 18;
const FLOOR_SINK = 5;
const KEPT_SECONDS = 10;
const EDGE = 10;
const GROWS_BY = 12;

export const swordHand = (): [number, number] => [hero.x, hero.y - HAND];

const box = (x: number, y: number, half: number): Box => [x - half, y - half, x + half, y + half];

function foeAt(x: number, y: number): Enemy | null {
  return (
    game.enemies.find((e) => {
      const [left, top, right, bottom] = enemyBox(e);
      return e.hp > 0 && x >= left && x <= right && y >= top && y <= bottom;
    }) ?? null
  );
}

const floorRest = (sword: FlyingSword): number =>
  surfaceBelow(sword.x, sword.y) - FLOOR_SINK - (sword.size - 1) * GROWS_BY;

function chime(sword: FlyingSword): void {
  vfx({ kind: "ring", x: sword.x, y: sword.y, ramp: formRamp(), radius: 12, life: 0.22, bend: 0.2 });
  sfx.chime();
}

function settle(sword: FlyingSword, held: Enemy | null = null): void {
  sword.mode = "planted";
  sword.kept = sword.cut.rested ? REST_SECONDS : 0;
  sword.foe = held ?? foeAt(sword.x, sword.y);
  const floor = surfaceBelow(sword.x, sword.y);
  if (!sword.foe && floor - sword.y < HAND + FLOOR_SINK) {
    sword.y = floorRest(sword);
  }
  sword.high = floor - sword.y > HAND * 1.6;
  settleSparks(sword);
  sfx.block();
  if (sword.cut.rested) {
    chime(sword);
  }
  sword.cut.landed?.(sword);
}

function cutAlong(sword: FlyingSword, kind: "light" | "heavy" | "core", move: string): Enemy | null {
  const { power, breaks, half = REACH, push = 30, pin, launch, first } = sword.cut;
  const hits = strike(
    box(sword.x, sword.y, half),
    { power, breaks, push, launch, around: true, weight: kind === "light" ? "light" : "heavy", tag: move },
    { kind, move, but: sword.struck, fromX: sword.x - Math.sign(sword.dx || 1) * 20 },
  );
  if (sword.struck.size === 0 && hits.length > 0) {
    first?.(hits[0].foe);
  }
  for (const { foe } of hits) {
    sword.struck.add(foe);
    if (pin) {
      foe.pinned = Math.max(foe.pinned, pin);
    }
  }
  return hits.find(({ foe }) => foe.hp > 0 && (foe.elite || foe.rank !== "minion"))?.foe ?? null;
}

function travel(sword: FlyingSword, dt: number, speed: number): boolean {
  const step = Math.min(sword.left, speed * dt);
  const fromX = sword.x;
  const fromY = sword.y;
  sword.x += sword.dx * step;
  sword.y += sword.dy * step;
  sword.left -= step;
  trail(sword, fromX, fromY);
  const { left, right } = stageBounds();
  const walled = sword.x <= left + EDGE || sword.x >= right - EDGE;
  const floored = sword.dy > 0 && sword.y >= surfaceBelow(fromX, fromY) - FLOOR_SINK;
  return sword.left <= 0 || walled || floored;
}

function fly(sword: FlyingSword, dt: number): void {
  const done = travel(sword, dt, SPEED);
  const big = cutAlong(sword, "light", "send");
  const nailed = sword.cut.nails ? big : null;
  if (done || nailed) {
    settle(sword, nailed);
  }
}

function leap(sword: FlyingSword, dt: number): void {
  const done = travel(sword, dt, LEAP_SPEED);
  cutAlong(sword, "core", "leap");
  if (done) {
    settle(sword);
  }
}

function home(sword: FlyingSword, dt: number): boolean {
  if (sword.wait > 0) {
    sword.wait -= dt;
    return true;
  }
  const [hx, hy] = swordHand();
  const gx = hx - sword.x;
  const gy = hy - sword.y;
  const gap = Math.hypot(gx, gy);
  const step = RETURN_SPEED * dt;
  sword.dx = gx / (gap || 1);
  sword.dy = gy / (gap || 1);
  const fromX = sword.x;
  const fromY = sword.y;
  sword.x += sword.dx * Math.min(step, gap);
  sword.y += sword.dy * Math.min(step, gap);
  trail(sword, fromX, fromY);
  cutAlong(sword, "heavy", "recall");
  if (gap > step + REACH) {
    return true;
  }
  forgetSword(sword);
  sword.cut.home?.();
  return false;
}

function rest(sword: FlyingSword, dt: number): boolean {
  const before = sword.kept;
  sword.kept += dt;
  if (before < REST_SECONDS && sword.kept >= REST_SECONDS) {
    chime(sword);
  }
  if (sword.foe && sword.foe.hp > 0) {
    const [cx, cy] = enemyCenter(sword.foe);
    sword.x = cx;
    sword.y = cy;
  } else if (sword.foe) {
    sword.foe = null;
    sword.y = floorRest(sword);
  }
  if (sword.kept < KEPT_SECONDS) {
    return true;
  }
  vfx({ kind: "book", book: "smoke", x: sword.x, y: sword.y, ramp: formRamp(), size: 22, life: 0.3 });
  forgetSword(sword);
  return false;
}

function made(x: number, y: number, dx: number, dy: number, left: number, cut: SwordCut, size: number): FlyingSword {
  const sword: FlyingSword = {
    x,
    y,
    mode: left > 0 ? "flying" : "planted",
    foe: null,
    kept: 0,
    dx,
    dy,
    left,
    wait: 0,
    cut,
    struck: new Set(),
    high: false,
    size,
    tag: "yun-sword",
    step(dt) {
      if (sword.mode === "returning") {
        return home(sword, dt);
      }
      if (sword.mode === "flying") {
        fly(sword, dt);
        return true;
      }
      if (sword.mode === "leaping") {
        leap(sword, dt);
        return true;
      }
      return rest(sword, dt);
    },
    views: () => [swordView(sword)],
  };
  keepSword(sword);
  return addObject(sword);
}

export function sendSword(
  x: number,
  y: number,
  dx: number,
  dy: number,
  range: number,
  cut: SwordCut,
  size = 1,
): FlyingSword {
  const gap = Math.hypot(dx, dy) || 1;
  return made(x, y, dx / gap, dy / gap, range, cut, size);
}

export function plantSword(x: number, y: number, cut: SwordCut, size = 1): FlyingSword {
  const sword = made(x, y, hero.face, 0, 0, cut, size);
  settle(sword);
  return sword;
}

export function recallSword(sword: FlyingSword, cut: SwordCut, wait = 0): void {
  Object.assign(sword, { mode: "returning", foe: null, cut, wait, struck: new Set<Enemy>() });
}

export function leapSword(sword: FlyingSword, dx: number, dy: number, cut: SwordCut): void {
  const gap = Math.hypot(dx, dy) || 1;
  Object.assign(sword, {
    mode: "leaping",
    foe: null,
    dx: dx / gap,
    dy: dy / gap,
    left: gap,
    cut,
    struck: new Set<Enemy>(),
  });
}
