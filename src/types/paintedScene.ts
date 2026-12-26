export const PAINTED_LAYERS = ["sky", "far", "mid", "near"] as const;
export type PaintedLayer = (typeof PAINTED_LAYERS)[number];

export type PaintedUrls = Readonly<Record<PaintedLayer, string>>;

export type PaintedPixels = Readonly<Record<PaintedLayer, Uint32Array>>;
