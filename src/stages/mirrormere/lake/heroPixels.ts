import { loadDyed } from "../../../services/images";
import { masterDye } from "../../../store/mastery";
import type { HeroSheet, SheetFrame } from "../../../types/heroSheet";
import type { MasterDye } from "../../../types/masterDye";
import type { SpriteView } from "../../../types/stageView";

const IMAGES = import.meta.glob<string>("/src/heroes/*/art/*.webp", { eager: true, query: "?url", import: "default" });
const FRAMES = import.meta.glob<HeroSheet>("/src/heroes/*/art/*.json", { import: "default" });
const FALLBACK = "idle1";

interface HeroPixels {
  width: number;
  data: Uint8ClampedArray;
  frames: Readonly<Record<string, SheetFrame>>;
}

interface Loading {
  dye: MasterDye | null;
  pixels: HeroPixels | null;
}

const sheets = new Map<string, Loading>();

const pathOf = (sheet: string, ext: string): string => `/src/heroes/${sheet.replace("/", "/art/")}.${ext}`;

async function load(sheet: string, into: Loading): Promise<void> {
  const url = IMAGES[pathOf(sheet, "webp")];
  const frames = FRAMES[pathOf(sheet, "json")];
  if (!url || !frames) {
    return;
  }
  const [image, { frames: found }] = await Promise.all([loadDyed(url, into.dye), frames()]);
  const ctx = new OffscreenCanvas(image.width, image.height).getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return;
  }
  ctx.drawImage(image, 0, 0);
  into.pixels = { width: image.width, data: ctx.getImageData(0, 0, image.width, image.height).data, frames: found };
}

function pixelsOf(sheet: string): HeroPixels | null {
  const [hero, form] = sheet.split("/");
  const dye = masterDye(hero, form);
  const known = sheets.get(sheet);
  if (known && known.dye === dye) {
    return known.pixels;
  }
  const next: Loading = { dye, pixels: null };
  sheets.set(sheet, next);
  load(sheet, next).catch((error: unknown) => console.warn(`The reflection of ${sheet} could not be loaded`, error));
  return null;
}

export interface HeroFrame {
  pixels: HeroPixels;
  frame: SheetFrame;
}

export function frameOf(view: SpriteView): HeroFrame | null {
  const pixels = pixelsOf(view.sheet);
  const frame = pixels?.frames[view.frame] ?? pixels?.frames[view.instead ?? ""] ?? pixels?.frames[FALLBACK];
  return pixels && frame ? { pixels, frame } : null;
}
