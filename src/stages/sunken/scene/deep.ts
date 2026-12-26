import { H, W } from "../../../constants/stage";
import { fleck, glowLine, hairline } from "../../../engine/frame";
import { hex } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";

const SHAFT = hex("#8af0c8");
const RAY = hex("#1a6270");
const FISH = hex("#164e5c");
const BUBBLE = hex("#a8e8e0");
const SPARK = hex("#e0fff4");

const SHAFTS = [
  { x: 70, wide: 15, lean: -46, sway: 0.21 },
  { x: 176, wide: 24, lean: -58, sway: 0.16 },
  { x: 262, wide: 12, lean: -40, sway: 0.27 },
  { x: 380, wide: 20, lean: -52, sway: 0.19 },
  { x: 520, wide: 17, lean: -48, sway: 0.23 },
] as const;
const SHAFT_LIGHT = { least: 0.05, most: 0.17, floor: 150 } as const;

export function drawLightShafts(t: number): void {
  for (const { x, wide, lean, sway } of SHAFTS) {
    const breath = 0.5 + 0.5 * Math.sin(t * sway * 3 + x);
    const drift = Math.sin(t * sway + x) * 9;
    const strength = SHAFT_LIGHT.least + (SHAFT_LIGHT.most - SHAFT_LIGHT.least) * breath;
    glowLine(x, -10, x + lean + drift, SHAFT_LIGHT.floor, wide, SHAFT, strength);
  }
}

const GLIDER = { every: 46, crosses: 30, span: 400, y: 46, sway: 7, flap: 1.5 } as const;
const WING = {
  half: 30,
  squash: 0.55,
  lift: 11,
  nose: 12,
  sweep: 27,
  tail: 7,
  hollow: 6,
  drag: 10,
  step: 0.5,
} as const;
const HORN = { apart: 3, from: 11, to: 18 } as const;
const WHIP = { from: 9, long: 27, sway: 4 } as const;

function drawWings(x: number, y: number, beat: number): void {
  for (let across = -WING.half; across <= WING.half; across += WING.step) {
    const out = Math.abs(across) / WING.half;
    const rowY = y + across * WING.squash - WING.lift * beat * out ** 1.6;
    const front = WING.nose - WING.sweep * out ** 1.5;
    const back = -WING.tail + WING.hollow * Math.sin(Math.PI * out) - WING.drag * out ** 2;
    if (front > back) {
      hairline(x + back, rowY, x + front, rowY, RAY);
    }
  }
}

export function drawGreatRay(t: number): void {
  const u = (t % GLIDER.every) / GLIDER.crosses;
  if (u > 1) {
    return;
  }
  const x = -40 + u * GLIDER.span;
  const y = GLIDER.y + Math.sin(t * 0.4) * GLIDER.sway;
  drawWings(x, y, Math.sin(t * GLIDER.flap));
  for (const side of [-1, 1]) {
    hairline(x + HORN.from, y + side * HORN.apart, x + HORN.to, y + side * HORN.apart * 0.7, RAY);
  }
  hairline(x - WHIP.from, y, x - WHIP.from - WHIP.long, y + Math.sin(t * 1.1) * WHIP.sway, RAY);
}

const SCHOOL = { count: 22, wide: 46, tall: 20, speed: 9, span: 420 } as const;
const SCHOOLS = [
  { y: 60, start: 0, dir: 1 },
  { y: 34, start: 190, dir: -1 },
] as const;

export function drawSchools(t: number): void {
  for (const { y, start, dir } of SCHOOLS) {
    const travel = (start + t * SCHOOL.speed) % SCHOOL.span;
    const middle = dir > 0 ? travel - 50 : SCHOOL.span - 50 - travel;
    for (let i = 0; i < SCHOOL.count; i++) {
      const fx = middle + (grain(i, start + 1) - 0.5) * SCHOOL.wide + Math.sin(t * 0.7 + i) * 3;
      const fy = y + (grain(i, start + 2) - 0.5) * SCHOOL.tall + Math.sin(t * 0.9 + i * 2) * 2;
      hairline(fx, fy, fx + dir * 2.5, fy, FISH, 0.9);
      fleck(fx - dir, fy + Math.sin(t * 9 + i) * 0.6, FISH);
    }
  }
}

const STREAMS = [18, 97, 151, 236, 301] as const;
const BUBBLES = { rim: 14, each: 6, seconds: 6.5, sway: 4 } as const;

function bubbleRim(x: number, y: number, r: number, alpha: number): void {
  for (let i = 0; i < BUBBLES.rim; i++) {
    const angle = (i / BUBBLES.rim) * TAU;
    fleck(x + Math.cos(angle) * r, y + Math.sin(angle) * r, BUBBLE, alpha);
  }
}

export function drawBubbles(t: number): void {
  STREAMS.forEach((x, stream) => {
    for (let i = 0; i < BUBBLES.each; i++) {
      const u = (t / BUBBLES.seconds + grain(i, stream) + i / BUBBLES.each) % 1;
      const bx = x + Math.sin(u * 14 + i * 2) * BUBBLES.sway * u;
      const by = H - 26 - u * (H - 30);
      const size = 0.6 + grain(stream, i) * 1.5;
      if (size > 1.1) {
        bubbleRim(bx, by, size, 0.75 * (1 - u * 0.6));
      }
      fleck(bx - size * 0.4, by - size * 0.4, SPARK, 0.7 * (1 - u * 0.6));
    }
  });
}

const MOTES = 26;

export function drawSeaSnow(t: number): void {
  for (let i = 0; i < MOTES; i++) {
    const x = (grain(i, 1) * W + t * (3 + grain(i, 2) * 5)) % W;
    const y = (grain(i, 3) * H + t * (2 + grain(i, 4) * 4) + Math.sin(t * 0.8 + i) * 3) % H;
    fleck(x, y, BUBBLE, 0.18 + 0.3 * grain(i, 5) * (0.6 + 0.4 * Math.sin(t * 1.3 + i)));
  }
}
