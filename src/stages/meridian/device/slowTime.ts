import { GROUND, W } from "../../../constants/stage";
import { disc, ellipseRing, glow, place } from "../../../engine/frame";
import { game } from "../../../game/state";
import { lowerField, raiseField, type TimeField } from "../../../game/timeFields";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Color } from "../../../types/color";
import { clamp, TAU } from "../../../utils/math";
import { DIAL } from "./clock";

const SLOW_SECONDS = 4;
const FADE = 0.4;
const WAVE = { seconds: 0.7, reach: 300 } as const;
const GHOST = { up: 74, radius: 46, hours: 12, dots: 300, strength: 0.6 } as const;
const STROKE = { half: 0.7, step: 0.6 } as const;
const PALE = 0xcff4f0;
const TEAL = 0x5fc8c0;

let slowLeft = 0;

const everywhere: TimeField = {
  at: () => ({ x: 0, y: 0 }),
  radius: () => Number.POSITIVE_INFINITY,
  pace: { minion: 0.35, mini: 0.55, boss: 0.65, shot: 0.5 },
};

function chimeWave(x: number): void {
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      return t < WAVE.seconds;
    },
    draw() {
      place();
      const u = t / WAVE.seconds;
      const y = GROUND - DIAL.up;
      for (const lag of [0, 0.08, 0.16]) {
        const r = WAVE.reach * clamp(u - lag);
        ellipseRing(x, y, r, r * 0.6, lag ? TEAL : PALE, 1 - u);
      }
      glow(x, y, 40 + 60 * u, PALE, 0.7 * (1 - u));
    },
  });
}

export function slowTime(x: number): void {
  slowLeft = SLOW_SECONDS;
  raiseField(everywhere);
  chimeWave(x);
  shake(0.2, 2);
  sfx.perfect();
  sfx.chime(0);
}

export function endSlow(): void {
  slowLeft = 0;
  lowerField(everywhere);
}

export function stepSlow(dt: number): void {
  if (slowLeft <= 0) {
    return;
  }
  slowLeft -= dt;
  if (slowLeft <= 0) {
    endSlow();
  }
}

function softLine(angle: number, from: number, to: number, c: Color, k: number): void {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  for (let far = from; far <= to; far += STROKE.step) {
    disc(cos * far, sin * far, STROKE.half, c, k);
  }
}

export function drawSlowDial(cameraX: number, t: number): void {
  if (slowLeft <= 0) {
    return;
  }
  place(cameraX + W / 2, GROUND - GHOST.up);
  const k = GHOST.strength * clamp(slowLeft / FADE) * clamp((SLOW_SECONDS - slowLeft) / FADE);
  disc(0, 0, GHOST.radius, TEAL, 0.2 * k);
  for (let i = 0; i < GHOST.dots; i++) {
    const a = (i / GHOST.dots) * TAU;
    disc(Math.cos(a) * GHOST.radius, Math.sin(a) * GHOST.radius, STROKE.half, PALE, k);
  }
  for (let hour = 0; hour < GHOST.hours; hour++) {
    softLine((hour / GHOST.hours) * TAU, GHOST.radius * (hour % 3 ? 0.88 : 0.78), GHOST.radius * 0.95, PALE, k);
  }
  const spent = 1 - slowLeft / SLOW_SECONDS;
  softLine(spent * TAU - TAU / 4, 0, GHOST.radius * 0.8, PALE, k);
  softLine(Math.sin(t * 30) * 0.03 - TAU / 4, 0, GHOST.radius * 0.5, TEAL, k);
  glow(0, 0, GHOST.radius * 1.3, TEAL, 0.25 * k);
  place();
}
