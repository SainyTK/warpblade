import { DEPTH, PLATE_FN, PLATE_FW, PLATE_W, WRAPPING_DEPTHS } from "../constants/depth";
import { FH, H, RES, W } from "../constants/stage";
import { bayerAt } from "../engine/frame";
import type { Color } from "../types/color";
import type { Strip, WorldLayers } from "../types/worldLayers";
import { cb, cg, cr, mix, rgb, scale } from "../utils/color";
import { clamp, smooth } from "../utils/math";
import { foldPlatePixel, foldPlateX, wrapPlatePixel, wrapPlateX } from "../utils/plateWrap";
import { paletteAt } from "./eras/sceneDef";
import { LAYER, LAYER_MASK } from "./plate";
import { scene, shownWorld } from "./scenery";
import { floorToneAt } from "./stoneTone";
import { groundAt } from "./terrain";
import { scrollPixels } from "./world";

/** the world beyond the stage darkens to this much of its light over FADE art pixels, so the edge of play reads without a frame */
const DIM = 0.55;
const FADE = 48;
/** below the stage the stone fades into the night over this many art pixels */
const DEPTH_FADE = 96;
const JOIN_SPAN = 2;
const JOIN_ROWS = 4;
const RISE = 24;
const SKY_RISE = 72;
const TOP_BLUR = 48;
/** a slab or brazier past the edge of the stage would look like somewhere to stand, so what is this far above it shows in its place */
const SLAB_SKIP = 14;

function meanOfTopRows(plate: Uint32Array, x0: number, x1: number, rows: number): Color {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let y = 0; y < rows * RES; y++)
    for (let x = x0; x <= x1; x++) {
      const c = plate[y * PLATE_FW + foldPlateX(x) * RES];
      r += cr(c);
      g += cg(c);
      b += cb(c);
      n++;
    }
  return rgb(r / n, g / n, b / n);
}

function topRowsPerColumn(plate: Uint32Array, span: number, rows: number): Color[] {
  return Array.from({ length: PLATE_W }, (_, x) => meanOfTopRows(plate, x - span, x + span, rows));
}

/**
 * The current era's scene continued past the stage on every side, as RGBA bytes: the wide plate carried on to
 * the left and right without its slabs and braziers, its top row carried upward, and the floor carried down into the dark.
 * The stage's top left corner sits at (left, top) of the backdrop; the stage area itself is left dark, the game covers it.
 */
export function paintBackdrop(out: ImageData, left: number, top: number): void {
  const { width, height, data } = out;
  const { def, k } = scene();
  const { plate, layers } = shownWorld().world;
  const P = paletteAt(def, k);
  const join = topRowsPerColumn(plate, JOIN_SPAN, JOIN_ROWS);
  const above = topRowsPerColumn(plate, TOP_BLUR, 1);
  const standing = (x: number, y: number): boolean => {
    const layer = layers[y * PLATE_W + x] & LAYER_MASK;
    return layer === LAYER.slab || layer === LAYER.prop;
  };
  const worldAt = (wx: number, wy: number): Color => {
    const x = foldPlateX(wx);
    if (wy < 0) {
      const sky = mix(above[x], P.sky[0], smooth(0, SKY_RISE, -wy));
      return mix(join[x], sky, smooth(0, RISE, -wy));
    }
    if (wy >= H) {
      const fade = clamp((wy - H) / DEPTH_FADE);
      return fade > bayerAt(wx, wy) ? P.sky[0] : scale((def.ground ?? groundAt)(wx, wy, P), floorToneAt(wx, wy));
    }
    let y = wy;
    while (y >= SLAB_SKIP && standing(x, y)) y -= SLAB_SKIP;
    return plate[y * RES * PLATE_FW + x * RES];
  };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const wx = x - left;
      const wy = y - top;
      const out = Math.hypot(Math.max(0, -wx, wx - W + 1), Math.max(0, -wy, wy - H + 1));
      const c = out === 0 ? P.sky[0] : scale(worldAt(wx, wy), 1 - (1 - DIM) * clamp(out / FADE));
      const j = (y * width + x) * 4;
      data[j] = cr(c);
      data[j + 1] = cg(c);
      data[j + 2] = cb(c);
      data[j + 3] = 255;
    }
}

const NEAR_TO_FAR = [DEPTH.floor, DEPTH.near, DEPTH.mid, DEPTH.far, DEPTH.sky] as const;
const covers = new WeakMap<Strip, Uint8Array>();

function coverOf(strip: Strip): Uint8Array {
  const known = covers.get(strip);
  if (known) return known;
  const cover = new Uint8Array(PLATE_FN);
  for (let row = 0; row < FH; row++)
    for (let r = strip.rowStart[row]; r < strip.rowStart[row + 1]; r += 2)
      cover.fill(1, row * PLATE_FW + strip.runs[r], row * PLATE_FW + strip.runs[r + 1]);
  covers.set(strip, cover);
  return cover;
}

