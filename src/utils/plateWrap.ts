import { PLATE_FW, PLATE_W } from "../constants/depth";

const around = (v: number, span: number): number => ((v % span) + span) % span;

export const wrapPlateX = (x: number): number => around(x, PLATE_W);
export const wrapPlatePixel = (ix: number): number => around(ix, PLATE_FW);

const folded = (v: number, span: number): number => {
  const at = around(v, span * 2);
  return at < span ? at : span * 2 - 1 - at;
};

export const foldPlateX = (x: number): number => folded(x, PLATE_W);
export const foldPlatePixel = (ix: number): number => folded(ix, PLATE_FW);
