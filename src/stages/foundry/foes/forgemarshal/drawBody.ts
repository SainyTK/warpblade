import type { SpriteCanvas } from "../../../../engine/sprite";
import { WHITE } from "../../../../utils/color";
import { FORGE } from "../../colors";
import { type BodyFrame, HIP_Y, mapPts } from "./frame";
import type { MarshalPose, Pt } from "./pose";

const S = FORGE.steel;
const L = FORGE.leather;
const B = FORGE.brass;
const M = FORGE.molten;

const TORSO: readonly Pt[] = [
  [-9, -31],
  [8, -31],
  [10, -25],
  [9, -18],
  [-8, -18],
  [-10, -24],
];

const FAULDS: readonly Pt[] = [
  [-8.5, -19],
  [9, -19],
  [9.6, -14.5],
  [-8, -14],
];

const APRON: readonly Pt[] = [
  [1, -18.5],
  [8.6, -18.5],
  [9.4, -8],
  [7, -6.5],
  [2, -7.2],
];

const PAULDRON_TOP: readonly Pt[] = [
  [-1, -33.4],
  [6, -34],
  [9.6, -31],
  [9.2, -28.4],
  [0, -28.8],
];

const PAULDRON_STEP: readonly Pt[] = [
  [0.6, -29],
  [9, -28.6],
  [10.4, -25.8],
  [1.8, -25.6],
];

const GRILL_ROWS = [-25, -22.5, -20] as const;

function leg(s: SpriteCanvas, p: MarshalPose, hip: number, near: boolean): void {
  const stride = p.step * (near ? 2 : -2);
  const top = HIP_Y + p.crouch;
  const kneeX = hip + stride * 0.6 + 1;
  const kneeY = -7 + p.crouch * 0.6;
  const footX = hip + stride;
  const base = near ? S[2] : S[1];
  s.begin();
  s.stroke(hip, top, kneeX, kneeY, 2.6, base);
  s.stroke(kneeX, kneeY, footX, -2, 2.3, base);
  s.shadeEdges(base, near ? S[3] : S[2], S[0], 2);
  s.commit();
  s.begin();
  s.dot(kneeX + 0.6, kneeY, 1.5, near ? B[2] : B[1]);
  s.shadeEdges(near ? B[2] : B[1], B[3], B[0]);
  s.commit();
  s.begin();
  s.poly(
    [
      [footX - 3, -3.4],
      [footX + 3.6, -3],
      [footX + 4.6, 0],
      [footX - 3.4, 0],
    ],
    near ? L[2] : L[1],
  );
  s.shadeEdges(near ? L[2] : L[1], L[3], L[0]);
  s.commit();
}

export function drawLegs(s: SpriteCanvas, p: MarshalPose): void {
  leg(s, p, -3.5, false);
  leg(s, p, 3.5, true);
}

export function drawApron(s: SpriteCanvas, f: BodyFrame): void {
  s.begin();
  s.poly(mapPts(f, FAULDS), S[1]);
  s.shadeEdges(S[1], S[3], S[0]);
  for (const x of [-5, -1, 3, 7]) {
    const [ax, ay] = f(x, -18.5);
    const [bx, by] = f(x + 0.3, -14.4);
    s.hairline(ax, ay, bx, by, S[0]);
  }
  s.commit();
  s.begin();
  s.poly(mapPts(f, APRON), L[2]);
  s.shadeEdges(L[2], L[3], L[1], 2);
  const [ax, ay] = f(5, -17);
  const [bx, by] = f(5.4, -8);
  s.hairline(ax, ay, bx, by, L[1]);
  s.commit();
}

