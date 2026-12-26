import { DEPTH, type Depth } from "../../../constants/depth";
import { GROUND, W } from "../../../constants/stage";
import { fleck, glow, hairline, polygon, viewX } from "../../../engine/frame";
import { scrollOf } from "../../../scene/world";
import { hex } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { SILVER } from "../colors";

const GLINT = hex("#ffd8e0");
const BIRD = hex("#0e1630");
const FIREFLY = hex("#ffe6a0");
const FLOCK = { birds: 5, every: 34, speed: 16, top: 34, gap: 11 } as const;
const GLINTS = 26;
const FLIES = 13;
const LEAVES = 7;
const EDGE = 20;

function glints(t: number): void {
  const left = scrollOf(DEPTH.far);
  for (let i = 0; i < GLINTS; i++) {
    const beat = Math.sin(t * (0.8 + grain(i, 3)) + i * 2.1);
    if (beat <= 0) {
      continue;
    }
    const x = left + grain(i, 5) * W;
    const y = GROUND - 3 - grain(i, 9) * 11;
    const half = 2 + grain(i, 11) * 5;
    hairline(x - half, y, x + half, y, i % 3 ? SILVER[3] : GLINT, 0.55 * beat);
  }
}

function birds(t: number): void {
  const left = scrollOf(DEPTH.far);
  const across = (t % FLOCK.every) * FLOCK.speed - EDGE;
  if (across > W + EDGE * 3) {
    return;
  }
  for (let i = 0; i < FLOCK.birds; i++) {
    const back = Math.ceil(i / 2) * FLOCK.gap;
    const side = i % 2 ? 1 : -1;
    const x = left + across - back;
    const y = FLOCK.top + side * back * 0.32 + Math.sin(t * 0.7) * 3;
    const flap = Math.sin(t * 7 + i) * 2.4;
    hairline(x - 4, y - flap, x, y, BIRD);
    hairline(x, y, x + 1.5, y - flap * 0.9, BIRD);
    hairline(x - 1.5, y, x + 4.5, y - 0.5, BIRD);
  }
}

export function drawFarLake(depth: Depth, t: number): void {
  if (depth === DEPTH.far) {
    glints(t);
    birds(t);
  }
}

const drift = (i: number, speed: number, t: number): number => {
  const span = W + EDGE * 2;
  return ((((grain(i, 21) * span + t * speed - viewX()) % span) + span) % span) - EDGE;
};

export function drawLakeAir(t: number): void {
  for (let i = 0; i < FLIES; i++) {
    const x = drift(i, 3 + (i % 3), t) + Math.sin(t * 0.8 + i * 1.7) * 9;
    const y = GROUND - 16 - grain(i, 23) * 62 + Math.sin(t * 1.1 + i) * 6;
    const beat = Math.max(0, Math.sin(t * 1.6 + i * 2.3));
    fleck(x, y, FIREFLY, beat);
    glow(x, y, 7, FIREFLY, 0.35 * beat);
  }
  for (let i = 0; i < LEAVES; i++) {
    const fall = (t * 7 + grain(i, 31) * 190) % 190;
    const x = drift(i + 40, -9, t) + Math.sin(t * 1.2 + i) * 10;
    const y = fall - 14;
    const flip = Math.sin(t * 3 + i * 2);
    if (y < GROUND) {
      polygon(
        [
          [x - 2, y],
          [x, y - 1.2 * flip],
          [x + 2, y + 0.4],
          [x, y + 1.2 * flip],
        ],
        i % 2 ? GLINT : SILVER[3],
      );
    }
  }
}
