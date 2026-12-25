import type { FormId } from "../../types/heroSheet";
import type { PortraitCrop } from "../../types/portrait";
import { pixelPortrait } from "./pixelPortrait";

export function showPortrait(
  img: HTMLImageElement,
  hero: string,
  form: FormId,
  crop: PortraitCrop,
  pixels: number,
): void {
  const key = [hero, form].join();
  img.dataset.portrait = key;
  pixelPortrait(hero, form, crop, pixels)
    .then((url) => {
      if (url && img.dataset.portrait === key) img.src = url;
    })
    .catch((error: unknown) => console.warn("A hero portrait could not load", error));
}
