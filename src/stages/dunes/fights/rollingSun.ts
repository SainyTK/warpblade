import { GROUND } from "../../../constants/stage";
import { circle, disc, glow, hairline, place } from "../../../engine/frame";
import { asFoe } from "../../../game/foeFx";
import { game } from "../../../game/state";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import { WHITE } from "../../../utils/color";
import { clamp, lerp, TAU } from "../../../utils/math";
import { NOON_RAMP } from "../colors";

const SIZE = { small: 5, big: 19 } as const;
const [SOOT, EMBER, FLAME, LIGHT] = NOON_RAMP;
const RAYS = 9;
const FADE = 0.18;

export interface SunPath {
  from: number;
  to: number;
  grows: boolean;
  wind: number;
  seconds: number;
}

const stopped = (e: Enemy): boolean => e.hp <= 0 || e.stun > 0 || e.duel.broken > 0;

function drawSun(x: number, radius: number, turn: number, t: number): void {
  const y = GROUND - radius;
  place();
  for (let i = 0; i < RAYS; i++) {
    const angle = turn + (i / RAYS) * TAU;
    const reach = radius * (1.28 + 0.14 * Math.sin(t * 19 + i * 2.3));
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    hairline(x + dx * radius, y + dy * radius, x + dx * reach, y + dy * reach, i % 2 ? FLAME : LIGHT);
  }
  circle(x, y, radius + 0.8, SOOT);
  circle(x, y, radius, EMBER);
  circle(x, y, radius * 0.88, FLAME);
  disc(x - radius * 0.18, y - radius * 0.22, radius * 0.66, LIGHT, 1);
  disc(x - radius * 0.26, y - radius * 0.32, radius * 0.34, WHITE, 0.9);
  for (let i = 0; i < 3; i++) {
    const angle = turn + (i / 3) * TAU;
    disc(x + Math.cos(angle) * radius * 0.6, y + Math.sin(angle) * radius * 0.6, radius * 0.14, EMBER, 0.8);
  }
  glow(x, y, radius * 2.6, FLAME, 0.5);
}

function createSun(e: Enemy, path: SunPath): Effect {
  let t = 0;
  return {
    update(dt) {
      t += dt;
      return !stopped(e) && t < path.wind + path.seconds + FADE;
    },
    draw() {
      const along = clamp((t - path.wind) / path.seconds);
      const grown = path.grows ? along : 1 - along;
      const held = path.grows ? clamp(t / path.wind) : 1;
      const out = clamp((path.wind + path.seconds + FADE - t) / FADE);
      const radius = lerp(SIZE.small, SIZE.big, grown) * (0.3 + 0.7 * held) * out;
      const x = lerp(path.from, path.to, along);
      if (radius > 1) {
        drawSun(x, radius, x / radius, t);
      }
    },
  };
}

export function releaseSun(e: Enemy, path: SunPath): void {
  asFoe(() => game.fx.push(createSun(e, path)), e, "red");
}
