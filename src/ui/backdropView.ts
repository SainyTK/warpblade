import { DEPTH } from "../constants/depth";
import { H, W } from "../constants/stage";
import { paintBackdrop, scrollBackdrop } from "../scene/backdrop";
import { scene } from "../scene/scenery";
import { scrollPixels } from "../scene/world";
import type { StageLayout } from "../types/layout";
import { byId } from "./dom";

const canvas = byId<HTMLCanvasElement>("backdrop");
const ctx = canvas.getContext("2d");

interface Laid {
  image: ImageData;
  left: number;
  top: number;
}

let laid: Laid | null = null;
let shownAt = Number.NaN;

export function layBackdrop({ cols, rows, artLeft, artTop }: StageLayout): void {
  if (!ctx) return;
  canvas.width = cols;
  canvas.height = rows;
  const image = ctx.createImageData(cols, rows);
  paintBackdrop(image, artLeft, artTop);
  ctx.putImageData(image, 0, 0);
  laid = { image, left: artLeft, top: artTop };
  shownAt = Number.NaN;
}

/** keep the world around the stage in step with the scene inside it */
export function followScene(): void {
  if (!ctx || !laid || scene().arena) return;
  const { image, left, top } = laid;
  if (image.width <= W && image.height <= H) return;
  const at = scrollPixels(DEPTH.floor);
  if (at === shownAt) return;
  shownAt = at;
  scrollBackdrop(image, left, top);
  ctx.putImageData(image, 0, 0);
}
