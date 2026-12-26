import { DEPTH, PLATE_FN, PLATE_FW, PLATE_W } from "../../constants/depth";
import { GROUND, RES } from "../../constants/stage";
import type { PaintedPixels } from "../../types/paintedScene";
import type { WorldLayers } from "../../types/worldLayers";
import { buildBackground } from "../background";
import type { SceneDef } from "../eras/sceneDef";
import { LAYER, LAYER_MASK } from "../plate";
import { fullStrip, sheetStrip } from "./cut";
import { findRuns } from "./runs";
import { tinted } from "./tinted";

const FLOOR_FROM = GROUND * RES * PLATE_FW;

function flatten(art: PaintedPixels): Uint32Array {
  const plate = art.sky.slice();
  for (const layer of [art.far, art.mid, art.near]) {
    for (let i = 0; i < FLOOR_FROM; i++) {
      if (layer[i]) {
        plate[i] = layer[i];
      }
    }
  }
  return plate;
}

const artPixelOf = (i: number): number => {
  const ix = i % PLATE_FW;
  const iy = (i - ix) / PLATE_FW;
  return ((iy / RES) | 0) * PLATE_W + ((ix / RES) | 0);
};

interface Floor {
  plate: Uint32Array;
  layers: Uint8Array;
  shown: Uint8Array;
}

function floorOver(def: SceneDef, k: number, art: PaintedPixels): Floor {
  const drawn = buildBackground(def, k, false, DEPTH.floor);
  const plate = flatten(art);
  const shown = new Uint8Array(PLATE_FN);
  for (let i = 0; i < PLATE_FN; i++) {
    const own = (drawn.layers[artPixelOf(i)] & LAYER_MASK) === LAYER.ground;
    if (i >= FLOOR_FROM || own) {
      plate[i] = drawn.plate[i];
      shown[i] = 1;
    }
  }
  return { plate, layers: drawn.layers, shown };
}

export const paintedPlate = (def: SceneDef, k: number, art: PaintedPixels): Uint32Array =>
  tinted(floorOver(def, k, art).plate, def, k);

export function* buildPaintedWorld(def: SceneDef, k: number, art: PaintedPixels): Generator<void, WorldLayers> {
  const sky = fullStrip(DEPTH.sky, tinted(art.sky, def, k));
  yield;
  const far = sheetStrip(DEPTH.far, tinted(art.far, def, k));
  yield;
  const mid = sheetStrip(DEPTH.mid, tinted(art.mid, def, k));
  yield;
  const near = sheetStrip(DEPTH.near, tinted(art.near, def, k));
  yield;
  const floor = floorOver(def, k, art);
  yield;
  const plate = tinted(floor.plate, def, k);
  const strip = { depth: DEPTH.floor, pixels: plate, ...findRuns((i) => floor.shown[i] === 1) };
  return { strips: [sky, far, mid, near, strip], front: null, plate, layers: floor.layers };
}
