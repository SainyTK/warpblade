import { disc, fleck, glow, glowLine, hairline, line, place } from "../../../engine/frame";
import { sfx } from "../../../services/audio";
import type { Ramp } from "../../../types/color";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import type { Beam } from "../../../types/foeMoves";
import { WHITE } from "../../../utils/color";
import { clamp, lerp } from "../../../utils/math";
import { eachStanding, heroSlot } from "../../coopHooks";
import { hurtHero } from "../../hurtHero";
import { game, hero } from "../../state";

const HERO_HALF = 5;
const HERO_TALL = 32;
const SAMPLES = 5;
const FADE = 0.16;

const bright = (ramp: Ramp, back: number): number => ramp[Math.max(0, ramp.length - 1 - back)];

interface Ray {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

function rayOf(e: Enemy, spec: Beam, u: number): Ray {
  const angle = lerp(spec.sweep[0], spec.sweep[1], u);
  return {
    x: e.x + e.face * spec.from[0],
    y: e.y - spec.from[1],
    dx: Math.cos(angle) * e.face,
    dy: -Math.sin(angle),
  };
}

function meetsHero(ray: Ray, spec: Beam): boolean {
  for (let i = 0; i <= SAMPLES; i++) {
    const px = hero.x - ray.x;
    const py = hero.y - (HERO_TALL * i) / SAMPLES - ray.y;
    const along = px * ray.dx + py * ray.dy;
    const off = Math.abs(px * ray.dy - py * ray.dx);
    if (along > 0 && along < spec.length && off < spec.half + HERO_HALF) {
      return true;
    }
  }
  return false;
}

function drawAim(ray: Ray, spec: Beam, k: number, t: number): void {
  const far: readonly [number, number] = [ray.x + ray.dx * spec.length, ray.y + ray.dy * spec.length];
  hairline(ray.x, ray.y, far[0], far[1], bright(spec.ramp, 1), (u) =>
    Math.sin(u * 90 - t * 30) > 0 ? 0.35 + 0.5 * k : 0.12,
  );
  disc(ray.x, ray.y, 1 + 3 * k, bright(spec.ramp, 1), 1);
  fleck(ray.x, ray.y, WHITE);
  glow(ray.x, ray.y, 6 + 10 * k, bright(spec.ramp, 2), 0.3 + 0.4 * k);
}

function drawRay(ray: Ray, spec: Beam, k: number, t: number): void {
  const farX = ray.x + ray.dx * spec.length;
  const farY = ray.y + ray.dy * spec.length;
  const wide = Math.max(1, spec.half * k);
  for (let o = -wide; o <= wide; o += 0.5) {
    const edge = Math.abs(o) / wide;
    const c = edge < 0.35 ? WHITE : edge < 0.7 ? bright(spec.ramp, 1) : bright(spec.ramp, 2);
    const wave = Math.sin(t * 50 + o) * 0.4;
    const ox = -ray.dy * (o + wave);
    const oy = ray.dx * (o + wave);
    line(ray.x + ox, ray.y + oy, farX + ox, farY + oy, c, k);
  }
  disc(ray.x, ray.y, wide * 1.3, WHITE, k);
  glowLine(ray.x, ray.y, farX, farY, spec.half * 3, bright(spec.ramp, 2), 0.5 * k);
}

export function fireBeam(e: Enemy, spec: Beam): void {
  let t = 0;
  const met = new Set<number>();
  const damage = spec.hit * e.power;
  const effect: Effect = {
    update(dt) {
      const before = t;
      t += dt;
      if (e.hp <= 0 || e.duel.broken > 0) {
        return false;
      }
      if (before < spec.warn && t >= spec.warn) {
        sfx.thunder();
      }
      if (t >= spec.warn && t < spec.warn + spec.live) {
        const ray = rayOf(e, spec, (t - spec.warn) / spec.live);
        eachStanding(() => {
          if (met.has(heroSlot()) || !meetsHero(ray, spec)) {
            return;
          }
          met.add(heroSlot());
          hurtHero(damage, ray.x);
        });
      }
      return t < spec.warn + spec.live + FADE;
    },
    draw() {
      place();
      if (t < spec.warn) {
        drawAim(rayOf(e, spec, 0), spec, t / spec.warn, t);
        return;
      }
      const out = t - spec.warn;
      const k = Math.min(1, out * 20) * clamp((spec.live + FADE - out) / FADE);
      drawRay(rayOf(e, spec, clamp(out / spec.live)), spec, k, t);
    },
  };
  game.fx.push(effect);
}
