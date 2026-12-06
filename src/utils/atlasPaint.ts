import type { Color } from "../types/color";
import type { AtlasPixels, AtlasRect } from "../types/heroAtlas";
import { cb, cg, cr, mix } from "./color";
import { clamp } from "./math";

export interface Hsl {
  hue: number;
  sat: number;
  light: number;
}

/** a stop of a lightness ramp: the source lightness and the colour it becomes */
export type LightStop = readonly [number, Color];

export function hslOf(r: number, g: number, b: number): Hsl {
  const high = Math.max(r, g, b) / 255;
  const low = Math.min(r, g, b) / 255;
  const light = (high + low) / 2;
  if (high === low) {
    return { hue: 0, sat: 0, light };
  }
  const d = high - low;
  const sat = light > 0.5 ? d / (2 - high - low) : d / (high + low);
  const [rr, gg, bb] = [r / 255, g / 255, b / 255];
  const sector = high === rr ? (gg - bb) / d + (gg < bb ? 6 : 0) : high === gg ? (bb - rr) / d + 2 : (rr - gg) / d + 4;
  return { hue: sector * 60, sat, light };
}

/** the colour a source lightness takes on a ramp of stops in rising lightness, blended between the two around it */
export function alongLight(stops: readonly LightStop[], light: number): Color {
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (light <= first[0]) {
    return first[1];
  }
  if (light >= last[0]) {
    return last[1];
  }
  const upper = stops.findIndex(([at]) => at >= light);
  const [from, low] = stops[upper - 1];
  const [to, high] = stops[upper];
  return mix(low, high, clamp((light - from) / (to - from)));
}

export function pixelIndex(atlas: AtlasPixels, x: number, y: number): number {
  return (y * atlas.width + x) * 4;
}

export function setPixel(atlas: AtlasPixels, x: number, y: number, c: Color): void {
  const i = pixelIndex(atlas, x, y);
  atlas.data[i] = cr(c);
  atlas.data[i + 1] = cg(c);
  atlas.data[i + 2] = cb(c);
  atlas.data[i + 3] = 255;
}

/** every opaque pixel of a rect, with its place relative to the rect's corner */
export function eachOpaque(
  atlas: AtlasPixels,
  [x0, y0, w, h]: AtlasRect,
  visit: (x: number, y: number, hsl: Hsl, i: number) => void,
): void {
  const { data } = atlas;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = pixelIndex(atlas, x0 + x, y0 + y);
      if (data[i + 3] > 0) {
        visit(x, y, hslOf(data[i], data[i + 1], data[i + 2]), i);
      }
    }
  }
}
