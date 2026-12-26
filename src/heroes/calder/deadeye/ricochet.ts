import { addObject, formRamp, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { markedFoes, markFoe, takeMarks } from "./marks";

type Spot = readonly [x: number, y: number];

export interface Bullet {
  power?: number;
  offCoin?: boolean;
  again?: boolean;
}

const SIGHT = 220;
const EVERY = 0.05;
const BOUNCE = { power: 1.4, perMark: 1.1, breaks: 0.8, least: 0.5 } as const;

const inSight =
  (x: number) =>
  (e: Enemy): boolean =>
    e.hp > 0 && Math.abs(e.x - x) < SIGHT;

const gap = (e: Enemy, [x, y]: Spot): number => {
  const [cx, cy] = enemyCenter(e);
  return Math.hypot(cx - x, cy - y);
};

function bounceOrder(x: number, y: number): Enemy[] {
  const left = markedFoes();
  const order: Enemy[] = [];
  let at: Spot = [x, y];
  while (left.length > 0) {
    left.sort((a, b) => gap(a, at) - gap(b, at));
    const next = left.shift();
    if (!next) {
      break;
    }
    order.push(next);
    at = enemyCenter(next);
  }
  if (order.length > 0) {
    return order;
  }
  const near = game.enemies.filter(inSight(x)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
  return near.slice(0, 1);
}

export function bounce(from: Spot, foe: Enemy, { power = 1, offCoin = false }: Bullet = {}): void {
  const [x, y] = enemyCenter(foe);
  const n = takeMarks(foe);
  vfx({ kind: "line", x: from[0], y: from[1], toX: x, toY: y, width: 3, ramp: formRamp(), life: 0.14 });
  vfx({ kind: "sparks", x, y, ramp: formRamp(), count: 6, angle: 90, spread: 180, speed: 130, life: 0.14, length: 3 });
  vfx({ kind: "book", book: "burst", x, y, ramp: formRamp(), size: 20 + n * 6, life: 0.12 });
  sfx.coin();
  strikeFoe(
    foe,
    { power: BOUNCE.power + BOUNCE.perMark * n, breaks: Math.max(BOUNCE.least, BOUNCE.breaks * n), push: 40 },
    { kind: "core", move: "ricochet", power, fromX: from[0] },
  );
  if (offCoin && tech("ca_de_double") > 0) {
    markFoe(foe);
  }
}

export function ricochet(x: number, y: number, bullet: Bullet = {}): void {
  const order = bounceOrder(x, y);
  const last = order.length - 1;
  let from: Spot = [x, y];
  order.forEach((foe, i) => {
    let left = EVERY * i;
    addObject({
      step(dt) {
        left -= dt;
        if (left > 0) {
          return true;
        }
        const start = from;
        from = enemyCenter(foe);
        bounce(start, foe, bullet);
        if (i === last && bullet.offCoin && !bullet.again && tech("ca_de_double") > 1) {
          ricochet(from[0], from[1], { ...bullet, again: true });
        }
        return false;
      },
    });
  });
}
