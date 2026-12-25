import { SpriteCanvas } from "../../../engine/sprite";
import type { SpriteImage } from "../../../types/sprite";
import type { IconArt } from "../../../types/touch";
import { hex } from "../../../utils/color";

const OUTLINE = hex("#0a0612");
export const ICON_WHITE = hex("#ffffff");

const cache = new Map<string, SpriteImage>();

/** a button icon's pixel rows (one character per pixel, "." empty) with a dark outline, drawn once and kept under `key` */
export function iconFrom(key: string, art: IconArt): SpriteImage {
  const hit = cache.get(key);
  if (hit) return hit;
  const w = Math.max(...art.rows.map((r) => r.length));
  const canvas = new SpriteCanvas(w + 2, art.rows.length + 2, 0, 0);
  canvas.begin();
  canvas.pixels(art.rows, art.colors, 1, 1);
  canvas.commit(false);
  canvas.outline(OUTLINE);
  const icon = canvas.snapshot();
  cache.set(key, icon);
  return icon;
}
