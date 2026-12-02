import type { SpriteCanvas } from "../../../../engine/sprite";
import { DAY_COLORS as DC } from "../../../../game/enemies/day/colors";
import { mix, WHITE } from "../../../../utils/color";
import { grain } from "../../../../utils/grain";
import type { BodyFrame, Pt } from "./frame";
import type { TuskPose } from "./pose";

const H = DC.hide;

const MASSES: readonly (readonly [number, number, number])[] = [
  [-13, -13, 8],
  [-4, -15, 10],
  [6, -16, 10.5],
];

const BELLY: readonly Pt[] = [
  [-13, -9],
  [-7, -8],
  [-1, -8],
  [5, -8.5],
  [10, -9.5],
];

const HUMP: readonly (readonly [number, number, number])[] = [
  [-5, -19, 6],
  [6, -20.5, 6.5],
];

const CRACK: readonly Pt[] = [
  [-3, -22.5],
  [-2, -20],
  [-3.2, -17.5],
  [-1.6, -15],
  [-2.2, -12.4],
  [-0.6, -10],
];

const inBody = (x: number, y: number, margin: number): boolean =>
  MASSES.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r - margin);

export function drawTail(s: SpriteCanvas, f: BodyFrame, p: TuskPose, time: number): void {
  const root = f.at(-20, -16);
  let tip: Pt = f.at(-25, -18 + Math.sin(time * 9) * 1.5);
  if (p.tail === "stiff") tip = f.at(-23 + Math.sin(time * 40) * 0.4, -24);
  if (p.tail === "stream") tip = f.at(-27, -16 + Math.sin(time * 30) * 0.6);
  if (p.tail === "limp") tip = f.at(-22, -9);
  s.begin();
  s.taper(root[0], root[1], tip[0], tip[1], 1.2, 0.6, H[1], p.tail === "limp" ? -1 : 1);
  s.shadeEdges(H[1], H[2], H[0]);
  s.dot(tip[0], tip[1], 1.3, H[0]);
  s.set(tip[0] - 0.5, tip[1] - 0.5, H[1]);
  s.commit();
}

function hide(s: SpriteCanvas, f: BodyFrame, p: TuskPose): void {
  s.begin();
  MASSES.forEach(([x, y, r], i) => {
    const [cx, cy] = f.at(x, y);
    s.dot(cx, cy, r + (i === 0 ? 0 : p.breath), H[1]);
  });
  for (const [x, y] of BELLY) {
    const [cx, cy] = f.at(x, y);
    s.dot(cx, cy, 2, H[0]);
  }
  s.shadeEdges(H[1], H[2], H[0], 3);
  for (const [x, y, r] of HUMP) {
    const [cx, cy] = f.at(x, y);
    s.dot(cx, cy, r, H[2]);
  }
  s.shadeEdges(H[2], DC.hideLit, H[2]);
  for (let x = -16; x <= 12; x += 3) {
    const [ax, ay] = f.at(x + grain(x, 3) * 1.5, -16 + grain(3, x) * 4);
    s.hairline(ax, ay, ax - 2, ay + 1.5, H[0]);
  }
  for (let y = -25; y <= -6; y += 1.5)
    for (let x = -20; x <= 15; x += 1.5) {
      const jx = x + grain(x, y) * 0.8;
      if (grain(y, x) < 0.55 || !inBody(jx, y, 1.5)) continue;
      const hair = y < -15 ? H[1] : H[0];
      const [hx, hy] = f.at(jx, y);
      s.set(hx, hy, hair);
      s.set(hx - 0.5, hy + 0.5, hair);
    }
  const [gx, gy] = f.at(4, -26);
  s.set(gx, gy, DC.hideGlint);
  s.set(gx + 0.5, gy, DC.hideGlint);
  s.set(gx - 5, gy + 1.5, DC.hideGlint);
  s.commit();
}

function crack(s: SpriteCanvas, f: BodyFrame, p: TuskPose, time: number): void {
  const pts = CRACK.map(([x, y]) => f.at(x, y));
  const pulse = p.crackWide ? 0.5 + 0.5 * Math.sin(time * 7) : 0;
  const core = p.crackHeat >= 1 ? WHITE : mix(DC.crackHot, WHITE, Math.max(p.crackHeat * 0.5, pulse * 0.6));
  s.begin();
  for (let i = 1; i < pts.length; i++) {
    s.stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], p.crackWide ? 1 : 0.5, DC.crack);
    if (p.crackWide)
      s.hairline(pts[i - 1][0] + 0.5, pts[i - 1][1] + 0.5, pts[i][0] + 0.5, pts[i][1] + 0.5, DC.crackDeep);
  }
  for (let i = 1; i < pts.length - 1; i++) s.set(pts[i][0], pts[i][1], core);
  if (p.crackWide)
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1][0] + pts[i][0]) / 2;
      const my = (pts[i - 1][1] + pts[i][1]) / 2;
      s.set(mx, my, core);
    }
  s.commit();
}

export function drawHide(s: SpriteCanvas, f: BodyFrame, p: TuskPose, time: number): void {
  hide(s, f, p);
  crack(s, f, p, time);
}
