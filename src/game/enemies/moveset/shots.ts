import { GROUND } from "../../../constants/stage";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import type { ShotSpec } from "../../../types/foeMoves";
import { PK } from "../../../types/particle";
import { stageLeft, stageRight } from "../../adventure";
import { eachStanding, heroSlot } from "../../coopHooks";
import { hurtHero } from "../../hurtHero";
import { shotWarded } from "../../shotWards";
import { fxRng, game, hero, particles } from "../../state";
import { boxHit, heroBox, surfaceBelow } from "../../world";
import { drawShot } from "./drawShot";

const HERO_CHEST = 18;
const USUAL_LIFE = 2.6;
const OUTSIDE = 14;
const SPLINTERS = 6;
const SKIP = 0.72;
const BEHIND = 0.05;

type Offset = readonly [ahead: number, up: number];

interface Launch {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

function splinter(x: number, y: number, spec: ShotSpec): void {
  const { ramp } = spec.look;
  for (let i = 0; i < SPLINTERS; i++) {
    particles.spawn(PK.MOTE, x, y, fxRng.range(-60, 60), -fxRng.range(10, 70), fxRng.range(0.2, 0.4), {
      col: ramp[ramp.length - 2],
      size: 0.7,
    });
  }
}

function turned(vx: number, vy: number, x: number, y: number, most: number): readonly [number, number] {
  const speed = Math.hypot(vx, vy);
  const now = Math.atan2(vy, vx);
  const want = Math.atan2(hero.y - HERO_CHEST - y, hero.x - x);
  const gap = Math.atan2(Math.sin(want - now), Math.cos(want - now));
  const next = now + Math.max(-most, Math.min(most, gap));
  return [Math.cos(next) * speed, Math.sin(next) * speed];
}

function createShot(from: Launch, damage: number, spec: ShotSpec): Effect {
  let { x, y, vx, vy } = from;
  let t = 0;
  let bounces = spec.bounces ?? 0;
  let done = false;
  const met = new Set<number>();
  const half = spec.look.size * 0.8;
  const end = (): void => {
    done = true;
    splinter(x, y, spec);
    spec.ends?.(x, y);
  };
  return {
    update(dt) {
      t += dt;
      vy += (spec.gravity ?? 0) * dt;
      if (spec.homing) {
        [vx, vy] = turned(vx, vy, x, y, spec.homing * dt);
      }
      x += vx * dt;
      y += vy * dt;
      if (shotWarded(x, y)) {
        return false;
      }
      eachStanding(() => {
        if (done || met.has(heroSlot()) || !boxHit([x - half, y - half, x + half, y + half], heroBox())) {
          return;
        }
        met.add(heroSlot());
        hurtHero(damage, x - vx * BEHIND);
        end();
      });
      const floor = spec.gravity ? surfaceBelow(x, y - half) : GROUND;
      if (!done && vy >= 0 && y + half >= floor) {
        if (bounces > 0) {
          bounces--;
          y = floor - half;
          vy *= -SKIP;
        } else {
          end();
        }
      }
      const outside = x < stageLeft() - OUTSIDE || x > stageRight() + OUTSIDE;
      return !done && !outside && t < (spec.life ?? USUAL_LIFE);
    },
    draw: () => drawShot(x, y, Math.atan2(vy, vx), t, spec.look),
  };
}

const muzzle = (e: Enemy, [ahead, up]: Offset): readonly [number, number] => [e.x + e.face * ahead, e.y - up];

const angleToHero = (x: number, y: number): number => Math.atan2(hero.y - HERO_CHEST - y, hero.x - x);

export function shoot(e: Enemy, spec: ShotSpec, from: Offset, up?: number): void {
  const [x, y] = muzzle(e, from);
  const angle = up === undefined ? angleToHero(x, y) : e.face > 0 ? -up : Math.PI + up;
  const launch = { x, y, vx: Math.cos(angle) * spec.speed, vy: Math.sin(angle) * spec.speed };
  game.fx.push(createShot(launch, spec.hit * e.power, spec));
}

export function shootFan(e: Enemy, spec: ShotSpec, from: Offset, count: number, spread: number): void {
  const [x, y] = muzzle(e, from);
  const middle = angleToHero(x, y);
  for (let i = 0; i < count; i++) {
    const angle = middle + (count > 1 ? i / (count - 1) - 0.5 : 0) * spread;
    const launch = { x, y, vx: Math.cos(angle) * spec.speed, vy: Math.sin(angle) * spec.speed };
    game.fx.push(createShot(launch, spec.hit * e.power, spec));
  }
}

export function lob(e: Enemy, spec: ShotSpec, from: Offset, toX: number, seconds: number): void {
  const [x, y] = muzzle(e, from);
  const pull = spec.gravity ?? 0;
  const vy = (GROUND - y - 0.5 * pull * seconds * seconds) / seconds;
  game.fx.push(createShot({ x, y, vx: (toX - x) / seconds, vy }, spec.hit * e.power, spec));
}

export function rainShot(e: Enemy, spec: ShotSpec, x: number, y = 0): void {
  game.fx.push(createShot({ x, y, vx: 0, vy: spec.speed }, spec.hit * e.power, spec));
}
