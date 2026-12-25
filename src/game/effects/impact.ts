import { circle, fleck, place } from "../../engine/frame";
import type { Ramp } from "../../types/color";
import type { Effect } from "../../types/effect";
import { PK } from "../../types/particle";
import { WHITE } from "../../utils/color";
import { ease } from "../../utils/math";
import { skin } from "../hero/skin";
import { fxRng, game, lights, particles } from "../state";
import { ray } from "./fine";

const OPEN = 0.02;
const LIFE = 0.11;
const BIG_LIFE = 0.15;
const FAN = { spread: 0.75, back: 0.45, backReach: 0.4 } as const;
const RAYS = { plain: { along: 4, back: 1, reach: 12 }, big: { along: 6, back: 2, reach: 19 } } as const;
const LIGHT = { radius: 14, bigRadius: 22, strength: 0.24, bigStrength: 0.34 } as const;
/** hits landing this close together while one's light still burns share that light, so a flurry on one foe never stacks it white */
const SHARED_LIGHT_REACH = 14;

const flares: { x: number; y: number; until: number }[] = [];

function lightFree(x: number, y: number, life: number): boolean {
  for (let i = flares.length - 1; i >= 0; i--)
    if (flares[i].until <= game.t || flares[i].until - game.t > 1) flares.splice(i, 1);
  if (flares.some((f) => Math.abs(f.x - x) < SHARED_LIGHT_REACH && Math.abs(f.y - y) < SHARED_LIGHT_REACH))
    return false;
  flares.push({ x, y, until: game.t + life });
  return true;
}

/**
 * a hit: a small white core, a fan of thin rays thrown along the blow that leave the core as they age, sparks thrown
 * forward and a small light that flares and dies; the hero's own sparks unless given
 */
export function createImpact(x: number, y: number, dir: number, big: boolean, sparks: Ramp = skin.sparks): Effect {
  const R = fxRng;
  const forward = dir < 0 ? Math.PI : 0;
  const { along, back, reach } = big ? RAYS.big : RAYS.plain;
  const spikes = Array.from({ length: along + back }, (_, i) =>
    i < along
      ? { a: forward + ((i + R.range(0.2, 0.8)) / along - 0.5) * 2 * FAN.spread, len: reach * R.range(0.6, 1.1) }
      : { a: forward + Math.PI + R.range(-FAN.back, FAN.back), len: reach * FAN.backReach },
  );
  const glowLife = big ? 0.26 : 0.16;
  if (lightFree(x, y, glowLife)) {
    lights.add(
      x,
      y,
      big ? LIGHT.bigRadius : LIGHT.radius,
      sparks[2],
      big ? LIGHT.bigStrength : LIGHT.strength,
      glowLife,
    );
  }
  for (let i = 0; i < (big ? 9 : 5); i++) {
    const a = (dir > 0 ? 0 : Math.PI) + R.range(-0.7, 0.7);
    const sp = R.range(120, big ? 380 : 280);
    particles.spawn(PK.SPARK, x, y, Math.cos(a) * sp, Math.sin(a) * sp - 40, R.range(0.12, 0.35), { sparks });
  }
  const life = big ? BIG_LIFE : LIFE;
  let t = 0;
  return {
    update(dt) {
      t += dt;
      return t < life;
    },
    draw() {
      place();
      const u = t / life;
      const f = 1 - u;
      const open = ease.outCubic(Math.min(1, t / OPEN));
      for (const s of spikes) {
        const tip = s.len * open;
        // the ray leaves the core and shortens toward its tip, so the star opens up as it dies
        ray(x, y, s.a, tip * u * 0.9, tip, WHITE, sparks[2], f * 1.8);
        fleck(x + Math.cos(s.a) * (tip + 1.5), y + Math.sin(s.a) * (tip + 1.5), sparks[2], f * 2);
      }
      if (u < 0.6) {
        const core = (big ? 2.4 : 1.8) * (1 - u / 0.6) + 0.5;
        circle(x, y, core + 0.5, sparks[1]);
        circle(x, y, core, WHITE);
      }
    },
  };
}
