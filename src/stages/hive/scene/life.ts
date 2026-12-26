import { DEPTH, type Depth } from "../../../constants/depth";
import { GROUND, H, W } from "../../../constants/stage";
import { disc, fleck, glow, glowLine, hairline, line, place } from "../../../engine/frame";
import { grain } from "../../../utils/grain";
import { GOLDEN, HUSK, POLLEN } from "../colors";

const SHAFTS = [
  { x: 60, lean: 46, wide: 13 },
  { x: 150, lean: 40, wide: 20 },
  { x: 236, lean: 34, wide: 11 },
] as const;
const THREADS = [38, 96, 171, 243, 309, 402, 466, 540, 598] as const;
const THREAD = { shortest: 14, spread: 58, stretch: 7, speed: 9 } as const;
const STRANDS = [
  [0, 1],
  [0.5, 2],
] as const;
const FAR_BEES = 14;
const DUST = 26;
const FLOOR_GLOWS = 6;

function honeyThreads(t: number): void {
  for (const [i, x] of THREADS.entries()) {
    const swell = 0.5 + 0.5 * Math.sin(t * 0.5 + i * 1.9);
    const bottom = THREAD.shortest + grain(i, 5) * THREAD.spread + swell * THREAD.stretch;
    const sway = Math.sin(t * 0.6 + i) * 0.7;
    for (const [o, tone] of STRANDS) {
      hairline(x + o, 0, x + o + sway, bottom, GOLDEN[tone]);
    }
    disc(x + sway + 0.25, bottom + 0.5, 1 + swell * 0.9, GOLDEN[2], 1);
    fleck(x + sway, bottom, GOLDEN[4]);
    const u = (t * (THREAD.speed / bottom) + grain(i, 9)) % 1;
    disc(x + 0.25 + sway * u, bottom * u, 0.9, GOLDEN[2], 1);
    fleck(x + sway * u, bottom * u - 0.5, GOLDEN[4]);
    glow(x, bottom, 7, GOLDEN[3], 0.14);
  }
}

function farBees(t: number): void {
  for (let i = 0; i < FAR_BEES; i++) {
    const dir = i % 2 ? 1 : -1;
    const span = W * 2 + 40;
    const x = ((((grain(i, 1) * span + dir * t * (9 + grain(i, 4) * 12)) % span) + span) % span) - 20;
    const y = 30 + grain(i, 2) * 70 + Math.sin(t * 1.4 + i * 2) * 6;
    hairline(x - 1, y, x + 1, y, HUSK[0]);
    fleck(x, y - 0.5 - (Math.floor(t * 24 + i) % 2) * 0.5, GOLDEN[4], 0.8);
  }
}

export function drawHiveDepth(depth: Depth, t: number): void {
  if (depth === DEPTH.far) {
    farBees(t);
  }
  if (depth === DEPTH.mid) {
    honeyThreads(t);
  }
}

export function drawHiveLight(t: number): void {
  place();
  for (const [i, s] of SHAFTS.entries()) {
    const k = 0.1 + 0.035 * Math.sin(t * 0.5 + i * 2);
    glowLine(s.x, -10, s.x + s.lean, GROUND, s.wide, GOLDEN[3], k);
  }
  for (let i = 0; i < FLOOR_GLOWS; i++) {
    glow((i + 0.5) * (W / FLOOR_GLOWS), GROUND + 6, 34, GOLDEN[2], 0.1 + 0.03 * Math.sin(t * 0.9 + i * 1.7));
  }
}

export function drawPollen(t: number): void {
  place();
  for (let i = 0; i < DUST; i++) {
    const span = H + 20;
    const y = H - ((t * (3 + (i % 5) * 1.6) + grain(i, 6) * span) % span);
    const x = (((grain(i, 7) * (W + 30) + Math.sin(t * 0.6 + i) * 9 + t * 2) % (W + 30)) + W + 30) % (W + 30);
    const shine = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.7 + i * 2.3));
    if (i % 6 === 0) {
      line(x - 15, y, x - 14.5, y, POLLEN[3], shine * 0.7);
    } else {
      fleck(x - 15, y, GOLDEN[i % 3 ? 4 : 5], shine);
    }
  }
}
