import { DEPTH, type Depth, PLATE_W, SCROLL_MARGIN, SCROLL_SHARE, WRAPPING_DEPTHS } from "../../constants/depth";
import { RES, W } from "../../constants/stage";
import { place } from "../../engine/frame";

const SPARE = PLATE_W - W - SCROLL_MARGIN * 2;
const ALL = Object.values(DEPTH);
const scrolled = new Int32Array(ALL.length);

const shareOver = (depth: Depth, travel: number): number =>
  WRAPPING_DEPTHS.has(depth) || travel <= 0 ? SCROLL_SHARE[depth] : Math.min(SCROLL_SHARE[depth], SPARE / travel);

export function scrollWorld(cameraX: number, travel: number): void {
  for (const depth of ALL) {
    const margin = WRAPPING_DEPTHS.has(depth) ? 0 : SCROLL_MARGIN;
    scrolled[depth] = Math.round((margin + cameraX * shareOver(depth, travel)) * RES);
  }
}

export function holdWorld(): void {
  scrolled.fill(0);
}

export const scrollPixels = (depth: Depth): number => scrolled[depth];
export const scrollOf = (depth: Depth): number => scrolled[depth] / RES;

export function placeAt(depth: Depth): void {
  place(-scrolled[depth] / RES);
}

export const wrapped = (x: number): number => ((x % PLATE_W) + PLATE_W) % PLATE_W;
