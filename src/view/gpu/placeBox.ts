import { type PlacedUniforms, place } from "./placedMaterial";

const DEG = Math.PI / 180;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  pivotX: number;
  pivotY: number;
  angle: number;
  face: number;
}

export function placeBox(u: PlacedUniforms, b: Box): void {
  const c = Math.cos(b.angle * DEG);
  const s = Math.sin(b.angle * DEG);
  const ax = b.face * c * b.w;
  const ay = -s * b.w;
  const bx = b.face * s * b.h;
  const by = c * b.h;
  place(u, b.x - ax * b.pivotX - bx * b.pivotY, b.y - ay * b.pivotX - by * b.pivotY, ax, ay, bx, by);
}
