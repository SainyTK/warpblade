import {
  ellipseRing,
  fleck,
  glow,
  glowLine,
  hairline,
  line,
  place,
  polygon,
  shade,
  sparkle,
} from "../../../engine/frame";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { clamp, smooth, TAU } from "../../../utils/math";
import { GILT, GLASS, MIRROR_INK, SILVER } from "../colors";
import { MIRROR, type StandingMirror } from "./standingMirror";

const FRAME = { half: 10.5, tall: 19, middle: 25, rim: 2.4 } as const;
const SIDE = 0.42;
const STEPS = 28;
const ARC = {
  steps: 12,
  half: 1.15,
  lines: [
    [-0.8, 2],
    [0, 4],
    [0.6, 3],
  ],
} as const;
const CRACKS = [
  [-0.7, -0.4, 0.1, 0.05],
  [0.1, 0.05, 0.75, -0.55],
  [0.1, 0.05, 0.3, 0.8],
  [0.1, 0.05, -0.55, 0.6],
  [-0.3, -0.18, -0.15, -0.8],
] as const;

type Dot = readonly [number, number];

const oval = (half: number, tall: number): Dot[] =>
  Array.from({ length: STEPS }, (_, i): Dot => {
    const a = (i / STEPS) * TAU;
    return [Math.cos(a) * half, -FRAME.middle + Math.sin(a) * tall];
  });

const turnShare = (m: StandingMirror): number => {
  if (m.state === "turned") {
    return smooth(0, MIRROR.turn, m.t) * (1 - smooth(MIRROR.holds - MIRROR.turn, MIRROR.holds, m.t));
  }
  return 0;
};

function drawGlass(half: number, tall: number, m: StandingMirror, t: number): void {
  const dull = m.state === "spent" ? 1 - clamp(m.t / MIRROR.rests) : 0;
  const lit = m.state === "turned" ? 1 : 0;
  shade(-half, -FRAME.middle - tall, half, -FRAME.middle + tall, (x, y, out) => {
    const u = x / half;
    const v = (y + FRAME.middle) / tall;
    if (u * u + v * v > 1) {
      return;
    }
    const sweep = (((x * 0.9 + y * 0.5 - t * 16 - m.x) % 46) + 46) % 46;
    const sky = v < 0.25 ? mix(GLASS[2], GLASS[3], clamp(-v)) : mix(GLASS[1], GLASS[2], clamp(1 - v));
    const shine = sweep < 3 ? GLASS[4] : sweep < 6 ? GLASS[3] : sky;
    const bright = lit ? mix(shine, SILVER[4], 0.55 + 0.25 * Math.sin(t * 18 + v * 5)) : shine;
    out.c = dull > 0 ? mix(bright, scale(GLASS[1], 0.55), 0.35 + 0.5 * dull) : bright;
  });
  if (dull > 0) {
    for (const [x0, y0, x1, y1] of CRACKS) {
      const c = mix(GLASS[4], GLASS[1], 1 - dull);
      line(x0 * half, -FRAME.middle + y0 * tall, x1 * half, -FRAME.middle + y1 * tall, c);
    }
  }
}

function drawFrame(half: number, tall: number, glint: number): void {
  polygon(oval(half + FRAME.rim + 0.8, tall + FRAME.rim + 0.8), MIRROR_INK);
  polygon(oval(half + FRAME.rim, tall + FRAME.rim), GILT[2]);
  polygon(oval(half + FRAME.rim * 0.62, tall + FRAME.rim * 0.62), GILT[3]);
  polygon(oval(half + 0.5, tall + 0.5), GILT[1]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const x = Math.cos(a) * (half + FRAME.rim * 0.8);
    const y = -FRAME.middle + Math.sin(a) * (tall + FRAME.rim * 0.8);
    fleck(x, y, y < -FRAME.middle ? GILT[4] : GILT[1]);
  }
  const top = -FRAME.middle - tall - FRAME.rim;
  polygon(
    [
      [-4, top + 1.5],
      [0, top - 5],
      [4, top + 1.5],
    ],
    MIRROR_INK,
  );
  polygon(
    [
      [-2.8, top + 1.4],
      [0, top - 3.6],
      [2.8, top + 1.4],
    ],
    GILT[3],
  );
  fleck(0, top - 1, glint > 0.5 ? SILVER[4] : GILT[4]);
}

function drawStand(): void {
  polygon(
    [
      [-10, 0],
      [-7, -4],
      [7, -4],
      [10, 0],
    ],
    MIRROR_INK,
  );
  polygon(
    [
      [-8.6, -0.6],
      [-6.4, -3.2],
      [6.4, -3.2],
      [8.6, -0.6],
    ],
    GILT[2],
  );
  hairline(-6.4, -3.2, 6.4, -3.2, GILT[4]);
  polygon(
    [
      [-1.8, -3],
      [-1.8, -7],
      [1.8, -7],
      [1.8, -3],
    ],
    GILT[1],
  );
}

function drawShield(m: StandingMirror, k: number, t: number): void {
  const left = clamp(1 - m.t / MIRROR.holds);
  const middle = -MIRROR.tall / 2;
  const at = (i: number, grow: number): Dot => {
    const a = (i / ARC.steps) * ARC.half;
    const r = MIRROR.reach + 4 + grow + Math.sin(t * 6 + i * 0.5) * 0.6;
    return [m.face * (4 + Math.cos(a) * r), Math.min(0, middle + Math.sin(a) * r)];
  };
  for (let i = -ARC.steps; i < ARC.steps; i++) {
    const live = Math.abs(i + 0.5) / ARC.steps <= left;
    for (const [grow, tone] of ARC.lines) {
      const [x0, y0] = at(i, grow);
      const [x1, y1] = at(i + 1, grow);
      line(x0, y0, x1, y1, live ? SILVER[tone] : SILVER[1], live ? 1 : 0.35);
    }
  }
  glowLine(m.face * 12, middle, m.face * MIRROR.reach, middle, 22, SILVER[2], (0.3 + 0.5 * m.caught) * k);
}

export function drawMirror(m: StandingMirror, t: number): void {
  const k = turnShare(m);
  const half = FRAME.half * (1 - (1 - SIDE) * k);
  const beat = 0.5 + 0.5 * Math.sin(t * 2.6 + grain(m.x, 1) * TAU);
  place(m.x, m.y);
  drawStand();
  drawFrame(half, FRAME.tall, beat);
  drawGlass(half, FRAME.tall, m, t);
  if (m.state === "ready") {
    ellipseRing(0, 0, 14 + beat * 2, 2.6, SILVER[3], 0.35 + 0.3 * beat);
    sparkle(-half * 0.4, -FRAME.middle - 8, 2 + 3 * beat, SILVER[3], SILVER[4], 0.3 * beat);
    glow(0, -FRAME.middle, 24, SILVER[2], 0.14 + 0.12 * beat);
  }
  if (k > 0) {
    drawShield(m, k, t);
  }
  place();
}
