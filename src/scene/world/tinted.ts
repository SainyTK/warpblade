import { tintForDanger } from "../danger";
import type { SceneDef } from "../eras/sceneDef";

export function tinted(pixels: Uint32Array, def: SceneDef, k: number): Uint32Array {
  if (!def.danger || k <= 0) return pixels;
  const out = pixels.slice();
  tintForDanger(out, def.danger, k);
  return out;
}
