import { PLATE_FW } from "../../constants/depth";
import { FH, FW, RES } from "../../constants/stage";
import { BAYER, blendAt, color, shakeOffset } from "../../engine/frame";
import type { FrontStrip, Strip } from "../../types/worldLayers";
import { clamp } from "../../utils/math";
import { wrapPlatePixel } from "../../utils/plateWrap";

export type Mask = "all" | "arriving" | "leaving";

const BAYER_SIDE = 4;
const EVERY_COLUMN = 15;
const LONG_RUN = 96;

function maskBits(iy: number, fade: number, mask: Mask): number {
  if (mask === "all") return EVERY_COLUMN;
  let bits = 0;
  for (let u = 0; u < BAYER_SIDE; u++) if (fade > BAYER[((iy & 3) << 2) | u]) bits |= 1 << u;
  return mask === "arriving" ? bits : bits ^ EVERY_COLUMN;
}

function copyRun(pixels: Uint32Array, from: number, to: number, count: number, bits: number): void {
  if (bits === EVERY_COLUMN && count >= LONG_RUN) {
    color.set(pixels.subarray(from, from + count), to);
    return;
  }
  if (bits === EVERY_COLUMN) {
    for (let j = 0; j < count; j++) color[to + j] = pixels[from + j];
    return;
  }
  for (let j = 0; j < count; j++) if ((bits >> ((to + j) & 3)) & 1) color[to + j] = pixels[from + j];
}

function copyWindow(strip: Strip, row: number, first: number, count: number, to: number, bits: number): void {
  const { runs, rowStart, pixels } = strip;
  const last = first + count;
  const base = row * PLATE_FW;
  for (let r = rowStart[row], end = rowStart[row + 1]; r < end; r += 2) {
    const x0 = runs[r] > first ? runs[r] : first;
    const x1 = runs[r + 1] < last ? runs[r + 1] : last;
    if (runs[r] >= last) return;
    if (x1 > x0) copyRun(pixels, base + x0, to + x0 - first, x1 - x0, bits);
  }
}

export function composeStrip(strip: Strip, scroll: number, fade: number, mask: Mask): void {
  const [sx, sy] = shakeOffset();
  const first = wrapPlatePixel(scroll - sx * RES);
  const before = Math.min(FW, PLATE_FW - first);
  for (let iy = 0; iy < FH; iy++) {
    const row = clamp(iy - sy * RES, 0, FH - 1);
    if (strip.rowStart[row] === strip.rowStart[row + 1]) continue;
    const bits = maskBits(iy, fade, mask);
    if (bits === 0) continue;
    const to = iy * FW;
    copyWindow(strip, row, first, before, to, bits);
    if (before < FW) copyWindow(strip, row, 0, FW - before, to + before, bits);
  }
}

function blendWindow(
  front: FrontStrip,
  row: number,
  first: number,
  count: number,
  to: number,
  edges: Uint16Array | null,
): void {
  const { runs, rowStart, pixels, cover } = front;
  const last = first + count;
  const base = row * PLATE_FW;
  for (let r = rowStart[row], end = rowStart[row + 1]; r < end; r += 2) {
    if (runs[r] >= last) return;
    const x0 = runs[r] > first ? runs[r] : first;
    const x1 = runs[r + 1] < last ? runs[r + 1] : last;
    for (let x = x0; x < x1; x++) {
      const at = to + x - first;
      const k = edges ? (cover[base + x] * edges[at % FW]) >> 8 : cover[base + x];
      if (k === 255) color[at] = pixels[base + x];
      else blendAt(at, pixels[base + x], k);
    }
  }
}

export function composeFront(front: FrontStrip, scroll: number, edges: Uint16Array | null): void {
  const [sx, sy] = shakeOffset();
  const first = wrapPlatePixel(scroll - sx * RES);
  const before = Math.min(FW, PLATE_FW - first);
  for (let iy = 0; iy < FH; iy++) {
    const row = clamp(iy - sy * RES, 0, FH - 1);
    if (front.rowStart[row] === front.rowStart[row + 1]) continue;
    const to = iy * FW;
    blendWindow(front, row, first, before, to, edges);
    if (before < FW) blendWindow(front, row, 0, FW - before, to + before, edges);
  }
}
