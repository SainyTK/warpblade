import { PLATE_FW, PLATE_W } from "../constants/depth";

const around = (v: number, span: number): number => ((v % span) + span) % span;

export const wrapPlateX = (x: number): number => around(x, PLATE_W);
export const wrapPlatePixel = (ix: number): number => around(ix, PLATE_FW);
