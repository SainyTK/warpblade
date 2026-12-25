import { PORTRAIT_COLOR_STEP, PORTRAIT_CROPS, PORTRAIT_OPAQUE } from "../../constants/portrait";
import { loadGeneratedHeroPortrait } from "../../generatedHeroArt";
import { loadBitmap } from "../../services/images";
import type { PortraitCrop } from "../../types/portrait";

const drawn = new Map<string, Promise<string | undefined>>();

function pixelate(pixels: ImageData): void {
  const { data } = pixels;
  for (let i = 0; i < data.length; i++) {
    const alpha = i % 4 === 3;
    if (alpha) data[i] = data[i] >= PORTRAIT_OPAQUE ? 255 : 0;
    else data[i] = Math.round(data[i] / PORTRAIT_COLOR_STEP) * PORTRAIT_COLOR_STEP;
  }
}

async function draw(url: string, crop: PortraitCrop, pixels: number): Promise<string | undefined> {
  const image = await loadBitmap(url);
  const canvas = document.createElement("canvas");
  canvas.width = pixels;
  canvas.height = pixels;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return undefined;
  const { x, y, size } = PORTRAIT_CROPS[crop];
  const side = image.width;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, x * side, y * side, size * side, size * side, 0, 0, pixels, pixels);
  const small = ctx.getImageData(0, 0, pixels, pixels);
  pixelate(small);
  ctx.putImageData(small, 0, 0);
  return canvas.toDataURL();
}

async function load(hero: string, job: string | null, crop: PortraitCrop, pixels: number): Promise<string | undefined> {
  const own = job ? await loadGeneratedHeroPortrait(`${hero}-${job}`) : undefined;
  const url = own ?? (await loadGeneratedHeroPortrait(hero));
  return url ? draw(url, crop, pixels) : undefined;
}

export function pixelPortrait(
  hero: string,
  job: string | null,
  crop: PortraitCrop,
  pixels: number,
): Promise<string | undefined> {
  const key = [hero, job, crop, pixels].join();
  const hit = drawn.get(key);
  if (hit) return hit;
  const pending = load(hero, job, crop, pixels);
  drawn.set(key, pending);
  return pending;
}
