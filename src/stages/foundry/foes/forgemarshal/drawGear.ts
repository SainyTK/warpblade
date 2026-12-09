import type { SpriteCanvas } from "../../../../engine/sprite";
import { WHITE } from "../../../../utils/color";
import { FORGE } from "../../colors";
import { MARSHAL_LOOK } from "./constants";
import type { MarshalPose, Pt } from "./pose";

const B = FORGE.brass;
const M = FORGE.molten;
const I = FORGE.iron;

const SHIELD_HALF_W = 4;
const SHIELD_TOP = -13;
const SHIELD_SIDE = 11;
const SHIELD_TIP = 13;

function axis(p: MarshalPose): { d: Pt; n: Pt } {
  const dx = p.head[0] - p.butt[0];
  const dy = p.head[1] - p.butt[1];
  const len = Math.hypot(dx, dy) || 1;
  return { d: [dx / len, dy / len], n: [-dy / len, dx / len] };
}

export function maulHand(p: MarshalPose, share: number): Pt {
  return [p.butt[0] + (p.head[0] - p.butt[0]) * share, p.butt[1] + (p.head[1] - p.butt[1]) * share];
}

function faceColors(p: MarshalPose): [number, number] {
  if (p.flash) return [WHITE, M[5]];
  if (p.heat <= 0.3) return [I[2], I[2]];
  return [M[Math.min(5, 2 + Math.round(p.heat * 3))], M[2]];
}

export function drawMaul(s: SpriteCanvas, p: MarshalPose): void {
  const { d, n } = axis(p);
  const [bx, by] = p.butt;
  const [hx, hy] = p.head;
  const W = FORGE.wood;
  s.begin();
  s.stroke(bx, by, hx - d[0] * 2, hy - d[1] * 2, 0.9, W[1]);
  s.shadeEdges(W[1], W[2], W[0]);
  s.commit();
  s.begin();
  for (const share of [0.08, 0.45, 0.82]) {
    const [cx, cy] = maulHand(p, share);
    s.hairline(cx - n[0] * 1.1, cy - n[1] * 1.1, cx + n[0] * 1.1, cy + n[1] * 1.1, B[2]);
  }
  s.dot(bx - d[0] * 0.6, by - d[1] * 0.6, 1.2, B[2]);
  s.commit(false);
  const corner = (a: number, b: number): Pt => [hx + d[0] * a + n[0] * b, hy + d[1] * a + n[1] * b];
  s.begin();
  s.poly([corner(-3.5, -5.5), corner(3.5, -5.5), corner(3.5, 5.5), corner(-3.5, 5.5)], I[3]);
  s.shadeEdges(I[3], I[4], I[1], 2);
  s.commit();
  const [hot, warm] = faceColors(p);
  s.begin();
  const [a0x, a0y] = corner(-3.2, 5.6);
  const [a1x, a1y] = corner(3.2, 5.6);
  s.hairline(a0x, a0y, a1x, a1y, hot);
  const [b0x, b0y] = corner(-3.2, 5);
  const [b1x, b1y] = corner(3.2, 5);
  s.hairline(b0x, b0y, b1x, b1y, warm);
  const [c0x, c0y] = corner(0, -5.2);
  const [c1x, c1y] = corner(0, 5.2);
  s.hairline(c0x, c0y, c1x, c1y, B[1]);
  const [gx, gy] = corner(-3, -5);
  s.set(gx, gy, FORGE.ironGlint);
  if (p.flash) {
    const [fx, fy] = corner(0, 5.6);
    s.set(fx, fy, WHITE);
  }
  s.commit(false);
}

export function drawShield(s: SpriteCanvas, p: MarshalPose): void {
  const [sx, sy] = p.shield;
  const half = SHIELD_HALF_W * p.shieldWide;
  const lean = p.shieldLow ? 0.12 : 0;
  const at = (x: number, y: number): Pt => [sx + x - y * lean, sy + y];
  const outline: Pt[] = [
    at(-half, SHIELD_TOP),
    at(half, SHIELD_TOP - 0.5),
    at(half + 0.3, SHIELD_SIDE),
    at(0, SHIELD_TIP),
    at(-half, SHIELD_SIDE),
  ];
  s.begin();
  s.poly(outline, I[2]);
  s.shadeEdges(I[2], I[3], I[0], 2);
  s.commit();
  s.begin();
  const rim = p.rimFlash ? FORGE.brassGlint : B[2];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i];
    const b = outline[(i + 1) % outline.length];
    s.hairline(a[0], a[1], b[0], b[1], rim);
  }
  const [ex, ey] = at(0, -3);
  s.block(ex - 2.4, ey - 1.6, B[2], 4.8, 1.3);
  s.block(ex - 3, ey - 1.6, B[2], 1, 0.7);
  s.block(ex - 0.8, ey - 0.3, B[1], 1.6, 1.6);
  s.block(ex - 1.8, ey + 1.3, B[2], 3.6, 1);
  s.set(ex - 2.4, ey - 1.6, FORGE.brassGlint);
  for (const [x, y] of [
    [-half + 1, SHIELD_TOP + 1.5],
    [half - 1, SHIELD_TOP + 1],
    [-half + 1, SHIELD_SIDE - 1.5],
    [half - 0.7, SHIELD_SIDE - 1.5],
  ] as const) {
    const [rx, ry] = at(x, y);
    s.set(rx, ry, p.rimFlash ? WHITE : FORGE.ironGlint);
  }
  s.commit(false);
}

export function drawPool(s: SpriteCanvas, p: MarshalPose, time: number): void {
  if (p.pool <= 0) return;
  const x = MARSHAL_LOOK.maulReach;
  const rx = 6 * p.pool;
  const ry = 1.5 * p.pool + 0.3;
  const rim: Pt[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    rim.push([x + Math.cos(a) * rx, 0.2 + Math.sin(a) * ry]);
  }
  s.begin();
  s.poly(rim, M[3]);
  s.shadeEdges(M[3], M[4], M[1]);
  s.commit(false);
  s.begin();
  const shimmer = Math.sin(time * 7) * rx * 0.3;
  s.hairline(x - rx * 0.5 + shimmer, 0, x + rx * 0.2 + shimmer, 0, M[4]);
  s.set(x + shimmer * 0.5, -0.2, M[5]);
  s.commit(false);
}
