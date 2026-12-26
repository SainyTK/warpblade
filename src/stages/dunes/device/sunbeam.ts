import { GROUND } from "../../../constants/stage";
import { disc, ellipseRing, glow, glowLine, hairline, line, place } from "../../../engine/frame";
import { stageStrike } from "../../../game/devices";
import { fxRng, particles } from "../../../game/state";
import type { Effect } from "../../../types/effect";
import { PK } from "../../../types/particle";
import { WHITE } from "../../../utils/color";
import { clamp, lerp } from "../../../utils/math";
import { NOON_RAMP } from "../colors";

const TURNS = 0.16;
const SWEEP = 0.8;
const FADE = 0.22;
const REACH = { near: 22, far: 222 } as const;
const STEPS = 5;
const TALL = 62;
const BLOW = { power: 2.1, breaks: 2, push: 70 } as const;
const SCORCH_COOLS = 1.4;
const HALF = 3;
const [, EMBER, FLAME, LIGHT] = NOON_RAMP;
const SPARKS = [WHITE, LIGHT, FLAME, EMBER];

export const SUNBEAM_SECONDS = TURNS + SWEEP + FADE;

function burn(x: number, face: number, step: number): void {
  const wide = (REACH.far - REACH.near) / STEPS;
  const from = x + face * (REACH.near + step * wide);
  const to = from + face * wide;
  stageStrike([Math.min(from, to), GROUND - TALL, Math.max(from, to), GROUND], BLOW, x);
}

function drawScorch(x: number, face: number, reached: number, age: number): void {
  const from = x + face * REACH.near;
  const to = from + face * (REACH.far - REACH.near) * reached;
  const heat = clamp(1 - (age - TURNS) / SCORCH_COOLS);
  hairline(from, GROUND, to, GROUND, LIGHT, (u) => heat * (0.35 + 0.65 * u));
  hairline(from, GROUND + 0.5, to, GROUND + 0.5, FLAME, (u) => heat * (0.3 + 0.7 * u));
  hairline(from, GROUND + 1, to, GROUND + 1, EMBER, (u) => heat * u);
  glowLine(from, GROUND, to, GROUND, 9, FLAME, 0.25 * heat);
}

function drawRay(x: number, y: number, at: number, k: number, t: number): void {
  for (let o = -HALF; o <= HALF; o += 0.5) {
    const edge = Math.abs(o) / HALF;
    const wave = Math.sin(t * 60 + o * 2) * 0.3;
    const c = edge < 0.4 ? WHITE : edge < 0.75 ? LIGHT : FLAME;
    line(x + o * 0.3, y + o * 0.8, at + o * 1.5 + wave, GROUND, c, k * (1 - edge * 0.45));
  }
  glowLine(x, y, at, GROUND, 13, FLAME, 0.6 * k);
  disc(x, y, 5, WHITE, k);
  disc(at, GROUND - 2, 6, LIGHT, 0.9 * k);
  ellipseRing(at, GROUND, 13, 2.5, WHITE, k);
  glow(at, GROUND - 6, 36, FLAME, 0.7 * k);
}

export function createSunbeam(x: number, y: number, face: number): Effect {
  let t = 0;
  let burned = 0;
  const reached = (): number => clamp((t - TURNS) / SWEEP);
  const spotAt = (u: number): number => x + face * lerp(REACH.near, REACH.far, u);
  return {
    update(dt) {
      t += dt;
      while (burned < STEPS && reached() > burned / STEPS) {
        burn(x, face, burned);
        burned++;
      }
      if (t > TURNS && reached() < 1 && fxRng.chance(dt * 90)) {
        particles.spawn(PK.SPARK, spotAt(reached()), GROUND - 2, fxRng.range(-80, 80), -fxRng.range(40, 170), 0.35, {
          sparks: SPARKS,
        });
      }
      return t < TURNS + SCORCH_COOLS;
    },
    drawBack() {
      place();
      if (t > TURNS) {
        drawScorch(x, face, reached(), t);
      }
    },
    draw() {
      const k = clamp((t - TURNS * 0.5) / (TURNS * 0.5)) * clamp((SUNBEAM_SECONDS - t) / FADE);
      if (k > 0) {
        place();
        drawRay(x, y, spotAt(reached()), k, t);
      }
    },
  };
}
