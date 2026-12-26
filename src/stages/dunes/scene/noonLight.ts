import { DEPTH, type Depth } from "../../../constants/depth";
import { GROUND, W } from "../../../constants/stage";
import { disc, fleck, glow, glowLine, haze, place, sparkle, viewX } from "../../../engine/frame";
import { hex, WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";

const SUN = { x: 163, y: 15, reach: 88 } as const;
const CORONA = [
  { r: 46, strength: 0.85 },
  { r: 32, strength: 0.95 },
] as const;
const DISC = { rim: 15.5, body: 14, heart: 11 } as const;
const HOT = hex("#fff0c0");
const HONEY = hex("#ffce70");
const DUST = hex("#e8bc78");
const RAYS = 7;
const FAR_GLINTS: readonly (readonly [number, number])[] = [
  [42, 136],
  [84, 140],
  [232, 146],
  [288, 143],
  [438, 146],
  [492, 144],
  [600, 145],
];
const GLINT_EVERY = 5.2;
const SPAN = W + 60;
const WISPS = Array.from({ length: 9 }, (_, i) => ({
  x: grain(i, 1) * SPAN,
  y: GROUND - 2 - grain(i, 2) * 22,
  long: 26 + grain(i, 3) * 46,
  speed: 34 + grain(i, 4) * 40,
}));
const WISP = { tall: 4, most: 0.2 } as const;
const GRAINS = Array.from({ length: 34 }, (_, i) => ({
  x: grain(i, 11) * SPAN,
  y: grain(i, 12) * GROUND,
  speed: 22 + grain(i, 13) * 46,
  phase: grain(i, 14) * TAU,
}));
const SHIMMER = { rows: 6, from: 112, gap: 7, wide: 62, tall: 3.4, most: 0.2 } as const;

const wrap = (v: number, span: number): number => ((v % span) + span) % span;

function drawSun(t: number): void {
  for (const { r, strength } of CORONA) {
    haze(SUN.x, SUN.y, r, r, HONEY, strength);
  }
  disc(SUN.x, SUN.y, DISC.rim, HONEY, 1);
  disc(SUN.x, SUN.y, DISC.body, HOT, 1);
  disc(SUN.x, SUN.y, DISC.heart, WHITE, 1);
  glow(SUN.x, SUN.y, SUN.reach + Math.sin(t * 0.7) * 3, HONEY, 0.3);
  for (let i = 0; i < RAYS; i++) {
    const angle = 0.35 + (i / (RAYS - 1)) * (Math.PI - 0.7);
    const beat = 0.5 + 0.5 * Math.sin(t * 0.5 + i * 1.9);
    const far = 120 + 60 * beat;
    glowLine(SUN.x, SUN.y, SUN.x + Math.cos(angle) * far, SUN.y + Math.sin(angle) * far, 8, HONEY, 0.07 * beat);
  }
}

function drawFarGlints(t: number): void {
  FAR_GLINTS.forEach(([x, y], i) => {
    const since = (t + i * 1.7) % GLINT_EVERY;
    if (since < 0.7) {
      const k = Math.sin((since / 0.7) * Math.PI);
      sparkle(x, y, 5 * k, WHITE, HOT, 0.5 * k);
    }
  });
}

export function drawNoonLayer(depth: Depth, t: number): void {
  if (depth === DEPTH.sky) {
    drawSun(t);
  }
  if (depth === DEPTH.far) {
    drawFarGlints(t);
  }
}

export function drawHeat(t: number): void {
  for (let i = 0; i < SHIMMER.rows; i++) {
    const y = SHIMMER.from + i * SHIMMER.gap;
    const drift = Math.sin(t * 0.9 + i * 1.1) * 26 + i * 71;
    const x = wrap(drift - viewX() * 0.4, SPAN) - 30;
    haze(x, y + Math.sin(t * 1.7 + i) * 1.5, SHIMMER.wide, SHIMMER.tall, HOT, SHIMMER.most);
  }
}

export function drawWisps(t: number): void {
  const camera = viewX();
  for (const w of WISPS) {
    const x = wrap(w.x + t * w.speed - camera, SPAN) - 30;
    haze(x, w.y + Math.sin(t * 1.4 + w.x) * 1.5, w.long, WISP.tall, DUST, WISP.most);
  }
}

export function drawBlownSand(t: number): void {
  place();
  const camera = viewX();
  for (const g of GRAINS) {
    const x = wrap(g.x + t * g.speed - camera * 1.05, SPAN) - 30;
    const y = g.y + Math.sin(t * 1.1 + g.phase) * 5;
    const lit = Math.sin(t * 5 + g.phase) > 0.7;
    fleck(x, y, lit ? HOT : DUST);
    if (lit) {
      fleck(x - 0.5, y, HONEY);
    }
  }
}
