import { DEPTH, type Depth, PLATE_FN, PLATE_FW, PLATE_W } from "../../constants/depth";
import { FH, GROUND, RES } from "../../constants/stage";
import type { Strip } from "../../types/worldLayers";
import { LAYER, LAYER_MASK } from "../plate";
import { findRuns } from "./runs";

const FLOOR_ROW = GROUND * RES;
const ENCLOSED = 3;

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

export function cutStrip(depth: Depth, pixels: Uint32Array, behind: Uint32Array, layers: Uint8Array): Strip {
  const own = LAYERS_AT[depth];
  const shown = new Uint8Array(PLATE_FN);
  const last = depth === DEPTH.floor ? FH : FLOOR_ROW;
  for (let i = 0; i < last * PLATE_FW; i++) if (pixels[i] !== behind[i]) shown[i] = 1;
  if (depth === DEPTH.floor) shown.fill(1, FLOOR_ROW * PLATE_FW);
  for (let iy = 1; iy < FLOOR_ROW; iy++)
    for (let ix = 1; ix < PLATE_FW - 1; ix++) {
      const i = iy * PLATE_FW + ix;
      if (shown[i]) continue;
      const layer = layers[((iy / RES) | 0) * PLATE_W + ((ix / RES) | 0)] & LAYER_MASK;
      const around = shown[i - 1] + shown[i + 1] + shown[i - PLATE_FW] + shown[i + PLATE_FW];
      if (around >= ENCLOSED || (own.includes(layer) && around > 0 && shown[i - 1] === shown[i + 1])) shown[i] = 1;
    }
  return { depth, pixels, ...findRuns((i) => shown[i] === 1) };
}
