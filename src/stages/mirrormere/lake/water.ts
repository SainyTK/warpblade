import { FH, GROUND, RES } from "../../../constants/stage";
import { shakeOffset } from "../../../engine/frame";

const WATER = { skip: 3, stretch: 2.1, near: 0.62, far: 0.2, sway: 2.2 } as const;

export interface WaterRow {
  iy: number;
  up: number;
  share: number;
  sway: number;
}

export function waterRows(t: number): WaterRow[] {
  const horizon = Math.round((GROUND + shakeOffset()[1]) * RES);
  const deep = FH - horizon;
  return Array.from({ length: Math.max(0, deep - WATER.skip) }, (_, i) => {
    const d = i + WATER.skip;
    const share = d / deep;
    return {
      iy: horizon + d,
      up: 1 + Math.round(d * WATER.stretch),
      share: WATER.near + (WATER.far - WATER.near) * share,
      sway: (Math.sin(d * 0.8 - t * 2.2) + Math.sin(d * 0.33 + t * 1.3)) * WATER.sway * share,
    };
  });
}
