import { TAU } from "../../utils/math";
import type { Rng } from "../../utils/rng";
import type { Cutout, Ink, Spot } from "./sheet";

const BRANCH = { shortest: 5, keeps: 0.68, spread: 0.55, depth: 4 } as const;

function branch(
  c: Cutout,
  r: Rng,
  x: number,
  y: number,
  angle: number,
  length: number,
  girth: number,
  depth: number,
  ink: Ink,
): void {
  const bend = angle + r.range(-0.25, 0.25);
  const mx = x + Math.cos(angle) * length * 0.5;
  const my = y + Math.sin(angle) * length * 0.5;
  const ex = mx + Math.cos(bend) * length * 0.5;
  const ey = my + Math.sin(bend) * length * 0.5;
  c.curve(
    [
      [x, y],
      [mx, my],
      [ex, ey],
    ],
    girth,
    girth * 0.6,
    ink,
  );
  if (depth <= 0 || length < BRANCH.shortest) return;
  for (const side of [-1, 1])
    if (depth === BRANCH.depth || r.chance(0.85))
      branch(
        c,
        r,
        ex,
        ey,
        bend + side * r.range(BRANCH.spread * 0.5, BRANCH.spread * 1.4),
        length * r.range(BRANCH.keeps - 0.12, BRANCH.keeps + 0.1),
        girth * 0.58,
        depth - 1,
        ink,
      );
}

export function deadTree(c: Cutout, r: Rng, x: number, base: number, height: number, lean: number, ink: Ink): void {
  const girth = height * 0.06;
  c.curve(
    [
      [x - girth * 1.6, base],
      [x, base - height * 0.1],
    ],
    girth,
    girth,
    ink,
  );
  c.curve(
    [
      [x + girth * 1.8, base],
      [x, base - height * 0.12],
    ],
    girth,
    girth,
    ink,
  );
  branch(c, r, x, base, -Math.PI / 2 + lean, height * 0.42, girth, BRANCH.depth, ink);
}

export function hangingBranch(c: Cutout, r: Rng, x: number, y: number, angle: number, length: number, ink: Ink): void {
  branch(c, r, x, y, angle, length, length * 0.06, 3, ink);
}

export function reeds(c: Cutout, r: Rng, x: number, base: number, count: number, tall: number, ink: Ink): void {
  for (let i = 0; i < count; i++) {
    const foot = x + r.range(-count, count) * 0.8;
    const height = tall * r.range(0.55, 1);
    const lean = r.range(-0.22, 0.22) * height;
    const tip: Spot = [foot + lean, base - height];
    c.curve([[foot, base], [foot + lean * 0.3, base - height * 0.55], tip], 0.5, 0.25, ink);
    if (r.chance(0.4)) c.limb(tip[0], tip[1] + 1, tip[0] - lean * 0.06, tip[1] + 5, 1, 1, ink);
  }
}

export function tuft(c: Cutout, r: Rng, x: number, base: number, wide: number, tall: number, ink: Ink): void {
  for (let u = -wide; u <= wide; u += 0.9) {
    const height = tall * (1 - (u / wide) ** 2 * 0.7) * r.range(0.5, 1);
    const lean = (u / wide) * height * 0.5 + r.range(-1, 1);
    c.curve(
      [
        [x + u, base],
        [x + u + lean * 0.35, base - height * 0.6],
        [x + u + lean, base - height],
      ],
      0.7,
      0.2,
      ink,
    );
  }
}

export function leaves(c: Cutout, r: Rng, x: number, y: number, wide: number, deep: number, ink: Ink): void {
  const count = Math.round(wide * deep * 0.16);
  for (let i = 0; i < count; i++) {
    const angle = r.range(0, TAU);
    const far = Math.sqrt(r.next());
    const size = r.range(1.6, 3.4);
    c.oval(x + Math.cos(angle) * far * wide, y + Math.sin(angle) * far * deep, size, size * 0.72, ink);
  }
}

export function shard(c: Cutout, x: number, base: number, tall: number, wide: number, lean: number, ink: Ink): void {
  const tipX = x + lean * tall;
  const up = tall < 0 ? -1 : 1;
  const shoulder = base - tall + up * wide * 1.6;
  c.poly(
    [
      [x - wide * 0.7, base],
      [tipX - wide * 0.9, shoulder],
      [tipX, base - tall],
      [tipX + wide * 0.9, shoulder + up * wide * 0.4],
      [x + wide * 0.7, base],
    ],
    ink,
  );
}

export function cluster(c: Cutout, r: Rng, x: number, base: number, tall: number, count: number, ink: Ink): void {
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
    const height = tall * (1 - Math.abs(u) * 0.55) * r.range(0.75, 1.05);
    shard(c, x + (u * Math.abs(tall) * count) / 12, base, height, Math.abs(tall) * 0.09 + 0.8, u * 0.45, ink);
  }
}

export function chain(c: Cutout, x: number, top: number, bottom: number, ink: Ink): void {
  for (let y = top, link = 0; y < bottom; y += 4, link++) {
    if (link % 2) {
      c.limb(x, y, x, y + 4, 0.6, 0.6, ink);
      continue;
    }
    c.curve(
      [
        [x, y],
        [x - 1.7, y + 1.4],
        [x - 1.7, y + 3.4],
        [x, y + 4.8],
        [x + 1.7, y + 3.4],
        [x + 1.7, y + 1.4],
        [x, y],
      ],
      0.55,
      0.55,
      ink,
    );
  }
}

export function gear(c: Cutout, x: number, y: number, radius: number, teeth: number, ink: Ink): void {
  const hub = radius * 0.3;
  c.curve(
    Array.from({ length: 33 }, (_, i): Spot => {
      const a = (i / 32) * TAU;
      return [x + Math.cos(a) * radius * 0.82, y + Math.sin(a) * radius * 0.82];
    }),
    radius * 0.13,
    radius * 0.13,
    ink,
  );
  c.oval(x, y, hub, hub, ink);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU;
    c.limb(
      x + Math.cos(a) * radius * 0.85,
      y + Math.sin(a) * radius * 0.85,
      x + Math.cos(a) * radius * 1.08,
      y + Math.sin(a) * radius * 1.08,
      radius * 0.11,
      radius * 0.09,
      ink,
    );
    if (i % 2 === 0) c.limb(x, y, x + Math.cos(a) * radius * 0.8, y + Math.sin(a) * radius * 0.8, 0.9, 0.9, ink);
  }
}

export function mushroom(c: Cutout, x: number, base: number, tall: number, cap: number, stem: Ink, top: Ink): void {
  const lean = Math.sin(x) * tall * 0.12;
  c.curve(
    [
      [x, base],
      [x + lean * 0.3, base - tall * 0.5],
      [x + lean, base - tall],
    ],
    cap * 0.2,
    cap * 0.13,
    stem,
  );
  c.column(
    x + lean - cap,
    x + lean + cap,
    (at) => base - tall - cap * 0.62 * Math.sqrt(Math.max(0, 1 - ((at - x - lean) / cap) ** 2)),
    (at) => base - tall + cap * 0.16 * Math.cos(((at - x - lean) / cap) * 1.4),
    top,
  );
}
