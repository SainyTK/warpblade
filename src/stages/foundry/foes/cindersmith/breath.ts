import { evading } from "../../../../combat";
import { GROUND } from "../../../../constants/stage";
import { ellipseRing, fleck, glow, place, polygon, px } from "../../../../engine/frame";
import { eachStanding, heroSlot } from "../../../../game/coopHooks";
import { hurtHero } from "../../../../game/hurtHero";
import { fxRng, hero, particles } from "../../../../game/state";
import { boxHit, heroBox } from "../../../../game/world";
import type { Effect } from "../../../../types/effect";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import { clamp } from "../../../../utils/math";
import { FORGE, FORGE_SPARKS } from "../../colors";
import { SMITH_SPENT, SPENT_LOOK } from "./constants";
import { smithMemory } from "./memory";

export const BREATH = { length: 88, step: 4, slices: 16, drop: 0.3 } as const;

const POST = { height: 12, width: 2, rise: 0.4, pool: 9, embers: 4, pulse: [0.5, 0.5, 14] } as const;

export interface BreathSpec {
  x: number;
  y: number;
  dir: number;
  warm: number;
  burn: number;
  damage: number;
}

const centerAt = (b: BreathSpec, d: number): number => b.y + (GROUND - 7 - b.y) * (d / BREATH.length) ** BREATH.drop;
const halfAt = (d: number): number => 1.5 + d * 0.15;

function outline(b: BreathSpec, reach: number, widen: number): [number, number][] {
  const top: [number, number][] = [];
  const bottom: [number, number][] = [];
  for (let i = 0; i <= BREATH.slices; i++) {
    const d = (i / BREATH.slices) * reach;
    const cy = centerAt(b, d);
    const h = halfAt(d) * widen;
    top.push([b.x + b.dir * d, cy - h]);
    bottom.push([b.x + b.dir * d, Math.min(GROUND, cy + h)]);
  }
  return [...top, ...bottom.reverse()];
}

function warning(b: BreathSpec, k: number, t: number): void {
  for (let d = 6; d < BREATH.length; d += 5) {
    if (Math.sin(t * 24 - d * 0.4) < 0.2) continue;
    const cy = centerAt(b, d);
    const h = halfAt(d);
    px(b.x + b.dir * d, cy - h, FORGE.molten[3], k);
    px(b.x + b.dir * d, Math.min(GROUND - 1, cy + h), FORGE.molten[3], k);
  }
  for (let i = 0; i < 6; i++) {
    const u = (t * 2 + i / 6) % 1;
    const a = i * 1.1;
    fleck(b.x + Math.cos(a) * 10 * (1 - u), b.y + Math.sin(a) * 8 * (1 - u), FORGE.molten[4], k);
  }
  glow(b.x, b.y, 8 + k * 8, FORGE.molten[2], 0.2 + k * 0.4);
  reachPost(b, k, t);
}

function reachPost(b: BreathSpec, k: number, t: number): void {
  const x = Math.round(b.x + b.dir * BREATH.length);
  const tall = Math.max(1, Math.round(POST.height * clamp(k / POST.rise)));
  const pulse = POST.pulse[0] + POST.pulse[1] * Math.sin(t * POST.pulse[2]);
  glow(x, GROUND - 1, POST.pool * 1.6, FORGE.molten[3], (0.35 + 0.25 * pulse) * k);
  ellipseRing(x + 0.5, GROUND - 0.5, POST.pool, POST.pool * 0.25, FORGE.molten[3], 0.9 * k);
  ellipseRing(x + 0.5, GROUND - 0.5, POST.pool - 2, (POST.pool - 2) * 0.25, FORGE.molten[4], 0.7 * k, 1);
  for (let y = 0; y <= tall; y++) {
    px(x - 1, GROUND - 1 - y, FORGE.outline, k);
    px(x + POST.width, GROUND - 1 - y, FORGE.outline, k);
  }
  for (let i = -1; i <= POST.width; i++) px(x + i, GROUND - 2 - tall, FORGE.outline, k);
  for (let y = 0; y < tall; y++)
    for (let i = 0; i < POST.width; i++)
      px(x + i, GROUND - 1 - y, y < tall - 2 ? FORGE.molten[3 + i] : FORGE.molten[5], k);
  glow(x + 1, GROUND - 1 - tall, 10, FORGE.molten[4], (0.4 + 0.3 * pulse) * k);
  for (let i = 0; i < POST.embers; i++) {
    const u = (t * 1.5 + i / POST.embers) % 1;
    fleck(x + 0.5 + Math.sin(t * 6 + i * 2.3) * 1.5, GROUND - 2 - tall - u * 8, FORGE.molten[4 + (i % 2)], k * (1 - u));
  }
}