function grill(s: SpriteCanvas, f: BodyFrame, p: MarshalPose): void {
  const hot = p.flash ? 5 : Math.min(4, 2 + Math.round(p.heat * 2));
  s.begin();
  const [gx, gy] = f(-2.5, -26);
  s.block(gx, gy, B[1], 8, 7.4);
  s.commit();
  s.begin();
  for (const row of GRILL_ROWS) {
    const [x, y] = f(-1.5, row);
    s.block(x, y, FORGE.iron[0], 6, 1.4);
    s.block(x + 0.5, y + 0.4, M[hot], 5, 0.8);
  }
  const [hx, hy] = f(1, GRILL_ROWS[0]);
  s.set(hx, hy + 0.4, p.flash ? WHITE : M[Math.min(5, hot + 1)]);
  s.commit(false);
  if (!p.chestCrack) return;
  const crack = mapPts(f, [
    [-2.5, -23.5],
    [-4.6, -25.6],
    [-4, -27.6],
    [-6.8, -29.6],
  ]);
  s.begin();
  for (let i = 1; i < crack.length; i++) s.hairline(crack[i - 1][0], crack[i - 1][1], crack[i][0], crack[i][1], M[4]);
  s.set(crack[1][0], crack[1][1], M[5]);
  s.commit(false);
}

export function drawTorso(s: SpriteCanvas, f: BodyFrame, p: MarshalPose): void {
  s.begin();
  s.poly(mapPts(f, TORSO), S[2]);
  s.shadeEdges(S[2], S[3], S[1], 2);
  s.commit();
  s.begin();
  for (let y = -29; y < -19; y += 3) {
    const [ax, ay] = f(-8.5, y);
    const [bx, by] = f(-4, y + 0.5);
    s.hairline(ax, ay, bx, by, S[1]);
    s.hairline(ax + 0.5, ay + 0.5, bx, by + 0.5, S[3]);
  }
  const [gx, gy] = f(-7, -30.5);
  s.set(gx, gy, FORGE.steelGlint);
  s.set(gx + 0.5, gy, FORGE.steelGlint);
  s.set(gx + 1, gy, FORGE.steelGlint);
  s.commit(false);
  s.begin();
  const [bx, by] = f(-8, -19.4);
  s.block(bx, by, B[1], 17, 1.4);
  const [kx, ky] = f(0, -19.8);
  s.block(kx, ky, B[3], 2.5, 2.2);
  s.set(kx, ky, FORGE.brassGlint);
  s.commit();
  grill(s, f, p);
}

export function drawPauldron(s: SpriteCanvas, f: BodyFrame, near: boolean): void {
  const shift = near ? 0 : -13;
  const at = (pts: readonly Pt[]): Pt[] =>
    mapPts(
      f,
      pts.map(([x, y]): Pt => [x + shift, y]),
    );
  const top = near ? S[3] : S[2];
  const step = near ? S[2] : S[1];
  s.begin();
  s.poly(at(PAULDRON_STEP), step);
  s.shadeEdges(step, top, S[0]);
  s.commit();
  s.begin();
  s.poly(at(PAULDRON_TOP), top);
  s.shadeEdges(top, near ? S[4] : S[3], S[1]);
  s.commit();
  s.begin();
  const [ax, ay] = f(2.5 + shift, -28);
  const [bx, by] = f(11.6 + shift, -27.6);
  s.hairline(ax, ay, bx, by, near ? B[2] : B[1]);
  const [cx, cy] = f(4.8 + shift, -25);
  const [dx, dy] = f(12.8 + shift, -25.2);
  s.hairline(cx, cy, dx, dy, near ? B[2] : B[1]);
  if (near) {
    const [gx, gy] = f(4 + shift, -32.6);
    s.set(gx, gy, FORGE.steelGlint);
    s.set(gx + 0.5, gy, FORGE.steelGlint);
  }
  s.commit(false);
}

export function drawArm(s: SpriteCanvas, f: BodyFrame, hand: Pt, near: boolean): void {
  const [sx, sy] = f(near ? 6 : -6, -28);
  const [hx, hy] = hand;
  const elbow: Pt = [(sx + hx) / 2 - (near ? 1 : 1.5), (sy + hy) / 2 + 2];
  const base = near ? S[2] : S[1];
  s.begin();
  s.stroke(sx, sy, elbow[0], elbow[1], 2, base);
  s.stroke(elbow[0], elbow[1], hx, hy, 1.8, base);
  s.shadeEdges(base, near ? S[3] : S[2], S[0]);
  s.commit();
  s.begin();
  s.dot(hx, hy, 1.7, near ? L[2] : L[1]);
  s.shadeEdges(near ? L[2] : L[1], L[3], L[0]);
  s.commit();
}
