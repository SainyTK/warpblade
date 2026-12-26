import { GROUND } from "../../../constants/stage";
import { disc, glow, hairline, place } from "../../../engine/frame";
import { grain } from "../../../utils/grain";
import { TIDE } from "../colors";

interface TideShape {
  front: number;
  dir: number;
  tall: number;
  body: number;
  t: number;
}

const COLUMN = 0.5;
const FACE = 0.14;
const CURL = { size: 0.27, back: 1, high: 0.78, from: -2.5, to: 1.1, steps: 16, thick: 0.42, thin: 0.12 } as const;
const BANDS = [
  { from: 1, to: 0.72, tone: 3, alpha: 0.85 },
  { from: 0.72, to: 0.38, tone: 2, alpha: 0.8 },
  { from: 0.38, to: 0, tone: 1, alpha: 0.75 },
] as const;

function heightAt(u: number, t: number): number {
  const swell = u < FACE ? (u / FACE) ** 0.45 : ((1 - u) / (1 - FACE)) ** 1.35;
  return swell * (1 + 0.06 * Math.sin(u * 22 + t * 20));
}

function drawCurl(x: number, y: number, dir: number, size: number): void {
  disc(x, y, size, TIDE[1], 1);
  disc(x - dir * size * 0.25, y + size * 0.1, size * 0.72, TIDE[0], 1);
  for (const [tone, inset] of [
    [3, 0.86],
    [4, 1],
  ] as const) {
    for (let i = 0; i <= CURL.steps; i++) {
      const u = i / CURL.steps;
      const angle = CURL.from + (CURL.to - CURL.from) * u;
      const thick = size * (CURL.thick + (CURL.thin - CURL.thick) * u);
      disc(x + dir * Math.cos(angle) * size * inset, y + Math.sin(angle) * size * inset, thick, TIDE[tone], 1);
    }
  }
}

export function drawTide({ front, dir, tall, body, t }: TideShape): void {
  place();
  for (let behind = 0; behind < body; behind += COLUMN) {
    const u = behind / body;
    const x = front - dir * behind;
    const h = tall * heightAt(u, t);
    for (const { from, to, tone, alpha } of BANDS) {
      hairline(x, GROUND - h * from, x, GROUND - h * to, TIDE[tone], alpha);
    }
    const foam = 1 + 2 * grain(Math.floor(behind * 2), Math.floor(t * 18));
    hairline(x, GROUND - h - 0.5, x, GROUND - h + foam, TIDE[4]);
  }
  drawCurl(front - dir * CURL.back, GROUND - tall * CURL.high, dir, tall * CURL.size);
  glow(front - dir * body * 0.25, GROUND - tall * 0.5, tall * 1.3, TIDE[2], 0.5);
}
