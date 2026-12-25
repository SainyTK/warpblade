import type { PortraitCrop } from "../../types/portrait";
import { pixelPortrait } from "./pixelPortrait";

export function showPortrait(
  img: HTMLImageElement,
  hero: string,
  job: string | null,
  crop: PortraitCrop,
  pixels: number,
): void {
  const key = [hero, job].join();
  img.dataset.portrait = key;
  pixelPortrait(hero, job, crop, pixels)
    .then((url) => {
      if (url && img.dataset.portrait === key) img.src = url;
    })
    .catch((error: unknown) => console.warn("A hero portrait could not load", error));
}
