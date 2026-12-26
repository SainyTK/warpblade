import { GROUND } from "../../../constants/stage";
import { disc, ellipseRing, fleck, glow, hairline, place, polygon } from "../../../engine/frame";
import { sfx } from "../../../services/audio";
import type { Ramp } from "../../../types/color";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast, FloorPool, FloorWave } from "../../../types/foeMoves";
import { PK } from "../../../types/particle";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { clamp } from "../../../utils/math";
import { clampStageX } from "../../adventure";
import { eachStanding, heroSlot } from "../../coopHooks";
import { hurtHero } from "../../hurtHero";
import { fxRng, game, particles } from "../../state";
import { boxHit, heroBox } from "../../world";

const INK = 0x0c0814;
const WAVE_FADE = 0.12;
const BLAST_FADE = 0.24;
const POOL = { rise: 0.35, fade: 0.5, tall: 6 } as const;
const TOOTH = 7;

const bright = (ramp: Ramp, back: number): number => ramp[Math.max(0, ramp.length - 1 - back)];

function kick(x: number, ramp: Ramp, count: number): void {
  for (let i = 0; i < count; i++) {
    particles.spawn(PK.SPARK, x + fxRng.range(-5, 5), GROUND - 1, fxRng.range(-70, 70), -fxRng.range(50, 170), 0.32, {
      sparks: [WHITE, bright(ramp, 0), bright(ramp, 1), bright(ramp, 2)],
    });
  }
}

function tongue(x: number, half: number, tall: number, lean: number, ramp: Ramp): void {
  polygon(
    [
      [x - half - 0.8, GROUND],
      [x + lean * 0.4 - half * 0.3, GROUND - tall * 0.7],
      [x + lean, GROUND - tall - 1],
      [x + lean * 0.4 + half * 0.5, GROUND - tall * 0.6],
      [x + half + 0.8, GROUND],
    ],
    INK,
  );
  polygon(
    [
      [x - half, GROUND],
      [x + lean, GROUND - tall],
      [x + half, GROUND],
    ],
    bright(ramp, 2),
  );
  polygon(
    [
      [x - half * 0.45, GROUND],
      [x + lean * 0.8, GROUND - tall * 0.72],
      [x + half * 0.45, GROUND],
    ],
    bright(ramp, 1),
  );
  hairline(x, GROUND - 1, x + lean * 0.7, GROUND - tall * 0.55, WHITE);
}

export function floorWave(e: Enemy, spec: FloorWave, dir = e.face, ahead = 8): void {
  let x = e.x + dir * ahead;
  let gone = 0;
  let t = 0;
  const met = new Set<number>();
  const damage = spec.hit * e.power;
  const effect: Effect = {
    update(dt) {
      t += dt;
      const step = spec.speed * dt;
      gone += step;
      x += dir * step;
      eachStanding(() => {
        const box = [x - spec.half, GROUND - spec.tall, x + spec.half, GROUND] as const;
        if (met.has(heroSlot()) || !boxHit(box, heroBox())) {
          return;
        }
        met.add(heroSlot());
        hurtHero(damage, x - dir * spec.half);
      });
      if (fxRng.chance(dt * 40)) {
        kick(x, spec.ramp, 1);
      }
      return gone < spec.reach && clampStageX(x, 4) === x;
    },
    draw() {
      place();
      const size = Math.min(1, t * 12) * clamp((spec.reach - gone) / (spec.speed * WAVE_FADE));
      for (let i = 2; i >= 0; i--) {
        const flick = 0.85 + 0.15 * Math.sin(t * 40 + i * 2);
        tongue(
          x - dir * i * spec.half * 0.8,
          spec.half * 0.7,
          spec.tall * size * flick * (1 - i * 0.28),
          dir * 4,
          spec.ramp,
        );
      }
      glow(x, GROUND - spec.tall * 0.4, spec.tall * 1.4, bright(spec.ramp, 2), 0.4);
    },
  };
  game.fx.push(effect);
}

