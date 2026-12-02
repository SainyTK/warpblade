import type { SpriteCanvas } from "../../../../engine/sprite";
import { DAY_COLORS as DC } from "../../../../game/enemies/day/colors";
import { glowEye } from "../../../../game/enemies/day/paint";
import { WHITE } from "../../../../utils/color";
import { type BodyFrame, mapPts, type Pt } from "./frame";
import type { TuskPose } from "./pose";

const H = DC.hide;

const SKULL: readonly Pt[] = [
  [8, -23],
  [14, -24.5],
  [19, -21],
  [24, -15],
  [27.5, -11.5],
  [27.5, -8],
  [21, -6],
  [13, -6.5],
  [8, -11],
];

const EAR: readonly Pt[] = [
  [10, -21.5],
  [13.5, -22.5],
  [6.5, -28.5],
];

const TUSK_LINE: readonly Pt[] = [
  [22, -7.5],
  [26, -8.5],
  [28.8, -12],
  [29.6, -16.5],
];

const TUSK_GIRTH = [1.4, 1.15, 0.8, 0.35] as const;

function tusk(s: SpriteCanvas, f: BodyFrame, p: TuskPose, near: boolean): void {
  const shift: Pt = near ? [0, 0] : [-2, -0.5];
  const pts = TUSK_LINE.map(([x, y]) => f.head(x + shift[0], y + shift[1]));
  const base = near ? DC.tusk : DC.tuskShade;
  s.begin();
  for (let i = 1; i < pts.length; i++)
    s.taper(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], TUSK_GIRTH[i - 1], TUSK_GIRTH[i], base);
  if (near) s.shadeEdges(DC.tusk, DC.thornTip, DC.tuskShade);
  const [tx, ty] = pts[pts.length - 1];
  const [mx, my] = pts[pts.length - 2];
  if (p.tuskFlash) {
    s.hairline(mx, my, tx, ty, DC.thornTip);
    s.set(tx, ty, WHITE);
    s.set(tx - 0.5, ty + 0.5, WHITE);
  } else if (near) s.set(tx, ty, DC.thornTip);
  s.commit();
}

function skull(s: SpriteCanvas, f: BodyFrame): void {
  s.begin();
  s.poly(mapPts(f.head, SKULL), H[2]);
  s.shadeEdges(H[2], DC.hideLit, H[1], 3);
  const [ax, ay] = f.head(19, -7.5);
  const [bx, by] = f.head(26, -8.2);
  s.hairline(ax, ay, bx, by, H[0]);
  for (const x of [20, 21.5, 23]) {
    const [hx, hy] = f.head(x, -12.5 + (x - 20) * 0.6);
    s.set(hx, hy, H[1]);
    s.set(hx + 0.5, hy, H[1]);
  }
  const [gx, gy] = f.head(13, -23.5);
  s.set(gx, gy, DC.hideGlint);
  s.commit();
  s.begin();
  const [sx, sy] = f.head(27, -10);
  s.dot(sx, sy, 2.6, DC.snout);
  s.shadeEdges(DC.snout, DC.snoutLit, H[0]);
  const [nx, ny] = f.head(28.3, -10.5);
  s.set(nx, ny, DC.hideDeep);
  s.set(nx, ny + 0.5, DC.hideDeep);
  s.set(nx - 1.5, ny + 1, DC.hideDeep);
  s.commit();
}

function ear(s: SpriteCanvas, f: BodyFrame): void {
  s.begin();
  s.poly(mapPts(f.head, EAR), H[1]);
  s.shadeEdges(H[1], H[2], H[0]);
  const [ax, ay] = f.head(10.5, -22);
  const [bx, by] = f.head(8, -26);
  s.hairline(ax, ay, bx, by, DC.snout);
  s.commit();
}

function eye(s: SpriteCanvas, f: BodyFrame, p: TuskPose): void {
  s.begin();
  const [bx0, by0] = f.head(15, -19.8);
  const [bx1, by1] = f.head(20.5, -18.6);
  s.stroke(bx0, by0, bx1, by1, 0.6, H[1]);
  s.set(bx0, by0 - 0.5, DC.hideLit);
  s.set(bx0 + 0.5, by0 - 0.5, DC.hideLit);
  const [ex, ey] = f.head(17.5, -17.5);
  s.block(ex - 0.5, ey - 0.5, H[0], 2);
  const fierce = p.eyeHot || p.tuskFlash;
  glowEye(s, ex, ey, fierce ? DC.crackHot : DC.crack, fierce ? WHITE : DC.eye);
  if (p.eyeHot) s.set(ex + 1, ey, DC.crackHot);
  s.commit();
}

export function drawFarTusk(s: SpriteCanvas, f: BodyFrame, p: TuskPose): void {
  tusk(s, f, p, false);
}

export function drawHead(s: SpriteCanvas, f: BodyFrame, p: TuskPose): void {
  ear(s, f);
  skull(s, f);
  eye(s, f, p);
  tusk(s, f, p, true);
}
