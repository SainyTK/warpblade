import { GROUND } from "../../../constants/stage";
import { disc, fleck, glow, hairline, polygon } from "../../../engine/frame";
import { WHITE } from "../../../utils/color";
import { TAU } from "../../../utils/math";
import { GOLDEN, HUSK, WAX } from "../colors";
import { type BroodCell, broodCells, ripeness } from "./cells";

const RADIUS = 10.5;
const RISE = 0.25;
const URGENT = 0.7;

type Dot = readonly [number, number];

const hexagon = (x: number, y: number, r: number): Dot[] =>
  Array.from({ length: 6 }, (_, i): Dot => {
    const a = (i / 6) * TAU + TAU / 12;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });

function larva(x: number, y: number, k: number, t: number): void {
  const curl = Math.sin(t * (3 + k * 14)) * (0.4 + k);
  const size = 1.6 + k * 2.2;
  for (let i = 0; i < 5; i++) {
    const a = -0.6 + i * 0.85 + curl * 0.1;
    disc(x + Math.cos(a) * size, y + Math.sin(a) * size, size * 0.62, i % 2 ? WAX[3] : WAX[2], 1);
  }
  fleck(x + size * 0.9, y - size * 0.6, HUSK[0]);
}

function drawCell(cell: BroodCell, t: number): void {
  const k = ripeness(cell);
  const grown = Math.min(1, cell.age / RISE);
  const urgent = k > URGENT && Math.floor(t * 14) % 2 === 0;
  const shiver = k > URGENT ? Math.sin(t * 60) * 0.6 : 0;
  const x = cell.x + shiver;
  const r = RADIUS * grown * (1 + cell.jolt * 0.12);
  const y = GROUND - r * 0.92;
  polygon(hexagon(x, y, r + 1), HUSK[0]);
  polygon(hexagon(x, y, r), HUSK[3]);
  polygon(hexagon(x, y, r * 0.8), GOLDEN[1]);
  const full = r * 0.8;
  polygon(hexagon(x, y, full), urgent ? GOLDEN[4] : GOLDEN[2 + Math.round(k)]);
  larva(x, y + 0.5, k, t);
  hairline(x - full * 0.6, y - full * 0.55, x - full * 0.1, y - full * 0.8, WHITE);
  for (const side of [-1, 1]) {
    hairline(x + side * r * 0.4, GROUND - 1, x + side * (r * 0.9), GROUND, HUSK[2]);
  }
  hairline(x - RADIUS, GROUND + 2, x - RADIUS + RADIUS * 2 * k, GROUND + 2, urgent ? WHITE : GOLDEN[4]);
  glow(x, y, 16 + 10 * k, GOLDEN[3], 0.25 + 0.35 * k);
}

export function drawBrood(t: number): void {
  for (const cell of broodCells()) {
    drawCell(cell, t);
  }
}
