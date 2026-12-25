import { FH, FW, H, W } from "./stage";

export const PLATE_W = W * 2;
export const PLATE_FW = FW * 2;
export const PLATE_N = PLATE_W * H;
export const PLATE_FN = PLATE_FW * FH;

export const DEPTH = { sky: 0, far: 1, mid: 2, near: 3, floor: 4 } as const;
export type Depth = (typeof DEPTH)[keyof typeof DEPTH];

export const SCROLL_SHARE: Readonly<Record<Depth, number>> = {
  [DEPTH.sky]: 0.03,
  [DEPTH.far]: 0.12,
  [DEPTH.mid]: 0.32,
  [DEPTH.near]: 0.62,
  [DEPTH.floor]: 1,
};
export const WRAPPING_DEPTHS: ReadonlySet<Depth> = new Set([DEPTH.near, DEPTH.floor]);
export const SCROLL_MARGIN = 6;

export const FOREGROUND = { share: 1.5, bandTop: 36, bandBottom: 162, edgeFade: 48 } as const;

export const LOOKS = { from: [0, 0.2, 0.42, 0.7], dissolve: 3.2, stepEvery: 6, aheadEvery: 3 } as const;
