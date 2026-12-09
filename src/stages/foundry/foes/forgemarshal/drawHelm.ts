import type { SpriteCanvas } from "../../../../engine/sprite";
import { WHITE } from "../../../../utils/color";
import { FORGE } from "../../colors";
import { type BodyFrame, mapPts } from "./frame";
import type { MarshalPose, Pt } from "./pose";

const S = FORGE.steel;
const B = FORGE.brass;
const M = FORGE.molten;
const BEARD = FORGE.beard;

const HELM: readonly Pt[] = [
  [-5, -38.5],
  [-2, -41],
  [4, -41],
  [7.5, -38.5],
  [8, -32],
  [-5.5, -31],
];

const CREST: readonly Pt[] = [
  [-4.5, -40],
  [-3.5, -43],
  [0.5, -44.5],
  [5, -43.2],
  [6.5, -40],
];

const BEARD_SHAPE: readonly Pt[] = [
  [-0.5, -33.2],
  [8.6, -33.2],
  [8.4, -30],
  [6.8, -27.6],
  [5.4, -26],
  [4, -27.8],
  [1.6, -27],
  [0.4, -30],
];

function crest(s: SpriteCanvas, f: BodyFrame): void {
  s.begin();
  s.poly(mapPts(f, CREST), B[2]);
  s.shadeEdges(B[2], B[3], B[1]);
  s.commit();
  s.begin();
  for (const x of [-2, 1, 4]) {
    const [ax, ay] = f(x, -40.5);
    const [bx, by] = f(x - 0.5, -43.2);
    s.hairline(ax, ay, bx, by, B[1]);
  }
  const [gx, gy] = f(0.5, -44);
  s.set(gx, gy, FORGE.brassGlint);
  s.commit(false);
}

function visor(s: SpriteCanvas, f: BodyFrame, p: MarshalPose): void {
  s.begin();
  const [vx, vy] = f(1, -36.6);
  s.block(vx, vy, FORGE.iron[0], 7.5, 1.6);
  s.block(vx + 0.5, vy + 0.4, M[p.visor], 6.5, 0.8);
  const [nx, ny] = f(3.6, -37.4);
  s.block(nx, ny, S[1], 1, 3.4);
  const [ex, ey] = f(7, -36.2);
  s.set(ex, ey, p.flash ? WHITE : p.visor >= 5 ? FORGE.eyeHot : FORGE.eye);
  s.commit(false);
}

function beard(s: SpriteCanvas, f: BodyFrame): void {
  s.begin();
  s.poly(mapPts(f, BEARD_SHAPE), BEARD[1]);
  s.shadeEdges(BEARD[1], BEARD[2], BEARD[0]);
  s.commit();
  s.begin();
  for (const [x0, x1, tip, c] of [
    [1.6, 1.4, -28, BEARD[2]],
    [3.6, 4.4, -27, BEARD[3]],
    [6, 6.4, -28.6, BEARD[2]],
  ] as const) {
    const [ax, ay] = f(x0, -32.6);
    const [bx, by] = f(x1, tip);
    s.hairline(ax, ay, bx, by, c);
  }
  const [bx, by] = f(4.8, -26.6);
  s.block(bx, by, B[3], 1.2, 1.2);
  s.set(bx, by, FORGE.brassGlint);
  s.commit(false);
}

export function drawHelm(s: SpriteCanvas, f: BodyFrame, p: MarshalPose): void {
  crest(s, f);
  s.begin();
  s.poly(mapPts(f, HELM), S[2]);
  s.shadeEdges(S[2], S[4], S[1], 2);
  s.commit();
  s.begin();
  const [rx, ry] = f(-5, -38.6);
  const [qx, qy] = f(7.5, -38.6);
  s.hairline(rx, ry, qx, qy, B[2]);
  const [gx, gy] = f(-1.5, -40.4);
  s.set(gx, gy, FORGE.steelGlint);
  s.set(gx + 0.5, gy, FORGE.steelGlint);
  s.commit(false);
  visor(s, f, p);
  beard(s, f);
}
