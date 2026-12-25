import { DEPTH, FOREGROUND, PLATE_FN, PLATE_FW, PLATE_N } from "../../constants/depth";
import { RES } from "../../constants/stage";
import type { FrontStrip, Strip, WorldLayers } from "../../types/worldLayers";
import { buildBackground } from "../background";
import { tintForDanger } from "../danger";
import type { SceneDef } from "../eras/sceneDef";
import { PlatePaint } from "../platePaint";
import { cutStrip, fullStrip, sheetStrip } from "./cut";
import { findRuns } from "./runs";

const SOLID = 255;
const EDGE = 150;

const blankSheet = (): PlatePaint => new PlatePaint(new Uint32Array(PLATE_FN), new Uint8Array(PLATE_N), false);

function nearStrip(def: SceneDef, k: number): Strip | null {
  if (!def.near) return null;
  const sheet = blankSheet();
  def.near(sheet, k);
  if (def.danger && k > 0) tintForDanger(sheet.plate, def.danger, k);
  return sheetStrip(DEPTH.near, sheet.plate);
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
  const sky = buildBackground(def, k, arena, DEPTH.sky);
  const skyStrip = fullStrip(DEPTH.sky, sky.plate);
  yield;
  const far = buildBackground(def, k, arena, DEPTH.far);
  const farStrip = cutStrip(DEPTH.far, far.plate, sky.plate, far.layers, def.solid);
  yield;
  const mid = buildBackground(def, k, arena, DEPTH.mid);
  const midStrip = cutStrip(DEPTH.mid, mid.plate, far.plate, mid.layers, def.solid);
  yield;
  const near = arena ? null : nearStrip(def, k);
  const front = arena ? null : frontStrip(def, k);
  yield;
  const floor = buildBackground(def, k, arena, DEPTH.floor);
  const floorStrip = cutStrip(DEPTH.floor, floor.plate, mid.plate, floor.layers);
  return { strips: [skyStrip, farStrip, midStrip, near, floorStrip], front, plate: floor.plate, layers: floor.layers };
}
