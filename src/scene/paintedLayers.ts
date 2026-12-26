import { PLATE_FN, PLATE_FW } from "../constants/depth";
import { FH } from "../constants/stage";
import { loadBitmap } from "../services/images";
import type { PaintedPixels, PaintedUrls } from "../types/paintedScene";

const OPAQUE = 128;
const NEAR_BLACK = 0x010101;

const loading = new Map<PaintedUrls, Promise<void>>();
const ready = new Map<PaintedUrls, PaintedPixels>();

async function platePixels(url: string): Promise<Uint32Array> {
  const image = await loadBitmap(url);
  const canvas = document.createElement("canvas");
  canvas.width = PLATE_FW;
  canvas.height = FH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const out = new Uint32Array(PLATE_FN);
  if (!ctx) {
    return out;
  }
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, PLATE_FW, FH);
  for (let i = 0; i < PLATE_FN; i++) {
    if (data[i * 4 + 3] >= OPAQUE) {
      out[i] = (data[i * 4] << 16) | (data[i * 4 + 1] << 8) | data[i * 4 + 2] || NEAR_BLACK;
    }
  }
  return out;
}

async function load(urls: PaintedUrls): Promise<void> {
  const [sky, far, mid, near] = await Promise.all([urls.sky, urls.far, urls.mid, urls.near].map(platePixels));
  ready.set(urls, { sky, far, mid, near });
}

export function loadPainted(urls: PaintedUrls): Promise<void> {
  const known = loading.get(urls);
  if (known) {
    return known;
  }
  const next = load(urls).catch((error: unknown) => {
    loading.delete(urls);
    console.warn("A painted backdrop could not be loaded", error);
  });
  loading.set(urls, next);
  return next;
}

export const paintedPixels = (urls: PaintedUrls | undefined): PaintedPixels | null => (urls && ready.get(urls)) ?? null;