const sputters = (b: BreathSpec, age: number, quiet: boolean): boolean => quiet && age > b.burn - SMITH_SPENT.sputter;

function soot(b: BreathSpec): void {
  for (let i = 0; i < SPENT_LOOK.sputterPuffs; i++)
    particles.spawn(
      PK.SMOKE,
      b.x + b.dir * fxRng.range(0, 4),
      b.y + fxRng.range(-2, 2),
      b.dir * fxRng.range(4, 14),
      -fxRng.range(8, 20),
      fxRng.range(0.4, 0.7),
      {
        col: fxRng.pick(FORGE_SPARKS.soot),
        size: fxRng.range(1.5, 2.5),
      },
    );
}

function flame(b: BreathSpec, age: number, sputter: boolean): void {
  const grow = clamp(age / 0.12);
  const fade = clamp((b.burn - age) / 0.2);
  const reach = BREATH.length * grow;
  const flicker = 0.9 + Math.sin(age * 50) * 0.08;
  polygon(outline(b, reach, flicker), FORGE.molten[2], (sputter ? SPENT_LOOK.sputterAlpha : 0.85) * fade);
  polygon(outline(b, reach * 0.88, 0.62 * flicker), FORGE.molten[3], fade);
  polygon(outline(b, reach * 0.6, 0.32), FORGE.molten[4], fade);
  polygon(outline(b, reach * 0.3, 0.2), FORGE.molten[5], fade);
  for (let i = 0; i < 10; i++) {
    const d = (age * 160 + i * 23) % reach || 1;
    const cy = centerAt(b, d) + Math.sin(i * 3.1 + age * 20) * halfAt(d) * 0.7;
    px(b.x + b.dir * d, cy, i % 3 ? FORGE.molten[4] : FORGE.molten[5], fade);
  }
  for (let d = 10; d < reach; d += 22) glow(b.x + b.dir * d, centerAt(b, d), 14, FORGE.molten[2], 0.3 * fade);
}

export function createBreath(owner: Enemy, b: BreathSpec): Effect {
  let t = 0;
  let age = 0;
  const struck = new Set<number>();
  const memory = smithMemory(owner);
  const quiet = (): boolean => memory.answerable && !memory.caught;
  return {
    update(dt) {
      if (owner.hp <= 0) return false;
      if (owner.state === "wind" && age === 0) {
        t += dt;
        return true;
      }
      if (owner.state !== "beam") return false;
      age += dt;
      for (let d = 4; d < BREATH.length * clamp(age / 0.12); d += BREATH.step) {
        const x = b.x + b.dir * d;
        const cy = centerAt(b, d);
        const h = halfAt(d);
        eachStanding(() => {
          if (struck.has(heroSlot()) || !boxHit([x - 4, cy - h, x + 4, cy + h], heroBox())) return;
          if (hero.inv > 0 && !evading()) {
            memory.caught = true;
            return;
          }
          struck.add(heroSlot());
          const before = hero.hp;
          hurtHero(b.damage, b.x);
          if (hero.hp < before) memory.caught = true;
        });
      }
      if (!memory.sputtered && sputters(b, age, quiet())) {
        memory.sputtered = true;
        soot(b);
      }
      if (fxRng.chance(0.8)) {
        const d = fxRng.range(10, BREATH.length);
        particles.spawn(
          PK.FIRE,
          b.x + b.dir * d,
          centerAt(b, d),
          b.dir * fxRng.range(20, 60),
          -fxRng.range(10, 30),
          0.35,
          {
            size: fxRng.range(1.5, 3),
          },
        );
      }
      if (fxRng.chance(0.5))
        particles.spawn(PK.SPARK, b.x + b.dir * 10, b.y, b.dir * fxRng.range(80, 180), fxRng.range(-20, 60), 0.4, {
          sparks: FORGE_SPARKS.molten,
        });
      return age < b.burn;
    },
    draw() {
      place();
      if (age === 0) warning(b, clamp(t / b.warm), t);
      else flame(b, age, sputters(b, age, quiet()));
    },
  };
}
