import type { SpriteCanvas } from "../../../../engine/sprite";
import { DAY_COLORS as DC } from "../../../../game/enemies/day/colors";
import { lerp } from "../../../../utils/math";
import type { BodyFrame, Pt } from "./frame";
import type { TuskPose } from "./pose";

const H = DC.hide;

interface Leg {
  hip: Pt;
  foot: number;
  front: boolean;
  swing: number;
}

const FAR: readonly Leg[] = [
  { hip: [-15, -9], foot: -16, front: false, swing: -1 },
  { hip: [6, -9], foot: 7, front: true, swing: 1 },
];

const NEAR: readonly Leg[] = [
  { hip: [-11, -8], foot: -11, front: false, swing: 1 },
  { hip: [10, -8], foot: 11, front: true, swing: -1 },
];

function hoof(s: SpriteCanvas, x: number, y: number, near: boolean): void {
  s.begin();
  s.poly(
    [
      [x - 1.6, y - 2],
      [x + 1.4, y - 2],
      [x + 2, y + 0.5],
      [x - 1.8, y + 0.5],
    ],
    near ? DC.hoof : DC.hideDeep,
  );
  if (near) s.shadeEdges(DC.hoof, DC.hoofLit, DC.hideDeep);
  s.set(x + 0.5, y, DC.hideDeep);
  s.set(x + 0.5, y - 0.5, DC.hideDeep);
  s.commit();
}

function leg(s: SpriteCanvas, f: BodyFrame, p: TuskPose, l: Leg, near: boolean): void {
  const [hx, hy] = f.at(l.hip[0], l.hip[1]);
  let fx = l.foot + p.stride * l.swing + p.lean;
  let fy = 0;
  if (!l.front && near && p.paw > 0) {
    fx -= p.paw * 2.5;
    fy -= p.paw * 3;
  }
  if (l.front && p.frontLift > 0) {
    fx = lerp(fx, hx + 3, p.frontLift);
    fy = lerp(fy, hy + 7, p.frontLift);
  }
  const kx = (hx + fx) / 2 + (l.front ? 1 : -1.5);
  const ky = (hy + fy) / 2 - 0.5;
  const base = near ? H[2] : H[0];
  s.begin();
  s.taper(hx, hy, kx, ky, l.front ? 2.5 : 3, 1.7, base);
  s.taper(kx, ky, fx, fy - 1.5, 1.6, 1.25, base);
  s.shadeEdges(base, near ? DC.hideLit : H[1], near ? H[1] : DC.hideDeep, 2);
  s.commit();
  hoof(s, fx, fy, near);
}

export function drawFarLegs(s: SpriteCanvas, f: BodyFrame, p: TuskPose): void {
  for (const l of FAR) leg(s, f, p, l, false);
}

export function drawNearLegs(s: SpriteCanvas, f: BodyFrame, p: TuskPose): void {
  for (const l of NEAR) leg(s, f, p, l, true);
}
