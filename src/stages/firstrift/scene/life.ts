import { DEPTH, type Depth, PLATE_W } from "../../../constants/depth";
import { GROUND, H, W } from "../../../constants/stage";
import { fleck, glow, glowLine, hairline, place, px } from "../../../engine/frame";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { RIFT } from "../colors";
import { fieldAwake } from "../knight";

const RIFT_X = 240;
const HEART = { y: 22, wide: 74, foot: 118 } as const;
const STREAKS = 16;
const FLOAT = 10;
const GLINTS = 16;
const SNOW = { calm: 34, awake: 64 } as const;
const GRASS_EVERY = 7;

function riftLight(t: number): void {
  const beat = 0.5 + 0.5 * Math.sin(t * 0.8);
  const more = fieldAwake() ? 1.7 : 1;
  glow(RIFT_X, HEART.y, HEART.wide, RIFT[3], (0.2 + 0.06 * beat) * more);
  glowLine(RIFT_X, 0, RIFT_X, HEART.foot, 12, RIFT[4], (0.22 + 0.08 * beat) * more);
  for (let i = 0; i < STREAKS; i++) {
    const u = (t * (0.12 + grain(i, 3) * 0.14) + grain(i, 4)) % 1;
    const y = HEART.foot * (1 - u);
    const half = 2 + 26 * (1 - y / HEART.foot) ** 1.6;
    const x = RIFT_X + (grain(i, 5) - 0.5) * 2 * half;
    hairline(x, y, x, y - 3 - 5 * u, i % 3 ? RIFT[4] : WHITE, Math.sin(u * Math.PI) * 0.9);
  }
}

function driftStones(t: number): void {
  for (let i = 0; i < FLOAT; i++) {
    const a = t * 0.05 + (i / FLOAT) * Math.PI * 2;
    const x = RIFT_X + Math.cos(a) * (70 + grain(i, 6) * 60);
    const y = 44 + Math.sin(a) * 16 + Math.sin(t * 0.7 + i) * 2;
    px(x, y, RIFT[1]);
    fleck(x, y, RIFT[3]);
    fleck(x + 0.5, y + 1, RIFT[0]);
  }
}

function glints(t: number): void {
  for (let i = 0; i < GLINTS; i++) {
    const k = Math.max(0, Math.sin(t * 0.9 + i * 2.4)) ** 14;
    if (k < 0.05) {
      continue;
    }
    const x = grain(i, 8) * PLATE_W;
    const y = 122 + grain(i, 9) * 26;
    hairline(x - 3 * k, y, x + 3 * k, y, RIFT[4], k);
    hairline(x, y - 4 * k, x, y + 4 * k, WHITE, k);
    glow(x, y, 8, RIFT[3], 0.3 * k);
  }
}

export function drawRiftDepth(depth: Depth, t: number): void {
  if (depth === DEPTH.sky) {
    riftLight(t);
    driftStones(t);
  }
  if (depth === DEPTH.mid) {
    glints(t);
  }
  if (depth === DEPTH.floor) {
    grass(t);
  }
}

function grass(t: number): void {
  for (let i = 0; i * GRASS_EVERY < PLATE_W; i++) {
    const x = i * GRASS_EVERY + grain(i, 12) * GRASS_EVERY;
    const tall = 2 + grain(i, 13) * 5;
    const wind = Math.sin(t * 1.3 - x * 0.03) * 1.4 + 1.2;
    const lit = grain(i, 14);
    hairline(
      x,
      GROUND + 1,
      x + wind * (tall / 7),
      GROUND - tall,
      lit > 0.7 ? RIFT[4] : lit > 0.35 ? RIFT[3] : RIFT[2],
      0.85,
    );
  }
}

export function drawFieldLight(t: number): void {
  if (!fieldAwake()) {
    return;
  }
  place();
  for (let i = 0; i < 5; i++) {
    const x = (i + 0.5) * (W / 5) + Math.sin(t * 0.4 + i) * 8;
    glowLine(x, GROUND - 90, x, GROUND, 18, RIFT[3], 0.09 + 0.04 * Math.sin(t * 1.6 + i * 1.9));
  }
}

export function drawAsh(t: number): void {
  place();
  const rises = fieldAwake();
  const count = rises ? SNOW.awake : SNOW.calm;
  for (let i = 0; i < count; i++) {
    const span = H + 16;
    const fallen = (t * (rises ? 16 + (i % 6) * 5 : 6 + (i % 5) * 3) + grain(i, 21) * span) % span;
    const y = rises ? H + 8 - fallen : fallen - 8;
    const x = (((grain(i, 22) * (W + 30) + Math.sin(t * 0.7 + i * 1.3) * 10 + t * 5) % (W + 30)) + W + 30) % (W + 30);
    const shine = 0.4 + 0.6 * grain(i, 23);
    if (i % 7 === 0) {
      px(x - 15, y, RIFT[4], shine);
    } else {
      fleck(x - 15, y, i % 2 ? RIFT[4] : RIFT[3], shine);
    }
  }
}
