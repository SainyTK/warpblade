import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, Texture, type WebGLRenderer } from "three";
import { loadBitmap } from "../../services/images";
import type { VfxBook } from "../../types/stageView";
import sheet from "../art/vfx.json";
import atlasUrl from "../art/vfx.webp?url";

export interface BookMeta {
  w: number;
  h: number;
  pivotX: number;
  pivotY: number;
  frames: readonly (readonly number[])[];
}

interface AtlasSheet {
  width: number;
  height: number;
  steps: { edge: number; mid: number; light: number; core: number };
  books: Readonly<Record<VfxBook, BookMeta>>;
}

export const ATLAS: AtlasSheet = sheet as AtlasSheet;

export function loadAtlas(renderer: WebGLRenderer): Texture {
  const texture = new Texture();
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = true;
  texture.flipY = false;
  texture.colorSpace = NoColorSpace;
  loadBitmap(atlasUrl)
    .then((image) => {
      texture.image = image;
      texture.needsUpdate = true;
      renderer.initTexture(texture);
    })
    .catch(() => undefined);
  return texture;
}
