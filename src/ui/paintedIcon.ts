import { loadBitmap } from "../services/images";

type Rect = readonly [x: number, y: number, w: number, h: number];

const SHEETS = import.meta.glob<string>("../heroes/*/art/icons.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const RECTS = import.meta.glob<Readonly<Record<string, Rect>>>("../heroes/*/art/icons.json", {
  eager: true,
  import: "default",
});
const cut = new Map<string, Promise<string | undefined>>();

const pathOf = (hero: string, ext: string): string => `../heroes/${hero}/art/icons.${ext}`;

async function cutIcon(url: string, rect: Rect): Promise<string | undefined> {
  const image = await loadBitmap(url);
  const [x, y, w, h] = rect;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")?.drawImage(image, x, y, w, h, 0, 0, w, h);
  return canvas.toDataURL();
}

function iconUrl(hero: string, id: string): Promise<string | undefined> {
  const key = `${hero}/${id}`;
  const hit = cut.get(key);
  if (hit) {
    return hit;
  }
  const url = SHEETS[pathOf(hero, "webp")];
  const rect = RECTS[pathOf(hero, "json")]?.[id];
  const pending = url && rect ? cutIcon(url, rect) : Promise.resolve(undefined);
  cut.set(key, pending);
  return pending;
}

export function showPaintedIcon(img: HTMLImageElement, hero: string, id: string): void {
  iconUrl(hero, id)
    .then((url) => {
      if (url) {
        img.src = url;
        img.classList.add("painted");
      }
    })
    .catch((error: unknown) => console.warn("A technique icon could not load", error));
}
