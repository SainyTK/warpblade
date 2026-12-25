import { FX_CALM as C } from "../constants/calm";
import { H, N, W } from "../constants/stage";
import { projectX, projectY } from "../engine/frame";
import { fadeLayer, holdColor, holdLayer, markLayerChanges } from "../engine/layer";
import { enemyBox } from "../game/enemies/enemy";
import { game } from "../game/state";
import type { Enemy, EnemyState } from "../types/enemy";
import type { SpriteImage } from "../types/sprite";

const CALM_STATES: ReadonlySet<EnemyState> = new Set(["drift", "walk", "recover"]);

const opacity = new Float32Array(N);
const lightOpacity = new Float32Array(N);
const telegraphs = new Uint8Array(N);
const bodies = new Uint8Array(N);
let calmed = 1;
let cover = 0;

function lowerAround(x0: number, y0: number, x1: number, y1: number, k: number, margin: number, frame: number): void {
  const left = Math.max(0, Math.floor(x0 - margin));
  const right = Math.min(W - 1, Math.ceil(x1 + margin));
  const top = Math.max(0, Math.floor(y0 - margin));
  const bottom = Math.min(H - 1, Math.ceil(y1 + margin));
  const rise = frame - k;
  for (let y = top; y <= bottom; y++) {
    const cy = y + 0.5;
    const dy = cy < y0 ? y0 - cy : cy > y1 ? cy - y1 : 0;
    for (let x = left; x <= right; x++) {
      const cx = x + 0.5;
      const dx = cx < x0 ? x0 - cx : cx > x1 ? cx - x1 : 0;
      const reach = Math.hypot(dx, dy) / margin;
      if (reach >= 1) continue;
      const wanted = k + rise * reach;
      const i = y * W + x;
      if (opacity[i] > wanted) opacity[i] = wanted;
    }
  }
}

function threatOpacity(e: Enemy): number {
  if (e.hp <= 0) return 1;
  const calm = e.stun > 0 || e.frozen > 0 || CALM_STATES.has(e.state);
  if (!calm) return C.threatOpacity[e.rank];
  return e.rank === "minion" ? 1 : C.bigFoeOpacity;
}

function veilThreats(frame: number): void {
  for (const e of game.enemies) {
    const k = threatOpacity(e);
    if (k >= frame) continue;
    const [l, t, r, b] = enemyBox(e);
    lowerAround(projectX(l), projectY(t), projectX(r), projectY(b), k, C.threatMargin[e.rank], frame);
  }
}

function veilTelegraphs(): void {
  for (let i = 0; i < N; i++) {
    if (telegraphs[i] && lightOpacity[i] > C.telegraphOpacity) lightOpacity[i] = C.telegraphOpacity;
  }
}

export function keepBodyColors(s: SpriteImage, x: number, y: number, flip: boolean): void {
  const box = s.box ?? { x0: 0, y0: 0, x1: s.w - 1, y1: s.h - 1 };
  const step = Math.max(1, Math.round(s.res));
  const side = flip ? -1 : 1;
  const firstCol = Math.floor(projectX(x) + (side * (box.x0 - s.ox)) / s.res);
  const firstRow = Math.floor(projectY(y) + (box.y0 - s.oy) / s.res);
  for (let j = box.y0, row = firstRow; j <= box.y1 && row < H; j += step, row++) {
    if (row < 0) continue;
    const from = j * s.w;
    const into = row * W;
    for (let i = box.x0, col = firstCol; i <= box.x1; i += step, col += side) {
      if (col >= 0 && col < W && s.d[from + i]) bodies[into + col] = 1;
    }
  }
}

function dimLightOnBodies(): void {
  for (let i = 0; i < N; i++) {
    if (bodies[i] && lightOpacity[i] > C.bodyLight) lightOpacity[i] = C.bodyLight;
  }
  bodies.fill(0);
}

function settle(): number {
  const wanted = Math.max(C.leastOpacity, Math.min(1, Math.sqrt(C.fullCoverShare / Math.max(cover, 1e-6))));
  calmed = wanted < calmed ? wanted : calmed + (wanted - calmed) * C.recover;
  return C.opacity * calmed;
}

export const beginHeroLayer = holdLayer;

export function endHeroLayer(): void {
  const frame = settle();
  lightOpacity.fill(frame);
  veilTelegraphs();
  opacity.set(lightOpacity);
  dimLightOnBodies();
  veilThreats(frame);
  cover = fadeLayer(opacity, lightOpacity);
  telegraphs.fill(0);
}

export function drawFoeLayer(draw: () => void): void {
  holdColor();
  draw();
  markLayerChanges(telegraphs, C.telegraphSpread);
}
