import { ATLAS_SIZE } from "../constants/heroAtlas";
import type { AtlasRepaint } from "../types/heroAtlas";
import { decodeArtImage } from "./image";
import { createHeroSprite } from "./sprite";
import type { GeneratedHeroArt, SpriteProfile } from "./types";

const atlases = import.meta.glob<string>("./assets/*/atlas.png", { eager: true, query: "?url", import: "default" });
const equipment = import.meta.glob<string>("./assets/*/offhand.png", { eager: true, query: "?url", import: "default" });
const profiles = import.meta.glob<SpriteProfile>("./assets/*/profile.json", { eager: true, import: "default" });
const loads = new Map<string, Promise<GeneratedHeroArt | undefined>>();

export interface RepaintedArt {
  base: string;
  repaint: AtlasRepaint;
}

function checkProfile(id: string, profile: SpriteProfile): void {
  const { weaponGrip, weaponTipY } = profile;
  if (!weaponGrip.every(Number.isFinite) || !Number.isFinite(weaponTipY) || weaponTipY <= weaponGrip[1]) {
    throw new Error(`Invalid weapon art profile: ${id}`);
  }
}

const hasArt = (id: string): boolean => `./assets/${id}/atlas.png` in atlases;

function repainted(image: HTMLImageElement, repaint: AtlasRepaint): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Repainted hero art needs a 2D context");
  }
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  repaint(pixels);
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

async function load(id: string, from?: RepaintedArt): Promise<GeneratedHeroArt | undefined> {
  const source = !hasArt(id) && from ? from.base : id;
  const root = `./assets/${source}`;
  const atlas = atlases[`${root}/atlas.png`];
  const profile = profiles[`${root}/profile.json`];
  if (!atlas || !profile) {
    return undefined;
  }
  checkProfile(source, profile);
  const offhand = equipment[`${root}/offhand.png`];
  const [image, item] = await Promise.all([decodeArtImage(atlas), offhand ? decodeArtImage(offhand) : undefined]);
  if (image.naturalWidth !== ATLAS_SIZE[0] || image.naturalHeight !== ATLAS_SIZE[1]) {
    throw new Error(`Unexpected atlas dimensions: ${source}`);
  }
  const sheet = source === id || !from ? image : repainted(image, from.repaint);
  return createHeroSprite(sheet, profile, item);
}

export function loadGeneratedHeroArt(id: string, from?: RepaintedArt): Promise<GeneratedHeroArt | undefined> {
  const existing = loads.get(id);
  if (existing) {
    return existing;
  }
  const pending = load(id, from).catch((error: unknown) => {
    loads.delete(id);
    throw error;
  });
  loads.set(id, pending);
  return pending;
}