function drawMark(x: number, spec: FloorBlast, k: number, t: number): void {
  const blink = k > 0.72 && Math.floor(t * 20) % 2 === 0;
  const c = blink ? WHITE : bright(spec.ramp, k > 0.5 ? 1 : 2);
  hairline(x - spec.half, GROUND, x + spec.half, GROUND, c);
  hairline(x - spec.half, GROUND + 1, x - spec.half + spec.half * 2 * k, GROUND + 1, bright(spec.ramp, 1));
  for (const side of [-1, 1]) {
    hairline(x + side * spec.half, GROUND - 4 - 4 * k, x + side * spec.half, GROUND, c);
  }
  ellipseRing(x, GROUND, spec.half, spec.half * 0.16, bright(spec.ramp, 2), 0.4 + 0.5 * k);
  for (let m = 0; m < 4; m++) {
    const lift = (t * 1.6 + grain(m, 7)) % 1;
    fleck(x + (grain(m, 3) - 0.5) * spec.half * 1.7, GROUND - lift * 12, bright(spec.ramp, 1), (1 - lift) * k);
  }
  glow(x, GROUND, spec.half * 1.2, bright(spec.ramp, 2), 0.15 + 0.25 * k);
}

export function floorBlast(e: Enemy, at: number, spec: FloorBlast): void {
  const x = clampStageX(at, 6);
  let t = -(spec.delay ?? 0);
  const met = new Set<number>();
  const damage = spec.hit * e.power;
  const effect: Effect = {
    update(dt) {
      const before = t;
      t += dt;
      if (t < spec.warn) {
        return true;
      }
      if (before < spec.warn) {
        kick(x, spec.ramp, 8);
        sfx.boom();
      }
      if (t < spec.warn + spec.live) {
        eachStanding(() => {
          const box = [x - spec.half, GROUND - spec.tall, x + spec.half, GROUND] as const;
          if (met.has(heroSlot()) || !boxHit(box, heroBox())) {
            return;
          }
          met.add(heroSlot());
          hurtHero(damage, x);
        });
      }
      return t < spec.warn + spec.live + BLAST_FADE;
    },
    draw() {
      if (t < 0) {
        return;
      }
      place();
      if (t < spec.warn) {
        drawMark(x, spec, t / spec.warn, t);
        return;
      }
      const out = t - spec.warn;
      const k = Math.min(1, out * 18) * clamp((spec.live + BLAST_FADE - out) / BLAST_FADE);
      const teeth = Math.max(1, Math.round((spec.half * 2) / TOOTH));
      for (let i = 0; i < teeth; i++) {
        const u = (i + 0.5) / teeth;
        const tall = spec.tall * k * (0.7 + 0.3 * grain(i, 11));
        tongue(x - spec.half + u * spec.half * 2, TOOTH * 0.62, tall, (grain(i, 5) - 0.5) * 6, spec.ramp);
      }
      glow(x, GROUND - spec.tall * 0.3, spec.half * 1.8, bright(spec.ramp, 1), 0.5 * k);
    },
  };
  game.fx.push(effect);
}

export function floorPool(e: Enemy, at: number, spec: FloorPool): void {
  const x = clampStageX(at, 6);
  let t = 0;
  const next = new Map<number, number>();
  const damage = spec.hit * e.power;
  const effect: Effect = {
    update(dt) {
      t += dt;
      if (t >= POOL.rise && t < spec.seconds - POOL.fade) {
        eachStanding(() => {
          const box = [x - spec.half, GROUND - POOL.tall, x + spec.half, GROUND] as const;
          if ((next.get(heroSlot()) ?? 0) > t || !boxHit(box, heroBox())) {
            return;
          }
          next.set(heroSlot(), t + spec.every);
          hurtHero(damage, x);
        });
      }
      return t < spec.seconds;
    },
    draw() {},
    drawBack() {
      place();
      const k = Math.min(1, t / POOL.rise) * clamp((spec.seconds - t) / POOL.fade);
      const half = spec.half * k;
      for (let row = 0; row < 3; row++) {
        const wide = half * (1 - row * 0.12);
        hairline(x - wide, GROUND + row * 0.5, x + wide, GROUND + row * 0.5, bright(spec.ramp, 3 - row));
      }
      ellipseRing(x, GROUND, half, half * 0.12, bright(spec.ramp, 1), k);
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.8 + grain(i, 9)) % 1;
        disc(x + (grain(i, 2) - 0.5) * half * 1.6, GROUND - u * 5, 1.4 * (1 - u), bright(spec.ramp, 1), 0.8);
      }
      glow(x, GROUND, half, bright(spec.ramp, 2), 0.25 * k);
    },
  };
  game.fx.push(effect);
}
