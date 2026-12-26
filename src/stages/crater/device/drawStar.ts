import { DUEL_INK } from "../../../constants/duelLook";
import { disc, ellipseRing, fleck, glow, glowLine, hairline, line, place, polygon } from "../../../engine/frame";
import { grain } from "../../../utils/grain";
import { clamp, TAU } from "../../../utils/math";
import { STAR, STAR_INK, STAR_ROCK } from "../colors";
import { FALL, type FallenStar } from "./fallenStar";

const POINTS = 5;
const LONG = 11.5;
const SHORT = 5.6;
const MIDDLE = 11;
const RAYS = 4;
const TAIL = 46;
const MARK = 13;

type Dot = readonly [number, number];

function outline(turn: number, grow: number): Dot[] {
  return Array.from({ length: POINTS * 2 }, (_, i): Dot => {
    const far = (i % 2 ? SHORT : LONG - grain(i, 4) * 2.2) + grow;
    const a = turn - Math.PI / 2 + (i / (POINTS * 2)) * TAU;
    return [Math.cos(a) * far, Math.sin(a) * far];
  });
}

function starBody(turn: number, heat: number): void {
  const shape = outline(turn, 0);
  polygon(outline(turn, 1), STAR_INK);
  polygon(shape, STAR_ROCK[2]);
  for (let i = 0; i < POINTS; i++) {
    const tip = shape[i * 2];
    const side = shape[i * 2 + 1];
    polygon([[0, 0], tip, side], STAR_ROCK[tip[1] < 0 ? 3 : 1]);
    line(0, 0, tip[0] * 0.8, tip[1] * 0.8, STAR[heat > 0.5 ? 3 : 2]);
    fleck(tip[0] * 0.92, tip[1] * 0.92, STAR_ROCK[4]);
  }
  disc(0, 0, 4.2, STAR[2], 1);
  disc(0, 0, 2.8 + heat * 0.8, STAR[3], 1);
  disc(0, 0, 1.4 + heat * 0.6, STAR[4], 1);
}

function drawResting(star: FallenStar, t: number): void {
  const beat = 0.5 + 0.5 * Math.sin(t * 3.4 + star.seed);
  place(star.x, star.y - MIDDLE + 1);
  hairline(-15, MIDDLE - 1, 15, MIDDLE - 1, STAR[1], (u) => 1 - Math.abs(u - 0.5) * 2);
  for (let i = 0; i < RAYS; i++) {
    const a = t * 0.5 + (i / RAYS) * TAU;
    glowLine(0, 0, Math.cos(a) * 24, Math.sin(a) * 24, 3, STAR[3], 0.1 + 0.12 * beat);
  }
  starBody(star.seed * 0.2, beat);
  for (let i = 0; i < 5; i++) {
    const rise = (t * 0.7 + grain(i, 8)) % 1;
    fleck((grain(i, 6) - 0.5) * 22, 6 - rise * 26, STAR[3], (1 - rise) * 0.9);
  }
  glow(0, 0, 24, STAR[2], 0.32 + 0.2 * beat);
  place();
}

function drawMark(star: FallenStar, k: number, t: number): void {
  place(star.x, star.y);
  const hot = k > 0.7 && Math.floor(t * 18) % 2 === 0;
  const ink = hot ? DUEL_INK.redHot : DUEL_INK.red;
  ellipseRing(0, 0, MARK, 3, ink, 0.5 + 0.5 * k);
  ellipseRing(0, 0, MARK * (1.9 - 0.9 * k), 3 * (1.9 - 0.9 * k), STAR[3], 0.7 * k);
  hairline(-MARK, 0, MARK, 0, ink);
  for (const side of [-1, 1]) {
    hairline(side * MARK, -8, side * MARK, 0, ink);
  }
  for (let y = 10; y < star.y; y += 7) {
    fleck(0, -y + ((t * 60) % 7), STAR[3], 0.25 + 0.4 * k);
  }
  glowLine(0, 0, 0, -star.y, 7, STAR[2], 0.12 + 0.2 * k);
  glow(0, 0, 18, STAR[3], 0.2 + 0.3 * k);
  place();
}

function streak(dx: number, dy: number, length: number): void {
  for (let i = -3; i <= 3; i++) {
    const wide = i * 1.9;
    const reach = length * (1 - Math.abs(i) / 5);
    hairline(
      -dx * reach - dy * wide,
      -dy * reach + dx * wide,
      -dy * wide,
      dx * wide,
      STAR[i % 2 ? 2 : 3],
      (u) => u * 0.9,
    );
  }
  glowLine(0, 0, -dx * length, -dy * length, 10, STAR[2], 0.5);
}

function drawFalling(star: FallenStar, t: number): void {
  const left = FALL.warn - star.t;
  if (left > FALL.drop) {
    return;
  }
  const u = 1 - clamp(left / FALL.drop);
  place(star.x, FALL.from + (star.y - MIDDLE - FALL.from) * u);
  streak(0, 1, TAIL);
  starBody(t * 14, 1);
  glow(0, 0, 30, STAR[3], 0.7);
  place();
}

export function drawStarBack(star: FallenStar, t: number): void {
  if (star.state === "falling") {
    drawMark(star, clamp(star.t / FALL.warn), t);
  }
  if (star.state === "resting") {
    drawResting(star, t);
  }
}

export function drawStarFront(star: FallenStar, t: number): void {
  if (star.state === "falling") {
    drawFalling(star, t);
  }
}

export function drawFlyingStar(x: number, y: number, dir: number, t: number): void {
  place(x, y);
  streak(dir, 0, TAIL * 1.3);
  starBody(t * 20 * dir, 1);
  glow(0, 0, 34, STAR[3], 0.75);
  place();
}
