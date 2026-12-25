import { loadBitmap } from "../services/images";
import type { FormId, HeroSheet } from "../types/heroSheet";
import { BASE_FORM } from "../utils/forms";
import { portraitUrl } from "./portrait";

const SHEETS = import.meta.glob<string>("../heroes/*/art/*.webp", { eager: true, query: "?url", import: "default" });
const FRAMES = import.meta.glob<HeroSheet>("../heroes/*/art/*.json", { eager: true, import: "default" });
const FRAME = "idle1";
const cut = new Map<string, Promise<string | undefined>>();

const sheetPath = (hero: string, form: FormId, ext: string): string => `../heroes/${hero}/art/${form}.${ext}`;

function sheetOf(hero: string, form: FormId): { url: string; sheet: HeroSheet } | null {
  const url = SHEETS[sheetPath(hero, form, "webp")];
  const sheet = FRAMES[sheetPath(hero, form, "json")];
  return url && sheet ? { url, sheet } : null;
}

async function cutFrame(url: string, sheet: HeroSheet): Promise<string | undefined> {
  const frame = sheet.frames[FRAME];
  if (!frame) {
    return undefined;
  }
  const image = await loadBitmap(url);
  const canvas = document.createElement("canvas");
  canvas.width = frame.w;
  canvas.height = frame.h;
  canvas.getContext("2d")?.drawImage(image, frame.x, frame.y, frame.w, frame.h, 0, 0, frame.w, frame.h);
  return canvas.toDataURL();
}

function figureUrl(hero: string, form: FormId): Promise<string | undefined> {
  const key = `${hero}/${form}`;
  const hit = cut.get(key);
  if (hit) {
    return hit;
  }
  const found = sheetOf(hero, form) ?? sheetOf(hero, BASE_FORM);
  const pending = found ? cutFrame(found.url, found.sheet) : Promise.resolve(undefined);
  cut.set(key, pending);
  return pending;
}

export function showHeroFigure(img: HTMLImageElement, hero: string, form: FormId): void {
  const key = `${hero}/${form}`;
  img.dataset.figure = key;
  img.classList.remove("figure-portrait");
  figureUrl(hero, form)
    .then((url) => {
      if (img.dataset.figure !== key) {
        return;
      }
      img.src = url ?? portraitUrl(hero, form) ?? "";
      img.classList.toggle("figure-portrait", !url);
    })
    .catch((error: unknown) => console.warn("A hero figure could not load", error));
}
