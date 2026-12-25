import type { MasterDye } from "../types/masterDye";
import { dyePixels } from "../utils/dyePixels";

/** a picture ready to draw. Unlike `Image.decode`, this also finishes in a tab that is not on screen */
export async function loadBitmap(url: string): Promise<ImageBitmap> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Picture not found: ${url}`);
  }
  return createImageBitmap(await response.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
}

/** a hero picture in its own colours, or in the master colours of its class */
export async function loadDyed(url: string, dye: MasterDye | null): Promise<ImageBitmap> {
  const image = await loadBitmap(url);
  const ctx = dye
    ? new OffscreenCanvas(image.width, image.height).getContext("2d", { willReadFrequently: true })
    : null;
  if (!dye || !ctx) {
    return image;
  }
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, image.width, image.height);
  dyePixels(pixels.data, dye);
  return createImageBitmap(pixels, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
}
