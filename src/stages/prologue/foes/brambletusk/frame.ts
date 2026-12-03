import type { TuskPose } from "./pose";

export type Pt = readonly [number, number];

export const NECK: Pt = [12, -16];

export interface BodyFrame {
  at(x: number, y: number): Pt;
  head(x: number, y: number): Pt;
}

function rotate(x: number, y: number, cx: number, cy: number, a: number): Pt {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

export function bodyFrame(p: TuskPose): BodyFrame {
  const at = (x: number, y: number): Pt => {
    const sx = x + (x > 0 ? (p.stretch * x) / 20 : 0);
    const [rx, ry] = rotate(sx, y, p.pivotX, p.pivotY, p.pitch);
    return [rx + p.lean, ry + p.bob];
  };
  const head = (x: number, y: number): Pt => {
    const [hx, hy] = rotate(x, y, NECK[0], NECK[1], p.headTilt);
    return at(hx + p.headX, hy + p.headY);
  };
  return { at, head };
}

export const mapPts = (f: (x: number, y: number) => Pt, pts: readonly Pt[]): Pt[] => pts.map(([x, y]) => f(x, y));
