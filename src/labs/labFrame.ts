import { FH, FW } from "../constants/stage";
import { loadBitmap } from "../services/images";
import baseUrl from "./frame/base.webp?url";
import figuresUrl from "./frame/figures.webp?url";
import overlayUrl from "./frame/overlay.webp?url";

export interface LabFrame {
  base: Uint8ClampedArray;
  overlay: Uint8ClampedArray;
}

async function pixels(url: string): Promise<Uint8ClampedArray> {
  const image = await loadBitmap(url);
  const canvas = document.createElement("canvas");
  canvas.width = FW;
  canvas.height = FH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("The lab needs a 2D canvas");
  }
  ctx.drawImage(image, 0, 0);
  return ctx.getImageData(0, 0, FW, FH).data;
}

export async function loadLabFrame(): Promise<LabFrame> {
  const [base, figures, overlay] = await Promise.all([pixels(baseUrl), pixels(figuresUrl), pixels(overlayUrl)]);
  for (let i = 3; i < base.length; i += 4) {
    base[i] = figures[i - 3] > 127 ? 255 : 0;
  }
  return { base, overlay };
}

export const emptyOverlay = (): Uint8ClampedArray => new Uint8ClampedArray(FW * FH * 4);
