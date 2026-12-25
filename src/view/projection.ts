import { VIEW } from "./constants";
import type { Placement } from "./types";

export interface Projection {
  x(artX: number): number;
  y(artY: number): number;
}

export function projection(p: Placement): Projection {
  const left = Math.round(p.cameraX * VIEW.res) / VIEW.res - p.shakeX;
  return {
    x: (artX) => (artX - left) * VIEW.res,
    y: (artY) => (artY + p.shakeY) * VIEW.res,
  };
}
