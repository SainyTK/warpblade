import { GROUND } from "../../../constants/stage";
import { disc, fleck, glow, place, polygon } from "../../../engine/frame";
import { fxRng, game, particles } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { hex, WHITE } from "../../../utils/color";
import { clamp } from "../../../utils/math";
import { FOX_FIRE } from "../colors";

interface Falling {
  x: number;
  delay: number;
}

const INK = hex("#140820");
const FIRE = { above: 74, size: 5, dim: 2, falls: 0.16, bob: 2, lightsBy: 0.62, waits: 0.5 } as const;

function flame(x: number, y: number, size: number, t: number): void {
  const lick = Math.sin(t * 22 + x) * size * 0.25;
  const shape = (s: number): readonly (readonly [number, number])[] => [
    [x - s * 0.8, y + s * 0.3],
    [x - s * 0.55, y - s * 0.7],
    [x + lick, y - s * 1.9],
    [x + s * 0.6, y - s * 0.6],
    [x + s * 0.8, y + s * 0.3],
    [x, y + s],
  ];
  polygon(shape(size + 1), INK);
  polygon(shape(size), FOX_FIRE[2]);
  polygon(shape(size * 0.62), FOX_FIRE[3]);
  disc(x, y + size * 0.2, size * 0.32, WHITE, 1);
}

function wick(x: number, y: number): void {
  disc(x, y, FIRE.dim, INK, 1);
  fleck(x, y, FOX_FIRE[2]);
}

function sparksAt(x: number): void {
  for (let i = 0; i < 4; i++) {
    particles.spawn(PK.SPARK, x, GROUND - 4, fxRng.range(-60, 60), -fxRng.range(60, 160), 0.35, {
      sparks: [WHITE, FOX_FIRE[3], FOX_FIRE[2]],
    });
  }
}

export function showFoxfires(matron: Enemy, falls: readonly Falling[], wind: number): void {
  const last = Math.max(...falls.map(({ delay }) => delay));
  const landed = new Set<number>();
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      falls.forEach(({ x, delay }, i) => {
        if (t >= wind + delay && !landed.has(i)) {
          landed.add(i);
          sparksAt(x);
        }
      });
      return matron.hp > 0 && matron.duel.broken <= 0 && t < wind + last;
    },
    draw() {
      place();
      for (const { x, delay } of falls) {
        const lands = wind + delay;
        const lights = (delay / (last || 1)) * wind * FIRE.lightsBy;
        const high = GROUND - FIRE.above + Math.sin(t * 3 + x * 0.1) * FIRE.bob;
        if (t >= lands) {
          continue;
        }
        if (t < lights) {
          wick(x, high);
          continue;
        }
        const drop = clamp((t - lands + FIRE.falls) / FIRE.falls);
        const near = clamp(1 - (lands - t) / FIRE.waits);
        const y = high + (GROUND - 6 - high) * drop * drop;
        flame(x, y, FIRE.size * clamp((t - lights) * 8, 0.2, 1) * (1 + near * 0.35), t);
        glow(x, y, 12 + 8 * near, FOX_FIRE[2], 0.35 + 0.35 * near);
      }
    },
  });
}
