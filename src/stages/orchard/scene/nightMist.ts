import { DEPTH, type Depth } from "../../../constants/depth";
import { GROUND, W } from "../../../constants/stage";
import { disc, fleck, glow, hairline, haze, place, px, viewX } from "../../../engine/frame";
import { hex, WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";

const FOG = hex("#7cb890");
const PALE = hex("#c8f4c8");
const SOUL = hex("#8cf0b4");
const PETAL = hex("#e4ecc8");
const SPAN = W + 80;
const CHAPEL = { x: 495, y: 58 } as const;
const BANKS = Array.from({ length: 6 }, (_, i) => ({
  x: grain(i, 1) * SPAN * 1.4,
  y: GROUND - 8 - grain(i, 2) * 26,
  wide: 60 + grain(i, 3) * 60,
  tall: 9 + grain(i, 4) * 10,
  speed: 3 + grain(i, 5) * 5,
}));
const WISPS = Array.from({ length: 7 }, (_, i) => ({
  x: grain(i, 11) * SPAN,
  y: 60 + grain(i, 12) * 76,
  phase: grain(i, 13) * TAU,
  pace: 0.25 + grain(i, 14) * 0.3,
}));
const PETALS = Array.from({ length: 22 }, (_, i) => ({
  x: grain(i, 21) * SPAN,
  y: grain(i, 22) * GROUND,
  fall: 7 + grain(i, 23) * 9,
  drift: 5 + grain(i, 24) * 9,
  phase: grain(i, 25) * TAU,
}));

const wrap = (v: number, span: number): number => ((v % span) + span) % span;

function drawBanks(t: number, share: number, strength: number): void {
  for (const b of BANKS) {
    const x = wrap(b.x + t * b.speed * share, SPAN * 1.6) - 60;
    haze(x, b.y, b.wide, b.tall, FOG, strength);
  }
}

export function drawOrchardLayer(depth: Depth, t: number): void {
  if (depth === DEPTH.sky) {
    glow(CHAPEL.x, CHAPEL.y, 46 + Math.sin(t * 0.6) * 4, SOUL, 0.2 + Math.sin(t * 0.9) * 0.05);
  }
  if (depth === DEPTH.far) {
    drawBanks(t, 1, 0.3);
  }
  if (depth === DEPTH.mid) {
    drawBanks(t + 40, -0.7, 0.22);
  }
}

export function drawWisps(t: number): void {
  const camera = viewX();
  for (const w of WISPS) {
    const x = wrap(w.x + Math.sin(t * w.pace + w.phase) * 34 - camera * 0.7, SPAN) - 40;
    const y = w.y + Math.sin(t * w.pace * 2.3 + w.phase) * 12;
    const beat = 0.6 + 0.4 * Math.sin(t * 2.6 + w.phase);
    for (let i = 1; i < 5; i++) {
      const back = Math.cos(t * w.pace + w.phase) > 0 ? -1 : 1;
      fleck(x + back * i * 2.2, y + Math.sin(t * 5 + i) * 1.2, SOUL, beat * (1 - i / 5));
    }
    disc(x, y, 1.9, SOUL, 0.9 * beat);
    px(x - 0.5, y - 0.5, WHITE, beat);
    glow(x, y, 15, SOUL, 0.4 * beat);
  }
}

export function drawPetals(t: number): void {
  place();
  const camera = viewX();
  for (const p of PETALS) {
    const x = wrap(p.x + t * p.drift - camera * 1.05, SPAN) - 40 + Math.sin(t * 1.6 + p.phase) * 6;
    const y = wrap(p.y + t * p.fall, GROUND + 4) - 2;
    const flat = Math.cos(t * 3 + p.phase);
    hairline(x - flat, y - 0.5, x + flat, y + 0.5, flat > 0 ? PETAL : PALE, 0.85);
  }
}
