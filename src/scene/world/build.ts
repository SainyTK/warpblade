import { DEPTH, type Depth, FOREGROUND, PLATE_FN, PLATE_FW, PLATE_N, PLATE_W } from "../../constants/depth";
import { GROUND, RES } from "../../constants/stage";
import type { FrontStrip, Strip, WorldLayers } from "../../types/worldLayers";
import { buildBackground, detailStream } from "../background";
import type { SceneDef } from "../eras/sceneDef";
import { paintedPixels } from "../paintedLayers";
import { LAYER } from "../plate";
import { PlatePaint } from "../platePaint";
import { cutStrip, fullStrip, sheetStrip } from "./cut";
import { buildPaintedWorld } from "./painted";
import { findRuns } from "./runs";
import { tinted } from "./tinted";

const SOLID = 255;
const EDGE = 150;

interface Picture {
  plate: Uint32Array;
  layers: Uint8Array;
}

const SOLID_LAYERS = new Uint8Array(PLATE_N).fill(LAYER.sky).fill(LAYER.ground, GROUND * PLATE_W);

function paintOver(def: SceneDef, k: number, depth: Depth, behind: Uint32Array | null): Picture {
  const plate = behind?.slice() ?? new Uint32Array(PLATE_FN);
  def.detail?.(new PlatePaint(plate, SOLID_LAYERS, false, depth), detailStream, k);
  return { plate, layers: SOLID_LAYERS };
}

const paintUpTo = (def: SceneDef, k: number, arena: boolean, depth: Depth, behind: Uint32Array | null): Picture =>
  def.solid ? paintOver(def, k, depth, behind) : buildBackground(def, k, arena, depth);

const blankSheet = (): PlatePaint => new PlatePaint(new Uint32Array(PLATE_FN), new Uint8Array(PLATE_N), false);

function nearStrip(def: SceneDef, k: number): Strip | null {
  if (!def.near) return null;
  const sheet = blankSheet();
  def.near(sheet, k);
  return sheetStrip(DEPTH.near, tinted(sheet.plate, def, k));
}

function softened(pixels: Uint32Array): FrontStrip {
  const cover = new Uint8Array(PLATE_FN);
  for (let i = PLATE_FW; i < PLATE_FN - PLATE_FW; i++) {
    if (!pixels[i]) continue;
    const open = !pixels[i - 1] || !pixels[i + 1] || !pixels[i - PLATE_FW] || !pixels[i + PLATE_FW];
    cover[i] = open ? EDGE : SOLID;
  }
  return { pixels, cover, ...findRuns((i) => cover[i] > 0) };
}

function frontStrip(def: SceneDef, k: number): FrontStrip | null {
  if (!def.front) return null;
  const sheet = blankSheet();
  def.front(sheet, k);
  sheet.plate.fill(0, FOREGROUND.bandTop * RES * PLATE_FW, FOREGROUND.bandBottom * RES * PLATE_FW);
  return softened(sheet.plate);
}

export function* buildWorld(def: SceneDef, k: number, arena: boolean): Generator<void, WorldLayers> {
  const art = arena ? null : paintedPixels(def.painted);
  if (art) return { ...(yield* buildPaintedWorld(def, k, art)), front: frontStrip(def, k) };
  const sky = paintUpTo(def, k, arena, DEPTH.sky, null);
  yield;
  const skyStrip = fullStrip(DEPTH.sky, tinted(sky.plate, def, k));
  const far = paintUpTo(def, k, arena, DEPTH.far, sky.plate);
  yield;
  const farStrip = cutStrip(DEPTH.far, far.plate, sky.plate, far.layers, def.solid);
  farStrip.pixels = tinted(far.plate, def, k);
  yield;
  const mid = paintUpTo(def, k, arena, DEPTH.mid, far.plate);
  yield;
  const midStrip = cutStrip(DEPTH.mid, mid.plate, far.plate, mid.layers, def.solid);
  midStrip.pixels = tinted(mid.plate, def, k);
  yield;
  const near = arena ? null : nearStrip(def, k);
  const front = arena ? null : frontStrip(def, k);
  yield;
  const floor = paintUpTo(def, k, arena, DEPTH.floor, mid.plate);
  yield;
  const floorStrip = cutStrip(DEPTH.floor, floor.plate, mid.plate, floor.layers, def.solid);
  floorStrip.pixels = tinted(floor.plate, def, k);
  const strips = [skyStrip, farStrip, midStrip, near, floorStrip];
  return { strips, front, plate: floorStrip.pixels, layers: floor.layers };
}
