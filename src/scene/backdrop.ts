import { PLATE_FW, PLATE_W } from "../constants/depth";
import { H, RES, W } from "../constants/stage";
import { bayerAt } from "../engine/frame";
import type { Color } from "../types/color";
import { cb, cg, cr, mix, rgb, scale } from "../utils/color";
import { clamp, smooth } from "../utils/math";
import { wrapPlateX } from "../utils/plateWrap";
import { paletteAt } from "./eras/sceneDef";
import { LAYER, LAYER_MASK } from "./plate";
import { scene, shownWorld } from "./scenery";
import { floorToneAt } from "./stoneTone";
import { groundAt } from "./terrain";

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
      const c = plate[y * PLATE_FW + wrapPlateX(x) * RES];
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
    const x = wrapPlateX(wx);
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
