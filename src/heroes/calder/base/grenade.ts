import { addObject, formRamp, strikeAround, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { enemyBox } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit, shake, surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { SpriteView } from "../../../types/stageView";
import { RAMPS, vfx } from "../../../vfx";
import { CHEST, muzzleX } from "../shared/aim";
import { muzzleAt, SHOOTABLE, type Shootable } from "../shared/shot";

const LAUNCH = { vx: 190, vy: -170 } as const;
const GRAVITY = 900;
const BOUNCE = { keep: 0.5, slide: 0.72, rest: 50 } as const;
const SIZE = 5;
const FUSE = 2.6;
const BURST = { radius: 56, power: 3.6, breaks: 2, push: 170, launch: -170 } as const;
const WIDE = 1.5;
const FIZZLE = { power: 1.2, breaks: 0 } as const;
const CLUSTER = { count: 3, spread: 34, power: 1.6, radius: 32, delay: 0.12 } as const;
const EDGE = 8;
const SPIN = 900;

function blast(x: number, y: number, radius: number, power: number, breaks: number): void {
  const ramp = formRamp();
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: radius * 2.1, life: 0.26 });
  vfx({ kind: "ring", x, y, ramp, radius: radius * 1.1, life: 0.3, bend: 0.8 });
  vfx({ kind: "book", book: "smoke", x, y: y - 6, ramp: RAMPS.smoke, size: radius, life: 0.3, layer: "back" });
  strikeAround(
    x,
    y,
    radius,
    { power, breaks, push: BURST.push, launch: BURST.launch },
    { kind: "skill", move: "grenade" },
  );
  shake(0.16, 2.4);
  sfx.boom();
}

function cluster(x: number, y: number): void {
  for (let i = 0; i < CLUSTER.count; i++) {
    const at = x + (i - 1) * CLUSTER.spread;
    let left = CLUSTER.delay * (i + 1);
    addObject({
      step(dt) {
        left -= dt;
        if (left > 0) {
          return true;
        }
        blast(at, y, CLUSTER.radius, CLUSTER.power, 1);
        return false;
      },
    });
  }
}

export function launchGrenade(): void {
  const face = hero.face;
  let age = 0;
  let done = false;
  let vx: number = face * LAUNCH.vx;
  let vy: number = LAUNCH.vy;
  const grenade: Shootable = {
    tag: SHOOTABLE,
    x: muzzleX(12),
    y: hero.y - CHEST,
    reach: 10,
    cuts: true,
    shot(x, y) {
      if (done) {
        return;
      }
      done = true;
      const radius = BURST.radius * (tech("ca_grenade") > 0 ? WIDE : 1);
      blast(x, y, radius, BURST.power, BURST.breaks);
      if (tech("ca_grenade") > 1) {
        cluster(x, y);
      }
    },
    step(dt) {
      if (done) {
        return false;
      }
      age += dt;
      step(dt);
      if (age < FUSE) {
        return true;
      }
      done = true;
      blast(grenade.x, grenade.y, BURST.radius * 0.6, FIZZLE.power, FIZZLE.breaks);
      return false;
    },
    views: (): SpriteView[] => [
      {
        sheet: "calder/base",
        frame: "grenade",
        x: grenade.x,
        y: grenade.y,
        face,
        angle: -age * SPIN * Math.sign(vx),
        layer: "front",
        rim: formRamp()[1],
      },
    ],
  };
  const step = (dt: number): void => {
    vy += GRAVITY * dt;
    grenade.x += vx * dt;
    grenade.y += vy * dt;
    const { left, right } = stageBounds();
    if (grenade.x < left + EDGE || grenade.x > right - EDGE) {
      vx = -vx * BOUNCE.keep;
      grenade.x = Math.min(right - EDGE, Math.max(left + EDGE, grenade.x));
    }
    const box: [number, number, number, number] = [
      grenade.x - SIZE,
      grenade.y - SIZE,
      grenade.x + SIZE,
      grenade.y + SIZE,
    ];
    if (game.enemies.some((e) => e.hp > 0 && boxHit(box, enemyBox(e)))) {
      vx *= 0.2;
    }
    const floor = surfaceBelow(grenade.x, grenade.y - SIZE);
    if (vy > 0 && grenade.y + SIZE >= floor) {
      grenade.y = floor - SIZE;
      vy = Math.abs(vy) > BOUNCE.rest ? -vy * BOUNCE.keep : 0;
      vx *= BOUNCE.slide;
    }
  };
  muzzleAt(grenade.x, grenade.y, face, 0, 30);
  sfx.layer("boom", 1.9, 0.35);
  addObject(grenade);
}
