import { circle, disc, fleck, glow, glowLine, hairline, line, polygon, sparkle } from "../../../engine/frame";
import { ramp, WHITE } from "../../../utils/color";
import { clamp, TAU } from "../../../utils/math";
import { GLASS_RAMP, NOON, NOON_RAMP } from "../colors";
import { DISC_HEIGHT, restShare, type SunMirror } from "./mirrors";

const INK = 0x0c0814;
const BRONZE = ramp(["#2e180a", "#74431a", "#b97c30", "#ecc068", "#fff2b8"]);
const [, UNDER, BODY, EDGE, SHINE] = BRONZE;
const RADIUS = 10;
const RIM = 1.8;
const EDGE_ON = 0.52;
const FLAMES = 8;
const GLINT_EVERY = 1.7;
const SHAFT = { tall: 84, lean: 0.22 } as const;

type Dot = readonly [number, number];

function drawStand(x: number, y: number): void {
  const plinth: Dot[] = [
    [x - 8, y],
    [x - 6, y - 5],
    [x + 6, y - 5],
    [x + 8, y],
  ];
  polygon(
    plinth.map(([px, py], i): Dot => [px + (i < 2 ? -1 : 1), py - (i === 1 || i === 2 ? 1 : 0)]),
    INK,
  );
  polygon(plinth, UNDER);
  hairline(x - 6, y - 5, x + 6, y - 5, EDGE);
  hairline(x - 6.5, y - 4, x + 6.5, y - 4, BODY);
  for (const side of [-1, 1]) {
    const arm: readonly Dot[] = [
      [x, y - 6],
      [x + side * 9, y - 10],
      [x + side * 12.5, y - 18],
      [x + side * 12, y - DISC_HEIGHT],
    ];
    for (const [ink, wide] of [
      [INK, 1.2],
      [side < 0 ? EDGE : BODY, 0],
    ] as const) {
      for (let i = 1; i < arm.length; i++) {
        line(arm[i - 1][0] - wide, arm[i - 1][1], arm[i][0] - wide, arm[i][1], ink);
        line(arm[i - 1][0] + wide, arm[i - 1][1], arm[i][0] + wide, arm[i][1], ink);
      }
    }
    disc(x + side * 12, y - DISC_HEIGHT, 1.9, EDGE, 1);
  }
}

function oval(x: number, y: number, rx: number, ry: number, c: number): void {
  const points = Array.from({ length: 22 }, (_, i): Dot => {
    const angle = (i / 22) * TAU;
    return [x + Math.cos(angle) * rx, y + Math.sin(angle) * ry];
  });
  polygon(points, c);
}

function drawFace(x: number, y: number, mirror: SunMirror, share: number, t: number): void {
  const wide = RADIUS * (1 - EDGE_ON * Math.abs(mirror.aim));
  const shift = mirror.aim * 2;
  for (let i = 0; i < FLAMES; i++) {
    const angle = (i / FLAMES) * TAU + TAU / 16;
    const tip = share >= 1 ? 4.2 : 2.6;
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    line(x + dx * wide, y + dy * RADIUS, x + dx * (wide + tip), y + dy * (RADIUS + tip), INK);
    hairline(x + dx * wide, y + dy * RADIUS, x + dx * (wide + tip), y + dy * (RADIUS + tip), EDGE);
  }
  oval(x, y, wide + RIM + 0.8, RADIUS + RIM + 0.8, INK);
  oval(x, y, wide + RIM, RADIUS + RIM, BODY);
  oval(x - 0.6, y - 0.6, wide + RIM * 0.6, RADIUS + RIM * 0.6, EDGE);
  oval(x + shift * 0.3, y, wide, RADIUS, GLASS_RAMP[share >= 1 ? 2 : 0]);
  if (share < 1) {
    const level = y + RADIUS - RADIUS * 2 * share;
    for (let row = Math.ceil(level * 2) / 2; row < y + RADIUS; row += 0.5) {
      const half = wide * Math.sqrt(Math.max(0, 1 - ((row - y) / RADIUS) ** 2));
      hairline(x - half + 0.8, row, x + half - 0.8, row, NOON_RAMP[row < level + 1 ? 3 : 1]);
    }
    return;
  }
  oval(x, y, wide * 0.84, RADIUS * 0.84, NOON_RAMP[2]);
  oval(x - 0.8, y - 1, wide * 0.68, RADIUS * 0.68, NOON_RAMP[3]);
  oval(x - 2, y - 2.6, wide * 0.4, RADIUS * 0.4, WHITE);
  const slide = ((t * 0.5 + mirror.x) % 1) * 2 - 1;
  hairline(x + slide * wide * 0.7 - 2, y + 6, x + slide * wide * 0.7 + 2, y - 6, WHITE, 0.7);
}

function drawReadyLight(x: number, y: number, t: number, seed: number): void {
  const beat = 0.75 + 0.25 * Math.sin(t * 3 + seed);
  glowLine(x, y, x - SHAFT.tall * SHAFT.lean, y - SHAFT.tall, 9, NOON, 0.22 * beat);
  glow(x, y, 24, NOON, 0.42 * beat);
  const since = (t + seed * 0.37) % GLINT_EVERY;
  if (since < 0.3) {
    sparkle(x - 3, y - 4, 7 * (1 - since / 0.3), WHITE, SHINE, 0.6);
  }
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.45 + i / 4) % 1;
    fleck(x - SHAFT.tall * SHAFT.lean * (1 - u) + Math.sin(i * 9 + t) * 3, y - SHAFT.tall * (1 - u), SHINE, u);
  }
}

export function drawMirror(mirror: SunMirror, t: number): void {
  const { x, y } = mirror;
  const share = clamp(restShare(mirror));
  const middle = y - DISC_HEIGHT;
  drawStand(x, y);
  drawFace(x, middle, mirror, share, t);
  circle(x, y - 7, 1.6, share >= 1 ? NOON : UNDER);
  if (share >= 1) {
    drawReadyLight(x, middle, t, x);
  }
}
