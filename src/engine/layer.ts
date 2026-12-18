import { FN, FW, H, N, RES, W } from "../constants/stage";
import { color, lightB, lightG, lightR } from "./frame";

const heldColor = new Uint32Array(FN);
const heldR = new Float32Array(N);
const heldG = new Float32Array(N);
const heldB = new Float32Array(N);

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

export function markLayerChanges(mask: Uint8Array, spread: number): void {
  for (let i = 0; i < FN; i++) {
    if (color[i] === heldColor[i]) continue;
    const at = artIndex(i);
    const ax = at % W;
    const ay = (at / W) | 0;
    const x0 = Math.max(0, ax - spread);
    const x1 = Math.min(W - 1, ax + spread);
    for (let y = Math.max(0, ay - spread), last = Math.min(H - 1, ay + spread); y <= last; y++) {
      mask.fill(1, y * W + x0, y * W + x1 + 1);
    }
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