interface Sheet {
  pixels: Uint32Array;
  cover: Uint8Array;
  wraps: boolean;
  scroll: number;
}

const sheets = (world: WorldLayers): Sheet[] =>
  NEAR_TO_FAR.flatMap((depth) => {
    const strip = world.strips[depth];
    if (!strip) return [];
    return {
      pixels: strip.pixels,
      cover: coverOf(strip),
      wraps: WRAPPING_DEPTHS.has(depth),
      scroll: scrollPixels(depth),
    };
  });

function paintColumn(column: Uint32Array, from: readonly Sheet[], wx: number, rows: number): void {
  column.fill(0);
  for (const { pixels, cover, wraps, scroll } of from) {
    const at = scroll + wx * RES;
    const ix = wraps ? wrapPlatePixel(at) : foldPlatePixel(at);
    for (let y = 0, i = ix; y < rows; y++, i += RES * PLATE_FW) if (column[y] === 0 && cover[i]) column[y] = pixels[i];
  }
}

interface Surroundings {
  world: WorldLayers;
  width: number;
  height: number;
  above: Color[];
  below: Uint32Array;
  light: Uint16Array;
}

const FULL_LIGHT = 256;
const column = new Uint32Array(H);
let around: Surroundings | null = null;

function lightAround(width: number, height: number, left: number, top: number): Uint16Array {
  const light = new Uint16Array(width * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const wx = x - left;
      const wy = y - top;
      const out = Math.hypot(Math.max(0, -wx, wx - W + 1), Math.max(0, -wy, wy - H + 1));
      light[y * width + x] = Math.round(FULL_LIGHT * (1 - (1 - DIM) * clamp(out / FADE)));
    }
  return light;
}

function groundBelow(rows: number, sky: Color): Uint32Array {
  const { def, k } = scene();
  const P = paletteAt(def, k);
  const ground = def.ground ?? groundAt;
  const below = new Uint32Array(PLATE_W * rows);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < PLATE_W; x++) {
      const buried = clamp(y / DEPTH_FADE) > bayerAt(x, H + y);
      below[y * PLATE_W + x] = buried ? sky : scale(ground(x, H + y, P), floorToneAt(x, H + y));
    }
  return below;
}

function surroundings(width: number, height: number, left: number, top: number, sky: Color): Surroundings {
  const { world } = shownWorld();
  if (around?.world === world && around.width === width && around.height === height) return around;
  const rows = Math.min(DEPTH_FADE, Math.max(0, height - top - H));
  around = {
    world,
    width,
    height,
    above: topRowsPerColumn(world.plate, TOP_BLUR, 1),
    below: groundBelow(rows, sky),
    light: lightAround(width, height, left, top),
  };
  return around;
}

function joinRow(from: readonly Sheet[], width: number, left: number): Color[] {
  const row = Array.from({ length: width }, (_, x) => {
    paintColumn(column, from, x - left, 1);
    return column[0];
  });
  return row.map((_, x) => {
    const near = row.slice(Math.max(0, x - JOIN_SPAN), x + JOIN_SPAN + 1);
    const mean = (part: (c: Color) => number): number => near.reduce((sum, c) => sum + part(c), 0) / near.length;
    return rgb(mean(cr), mean(cg), mean(cb));
  });
}

/** what surrounds the stage, moved along with the layers inside it; the still sky higher up is left as it was painted */
export function scrollBackdrop(out: ImageData, left: number, top: number): void {
  const { width, height, data } = out;
  const { def, k } = scene();
  const sky = paletteAt(def, k).sky[0];
  const { world, above, below, light } = surroundings(width, height, left, top, sky);
  const from = sheets(world);
  const put = (i: number, c: Color): void => {
    const lit = light[i];
    const j = i * 4;
    data[j] = (cr(c) * lit) >> 8;
    data[j + 1] = (cg(c) * lit) >> 8;
    data[j + 2] = (cb(c) * lit) >> 8;
  };
  const rise = Math.min(RISE, top);
  if (rise > 0) {
    const join = joinRow(from, width, left);
    for (let up = 1; up <= rise; up++) {
      const high = smooth(0, SKY_RISE, up);
      const joined = smooth(0, RISE, up);
      for (let x = 0; x < width; x++)
        put((top - up) * width + x, mix(join[x], mix(above[foldPlateX(x - left)], sky, high), joined));
    }
  }
  for (let x = 0; x < width; x++) {
    if (x >= left && x < left + W) continue;
    paintColumn(column, from, x - left, H);
    for (let y = 0; y < H; y++) put((top + y) * width + x, column[y]);
  }
  const floor = Math.round(scrollPixels(DEPTH.floor) / RES);
  for (let y = 0; y * PLATE_W < below.length; y++)
    for (let x = 0; x < width; x++) put((top + H + y) * width + x, below[y * PLATE_W + wrapPlateX(x - left + floor)]);
}
