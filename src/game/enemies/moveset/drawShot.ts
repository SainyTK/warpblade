import { disc, ellipseRing, fleck, glow, hairline, place, polygon } from "../../../engine/frame";
import type { ShotLook, ShotStyle } from "../../../types/foeMoves";
import { WHITE } from "../../../utils/color";
import { TAU } from "../../../utils/math";

const INK = 0x0c0814;

interface Drawn extends ShotLook {
  angle: number;
  t: number;
}

const tone = (look: ShotLook, back: number): number => look.ramp[Math.max(0, look.ramp.length - 1 - back)];

type Dot = readonly [number, number];

const turn = ([x, y]: Dot, angle: number): Dot => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
];

function shape(points: readonly Dot[], angle: number, s: Drawn, back = 1): void {
  const placed = points.map(([x, y]) => turn([x * s.size, y * s.size], angle));
  const rim = points.map(([x, y]) => turn([x * (s.size + 0.9), y * (s.size + 0.9)], angle));
  polygon(rim, INK);
  polygon(placed, tone(s, back));
}

function wake(s: Drawn, length: number): void {
  for (const side of [-0.5, 0, 0.5]) {
    const [bx, by] = turn([-s.size - length, side * s.size], s.angle);
    const [ax, ay] = turn([-s.size * 0.6, side * s.size], s.angle);
    hairline(bx, by, ax, ay, tone(s, 2), (u) => u * 0.7);
  }
}

function orb(s: Drawn): void {
  wake(s, s.size * 2);
  disc(0, 0, s.size + 0.7, INK, 1);
  disc(0, 0, s.size, tone(s, 2), 1);
  disc(-s.size * 0.2, -s.size * 0.2, s.size * 0.65, tone(s, 1), 1);
  fleck(-s.size * 0.4, -s.size * 0.4, WHITE);
}

function needle(s: Drawn): void {
  wake(s, s.size * 1.6);
  shape(
    [
      [1.7, 0],
      [-0.6, 0.42],
      [-1.3, 0],
      [-0.6, -0.42],
    ],
    s.angle,
    s,
  );
  const [x, y] = turn([s.size * 1.2, 0], s.angle);
  fleck(x, y, WHITE);
}

function petal(s: Drawn): void {
  const spin = s.t * 7;
  shape(
    [
      [1.2, 0],
      [0.3, 0.7],
      [-0.9, 0.35],
      [-0.7, -0.4],
      [0.3, -0.6],
    ],
    spin,
    s,
  );
  const [x, y] = turn([s.size * 0.6, 0], spin);
  hairline(0, 0, x, y, WHITE, 0.7);
}

function stone(s: Drawn): void {
  const spin = s.t * 5;
  shape(
    [
      [1, 0.1],
      [0.5, 0.9],
      [-0.6, 0.8],
      [-1, -0.1],
      [-0.4, -0.9],
      [0.6, -0.8],
    ],
    spin,
    s,
    2,
  );
  const [x, y] = turn([-s.size * 0.4, -s.size * 0.4], spin);
  disc(x, y, s.size * 0.35, tone(s, 1), 1);
}

function bubble(s: Drawn): void {
  const wobble = 1 + Math.sin(s.t * 9) * 0.06;
  ellipseRing(0, 0, s.size * wobble + 0.5, s.size * wobble + 0.5, INK, 0.7);
  disc(0, 0, s.size * wobble, tone(s, 3), 0.35);
  ellipseRing(0, 0, s.size * wobble, s.size * wobble, tone(s, 1));
  hairline(-s.size * 0.5, -s.size * 0.5, -s.size * 0.1, -s.size * 0.7, WHITE);
}

function ring(s: Drawn): void {
  const beat = 1 + Math.sin(s.t * 14) * 0.08;
  ellipseRing(0, 0, s.size * beat + 0.8, s.size * beat + 0.8, INK, 0.8);
  ellipseRing(0, 0, s.size * beat, s.size * beat, tone(s, 1));
  ellipseRing(0, 0, s.size * beat * 0.6, s.size * beat * 0.6, tone(s, 2), 0.8);
}

function card(s: Drawn): void {
  const flip = Math.abs(Math.cos(s.t * 10));
  shape(
    [
      [1.2, 0.8 * flip],
      [-1.2, 0.8 * flip],
      [-1.2, -0.8 * flip],
      [1.2, -0.8 * flip],
    ],
    s.angle,
    s,
    0,
  );
  hairline(-s.size * 0.5, 0, s.size * 0.5, 0, tone(s, 3));
}

function bone(s: Drawn): void {
  const spin = s.t * 12;
  const [x, y] = turn([s.size, 0], spin);
  for (const wide of [1.2, 0.6]) {
    const c = wide > 1 ? INK : tone(s, 0);
    hairline(-x, -y, x, y, c);
    hairline(-x, -y + 0.5, x, y + 0.5, c);
    for (const side of [-1, 1]) {
      disc(x * side, y * side, s.size * 0.32 * wide + 0.3, c, 1);
    }
  }
}

function flame(s: Drawn): void {
  const lick = Math.sin(s.t * 26) * 0.2;
  shape(
    [
      [1, 0],
      [0.3, 0.75],
      [-0.8, 0.5 + lick],
      [-2, lick],
      [-0.8, -0.5 + lick],
      [0.3, -0.75],
    ],
    s.angle,
    s,
    2,
  );
  disc(0, 0, s.size * 0.5, tone(s, 0), 1);
}

function star(s: Drawn): void {
  const spin = s.t * 6;
  const points = Array.from({ length: 8 }, (_, i): Dot => {
    const far = i % 2 ? 0.45 : 1.3;
    return [Math.cos((i / 8) * TAU) * far, Math.sin((i / 8) * TAU) * far];
  });
  wake(s, s.size * 2.5);
  shape(points, spin, s);
  disc(0, 0, s.size * 0.35, WHITE, 1);
}

const STYLES: Readonly<Record<ShotStyle, (s: Drawn) => void>> = {
  orb,
  needle,
  petal,
  stone,
  bubble,
  ring,
  card,
  bone,
  flame,
  star,
};

const GLOW = 0.32;

export function drawShot(x: number, y: number, angle: number, t: number, look: ShotLook): void {
  place(x, y);
  STYLES[look.style]({ ...look, angle, t });
  glow(0, 0, look.size * 2.6, tone(look, 2), GLOW);
  place();
}
