import { DEPTH, type Depth } from "../../../constants/depth";
import { GROUND, W } from "../../../constants/stage";
import { fleck, glow, glowLine, hairline, viewX } from "../../../engine/frame";
import { scrollOf } from "../../../scene/world";
import { hex } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { COMET, STAR } from "../colors";

const TEAR = hex("#d060ff");
const TEAR_LINE = [
  [354, 16],
  [412, 22],
  [470, 66],
  [546, 82],
  [592, 78],
  [638, 106],
] as const;
const DUST = [hex("#c8b0ff"), hex("#8ff0ff"), hex("#ffd890")] as const;
const SHOOTING = { count: 3, every: 6.5, life: 0.7, length: 34, fall: 0.42 } as const;
const TWINKLES = 20;
const MOTES = 30;
const RISE = 150;
const EDGE = 20;

function shootingStars(t: number): void {
  const left = scrollOf(DEPTH.sky);
  for (let i = 0; i < SHOOTING.count; i++) {
    const clock = t + i * 2.3;
    const turn = Math.floor(clock / SHOOTING.every);
    const u = (clock % SHOOTING.every) / SHOOTING.life;
    if (u > 1) {
      continue;
    }
    const x = left + 40 + grain(turn, i + 3) * W + u * 90;
    const y = 6 + grain(turn, i + 9) * 46 + u * 90 * SHOOTING.fall;
    const k = Math.sin(u * Math.PI);
    hairline(x - SHOOTING.length * k, y - SHOOTING.length * k * SHOOTING.fall, x, y, STAR[4], (v) => v * k);
    fleck(x, y, STAR[4], k);
    glow(x, y, 6, COMET[3], 0.5 * k);
  }
}

function twinkles(t: number): void {
  const left = scrollOf(DEPTH.sky);
  for (let i = 0; i < TWINKLES; i++) {
    const beat = Math.max(0, Math.sin(t * (0.7 + grain(i, 4) * 1.6) + i * 1.9));
    fleck(left + grain(i, 6) * W, grain(i, 8) * 80, DUST[i % 3], beat);
  }
  const pulse = 0.12 + 0.05 * Math.sin(t * 1.4) + 0.04 * Math.sin(t * 5.3);
  for (let i = 1; i < TEAR_LINE.length; i++) {
    const [x0, y0] = TEAR_LINE[i - 1];
    const [x1, y1] = TEAR_LINE[i];
    glowLine(x0, y0, x1, y1, 16, TEAR, pulse);
  }
}

export function drawCraterLife(depth: Depth, t: number): void {
  if (depth === DEPTH.sky) {
    twinkles(t);
    shootingStars(t);
  }
}

export function drawStarDust(t: number): void {
  const span = W + EDGE * 2;
  for (let i = 0; i < MOTES; i++) {
    const age = (t * (5 + grain(i, 2) * 9) + grain(i, 5) * RISE) % RISE;
    const sway = Math.sin(t * 0.7 + i * 1.3) * 6;
    const x = ((((grain(i, 7) * span + sway - viewX()) % span) + span) % span) - EDGE;
    const life = Math.sin((age / RISE) * Math.PI);
    fleck(x, GROUND - 2 - age, DUST[i % 3], life * 0.9);
    if (i % 5 === 0) {
      glow(x, GROUND - 2 - age, 5, DUST[i % 3], 0.4 * life);
    }
  }
}
