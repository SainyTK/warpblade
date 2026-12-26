import { FN, FW, H, N, RES, W } from "../constants/stage";
import { color, lightB, lightG, lightR } from "./frame";

const heldColor = new Uint32Array(FN);
const heldR = new Float32Array(N);
const heldG = new Float32Array(N);
const heldB = new Float32Array(N);
const touched = new Uint8Array(N);

const artIndex = (i: number): number => ((i / FW / RES) | 0) * W + (((i % FW) / RES) | 0);

export function holdColor(): void {
  heldColor.set(color);
}

export function holdLayer(): void {
  holdColor();
  heldR.set(lightR);
  heldG.set(lightG);
  heldB.set(lightB);
}

interface ArtBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function touchedArt(): ArtBox | null {
  const now = color;
  const held = heldColor;
  const box = { left: W, top: H, right: -1, bottom: -1 };
  for (let i = 0; i < FN; i++) {
    if (now[i] === held[i]) continue;
    const at = artIndex(i);
    if (touched[at]) continue;
    touched[at] = 1;
    const x = at % W;
    const y = (at / W) | 0;
    box.left = Math.min(box.left, x);
    box.right = Math.max(box.right, x);
    box.top = Math.min(box.top, y);
    box.bottom = Math.max(box.bottom, y);
  }
  return box.right < 0 ? null : box;
}

export function markLayerChanges(mask: Uint8Array, spread: number): void {
  const box = touchedArt();
  if (!box) return;
  for (let y = box.top; y <= box.bottom; y++) {
    const first = Math.max(0, y - spread);
    const last = Math.min(H - 1, y + spread);
    for (let x = box.left; x <= box.right; x++) {
      if (!touched[y * W + x]) continue;
      let end = x;
      while (end < box.right && touched[y * W + end + 1]) end++;
      const from = Math.max(0, x - spread);
      const to = Math.min(W - 1, end + spread) + 1;
      for (let row = first; row <= last; row++) mask.fill(1, row * W + from, row * W + to);
      x = end;
    }
    touched.fill(0, y * W + box.left, y * W + box.right + 1);
  }
}

export function fadeLayer(opacity: Float32Array, lightOpacity: Float32Array): number {
  let changed = 0;
  for (let i = 0; i < FN; i++) {
    const now = color[i];
    const under = heldColor[i];
    if (now === under) continue;
    changed++;
    const k = opacity[artIndex(i)];
    if (k >= 1) continue;
    const t = (k * 256) | 0;
    const r = (under >> 16) & 255;
    const g = (under >> 8) & 255;
    const b = under & 255;
    color[i] =
      ((r + (((((now >> 16) & 255) - r) * t) >> 8)) << 16) |
        ((g + (((((now >> 8) & 255) - g) * t) >> 8)) << 8) |
        (b + ((((now & 255) - b) * t) >> 8)) || 0x010101;
  }
  for (let i = 0; i < N; i++) {
    const k = lightOpacity[i];
    if (k >= 1) continue;
    lightR[i] = heldR[i] + (lightR[i] - heldR[i]) * k;
    lightG[i] = heldG[i] + (lightG[i] - heldG[i]) * k;
    lightB[i] = heldB[i] + (lightB[i] - heldB[i]) * k;
  }
  return changed / FN;
}
