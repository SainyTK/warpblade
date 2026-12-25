import { DEPTH, type Depth, PLATE_FN, PLATE_FW, PLATE_W } from "../../constants/depth";
import { GROUND, RES } from "../../constants/stage";
import type { Strip } from "../../types/worldLayers";
import { LAYER, LAYER_MASK } from "../plate";
import { findRuns } from "./runs";

const FLOOR_ROW = GROUND * RES;
const GAP = 4;

const LAYERS_AT: Readonly<Record<Depth, readonly number[]>> = {
  [DEPTH.sky]: [LAYER.sky, LAYER.celestial],
  [DEPTH.far]: [LAYER.ridge],
  [DEPTH.mid]: [LAYER.tower],
  [DEPTH.near]: [],
  [DEPTH.floor]: [LAYER.ground, LAYER.slab, LAYER.prop],
};

export function fullStrip(depth: Depth, pixels: Uint32Array): Strip {
  const last = depth === DEPTH.sky ? FLOOR_ROW * PLATE_FW : PLATE_FN;
  return { depth, pixels, ...findRuns((i) => i < last) };
}

export function sheetStrip(depth: Depth, pixels: Uint32Array): Strip {
  return { depth, pixels, ...findRuns((i) => pixels[i] !== 0) };
}

function reachedAlong(
  shown: Uint8Array,
  first: number,
  stride: number,
  count: number,
  note: (i: number) => void,
): void {
  let last = Number.NEGATIVE_INFINITY;
  for (let j = 0; j < count; j++) {
    if (!shown[first + j * stride]) continue;
    if (j - last <= GAP) for (let g = last + 1; g < j; g++) note(first + g * stride);
    last = j;
  }
}

function closeGaps(shown: Uint8Array): void {
  const across = new Uint8Array(PLATE_FN);
  for (let iy = 0; iy < FLOOR_ROW; iy++) reachedAlong(shown, iy * PLATE_FW, 1, PLATE_FW, (i) => (across[i] = 1));
  const both: number[] = [];
  for (let ix = 0; ix < PLATE_FW; ix++)
    reachedAlong(shown, ix, PLATE_FW, FLOOR_ROW, (i) => {
      if (across[i]) both.push(i);
    });
  for (const i of both) shown[i] = 1;
}

export function cutStrip(
  depth: Depth,
  pixels: Uint32Array,
  behind: Uint32Array,
  layers: Uint8Array,
  solid = false,
): Strip {
  const own = LAYERS_AT[depth];
  const shown = new Uint8Array(PLATE_FN);
  for (let i = 0; i < FLOOR_ROW * PLATE_FW; i++) if (pixels[i] !== behind[i]) shown[i] = 1;
  if (depth === DEPTH.floor) shown.fill(1, FLOOR_ROW * PLATE_FW);
  for (let iy = 1; iy < FLOOR_ROW; iy++)
    for (let ix = 1; ix < PLATE_FW - 1; ix++) {
      const i = iy * PLATE_FW + ix;
      if (shown[i] || shown[i - 1] !== shown[i + 1]) continue;
      const layer = layers[((iy / RES) | 0) * PLATE_W + ((ix / RES) | 0)] & LAYER_MASK;
      if (own.includes(layer) && shown[i - 1] + shown[i - PLATE_FW] > 0) shown[i] = 1;
    }
  if (solid) closeGaps(shown);
  return { depth, pixels, ...findRuns((i) => shown[i] === 1) };
}
