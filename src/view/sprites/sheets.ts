import { NearestFilter, NoColorSpace, Texture, type WebGLRenderer } from "three";
import { loadBitmap } from "../../services/images";
import type { HeroSheet, SheetFrame } from "../../types/heroSheet";

const IMAGES = import.meta.glob<string>("/src/heroes/*/art/*.webp", { eager: true, query: "?url", import: "default" });
const FRAMES = import.meta.glob<HeroSheet>("/src/heroes/*/art/*.json", { import: "default" });

export interface LoadedSheet {
  texture: Texture;
  width: number;
  height: number;
  frames: Readonly<Record<string, SheetFrame>>;
}

export interface Sheets {
  load(id: string): Promise<void>;
  ready(id: string): boolean;
  get(id: string): LoadedSheet | undefined;
}

const pathOf = (id: string, ext: string): string => `/src/heroes/${id.replace("/", "/art/")}.${ext}`;

function sheetTexture(image: ImageBitmap): Texture {
  const texture = new Texture(image);
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;
  texture.flipY = false;
  texture.colorSpace = NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createSheets(renderer: WebGLRenderer): Sheets {
  const loaded = new Map<string, LoadedSheet>();
  const loading = new Map<string, Promise<void>>();
  const fetchSheet = async (id: string): Promise<void> => {
    const url = IMAGES[pathOf(id, "webp")];
    const frames = FRAMES[pathOf(id, "json")];
    if (!url || !frames) {
      throw new Error(`No hero sheet ${id}`);
    }
    const [image, sheet] = await Promise.all([loadBitmap(url), frames()]);
    const texture = sheetTexture(image);
    renderer.initTexture(texture);
    loaded.set(id, { texture, width: image.width, height: image.height, frames: sheet.frames });
  };
  return {
    load(id) {
      let job = loading.get(id);
      if (!job) {
        job = fetchSheet(id);
        loading.set(id, job);
        job.catch(() => loading.delete(id));
      }
      return job;
    },
    ready: (id) => loaded.has(id),
    get: (id) => loaded.get(id),
  };
}
