import { NearestFilter, NoColorSpace, Texture, type WebGLRenderer } from "three";
import { loadDyed } from "../../services/images";
import type { HeroSheet, SheetFrame } from "../../types/heroSheet";
import type { MasterDye } from "../../types/masterDye";

const IMAGES = import.meta.glob<string>("/src/heroes/*/art/*.webp", { eager: true, query: "?url", import: "default" });
const FRAMES = import.meta.glob<HeroSheet>("/src/heroes/*/art/*.json", { import: "default" });

export interface LoadedSheet {
  texture: Texture;
  width: number;
  height: number;
  frames: Readonly<Record<string, SheetFrame>>;
}

export interface Sheets {
  /** load a sheet in its own colours or a dye; asked again with another dye, it loads again and takes the old one's place */
  load(id: string, dye: MasterDye | null): Promise<void>;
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
  const loading = new Map<string, { dye: MasterDye | null; done: Promise<void> }>();
  const fetchSheet = async (id: string, dye: MasterDye | null): Promise<void> => {
    const url = IMAGES[pathOf(id, "webp")];
    const frames = FRAMES[pathOf(id, "json")];
    if (!url || !frames) {
      throw new Error(`No hero sheet ${id}`);
    }
    const [image, sheet] = await Promise.all([loadDyed(url, dye), frames()]);
    const texture = sheetTexture(image);
    renderer.initTexture(texture);
    loaded.get(id)?.texture.dispose();
    loaded.set(id, { texture, width: image.width, height: image.height, frames: sheet.frames });
  };
  return {
    load(id, dye) {
      const job = loading.get(id);
      if (job && job.dye === dye) {
        return job.done;
      }
      const done = fetchSheet(id, dye);
      loading.set(id, { dye, done });
      done.catch(() => loading.delete(id));
      return done;
    },
    ready: (id) => loaded.has(id),
    get: (id) => loaded.get(id),
  };
}
