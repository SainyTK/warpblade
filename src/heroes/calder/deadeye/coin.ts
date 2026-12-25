import { addObject, formRamp, objectsTagged, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";
import { vfx } from "../../../vfx";
import { chestY } from "../shared/aim";
import { SHOOTABLE, type Shootable } from "../shared/shot";
import { markedFoes, takeMarks } from "./marks";

const TOSS = { ahead: 22, up: 24, vx: 30, vy: -150 } as const;
const GRAVITY = 380;
const FLOATY = 220;
const MOST_SECONDS = 2;
const SIGHT = 220;
const EVERY = 0.05;
const BOUNCE = { power: 1.4, perMark: 1.1, breaks: 0.8, least: 0.5 } as const;
const SPIN = 14;
const MOST_COINS = 3;
const GUN_LINE = 15;
const GLINT_EVERY = 0.06;

const inSight =
  (x: number) =>
  (e: Enemy): boolean =>
    e.hp > 0 && Math.abs(e.x - x) < SIGHT;

function bounceOrder(x: number, y: number): Enemy[] {
  const left = markedFoes();
  const order: Enemy[] = [];
  let at: readonly [number, number] = [x, y];
  while (left.length > 0) {
    left.sort(
      (a, b) =>
        Math.hypot(enemyCenter(a)[0] - at[0], enemyCenter(a)[1] - at[1]) -
        Math.hypot(enemyCenter(b)[0] - at[0], enemyCenter(b)[1] - at[1]),
    );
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

export function bounce(from: readonly [number, number], foe: Enemy, power: number): void {
  const [x, y] = enemyCenter(foe);
  const n = takeMarks(foe);
  vfx({ kind: "line", x: from[0], y: from[1], toX: x, toY: y, width: 3, ramp: formRamp(), life: 0.14 });
  vfx({ kind: "sparks", x, y, ramp: formRamp(), count: 6, angle: 90, spread: 180, speed: 130, life: 0.14, length: 3 });
  vfx({ kind: "book", book: "burst", x, y, ramp: formRamp(), size: 20 + n * 6, life: 0.12 });
  sfx.coin();
  const hit = strikeFoe(
    foe,
    { power: BOUNCE.power + BOUNCE.perMark * n, breaks: Math.max(BOUNCE.least, BOUNCE.breaks * n), push: 40 },
    { kind: "core", move: "ricochet", power, fromX: from[0] },
  );
  if (hit?.killed && tech("ca_de_coin") > 1) {
    tossCoin();
  }
}

export function ricochet(x: number, y: number, power = 1): void {
  const order = bounceOrder(x, y);
  let from: readonly [number, number] = [x, y];
  order.forEach((foe, i) => {
    const start = from;
    from = enemyCenter(foe);
    let left = EVERY * i;
    addObject({
      step(dt) {
        left -= dt;
        if (left > 0) {
          return true;
        }
        bounce(start, foe, power);
        return false;
      },
    });
  });
}

export const coinsUp = (): number => objectsTagged(SHOOTABLE).length;

export function tossCoin(): void {
  if (coinsUp() >= MOST_COINS) {
    return;
  }
  const face = hero.face;
  const gravity = tech("ca_de_coin") > 0 ? FLOATY : GRAVITY;
  let vy: number = TOSS.vy;
  let age = 0;
  let done = false;
  const floor = surfaceBelow(hero.x, hero.y - 2);
  let glint = 0;
  const coin: Shootable = {
    tag: SHOOTABLE,
    x: hero.x + face * TOSS.ahead,
    y: hero.y - TOSS.up,
    reach: 9,
    cuts: false,
    shot(x, y) {
      if (done) {
        return;
      }
      done = true;
      vfx({ kind: "ring", x, y, ramp: formRamp(), radius: 14, life: 0.16, bend: 0.3 });
      ricochet(x, y);
    },
    step(dt) {
      age += dt;
      vy += gravity * dt;
      coin.x += face * TOSS.vx * dt;
      coin.y += vy * dt;
      const landed = vy > 0 && coin.y >= floor;
      glint -= dt;
      if (vy > 0 && Math.abs(coin.y - chestY()) <= GUN_LINE && glint <= 0) {
        glint = GLINT_EVERY;
        vfx({
          kind: "sparks",
          x: coin.x,
          y: coin.y,
          ramp: formRamp(),
          count: 3,
          spread: 360,
          speed: 40,
          life: 0.1,
          length: 2,
        });
      }
      return !done && !landed && age < MOST_SECONDS;
    },
    views: (): SpriteView[] => [
      {
        sheet: "calder/deadeye",
        frame: "coin",
        x: coin.x,
        y: coin.y,
        face,
        scaleX: Math.abs(Math.cos(age * SPIN)) * 0.8 + 0.2,
        layer: "front",
        rim: formRamp()[1],
      },
    ],
  };
  sfx.coin();
  addObject(coin);
}
