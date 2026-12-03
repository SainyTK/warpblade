import { FX_CALM as C } from "../constants/calm";
import { H, N, W } from "../constants/stage";
import { projectX, projectY } from "../engine/frame";
import { fadeLayer, holdColor, holdLayer, markLayerChanges } from "../engine/layer";
import { enemyBox } from "../game/enemies/enemy";
import { game } from "../game/state";
import type { Enemy, EnemyState } from "../types/enemy";

const CALM_STATES: ReadonlySet<EnemyState> = new Set(["drift", "walk", "recover"]);

const opacity = new Float32Array(N);
const telegraphs = new Uint8Array(N);
let calmed = 1;
let cover = 0;

function lowerRect(x0: number, y0: number, x1: number, y1: number, k: number): void {
  const left = Math.max(0, Math.floor(x0));
  const right = Math.min(W - 1, Math.ceil(x1));
  const top = Math.max(0, Math.floor(y0));
  const bottom = Math.min(H - 1, Math.ceil(y1));
  for (let y = top; y <= bottom; y++) {
    for (let i = y * W + left, end = y * W + right; i <= end; i++) if (opacity[i] > k) opacity[i] = k;
  }
}

function threatOpacity(e: Enemy): number {
  if (e.hp <= 0) return 1;
  const calm = e.stun > 0 || e.frozen > 0 || CALM_STATES.has(e.state);
  if (!calm) return C.threatOpacity[e.rank];
  return e.rank === "minion" ? 1 : C.bigFoeOpacity;
}

function veilThreats(): void {
  for (const e of game.enemies) {
    const k = threatOpacity(e);
    if (k >= 1) continue;
    const [l, t, r, b] = enemyBox(e);
    const m = C.threatMargin[e.rank];
    lowerRect(projectX(l) - m, projectY(t) - m, projectX(r) + m, projectY(b) + m, k);
  }
}

function veilTelegraphs(): void {
  for (let i = 0; i < N; i++) if (telegraphs[i] && opacity[i] > C.telegraphOpacity) opacity[i] = C.telegraphOpacity;
}

function settle(): number {
  const wanted = Math.max(C.leastOpacity, Math.min(1, Math.sqrt(C.fullCoverShare / Math.max(cover, 1e-6))));
  calmed = wanted < calmed ? wanted : calmed + (wanted - calmed) * C.recover;
  return C.opacity * calmed;
}

export const beginHeroLayer = holdLayer;

export function endHeroLayer(): void {
  opacity.fill(settle());
  veilThreats();
  veilTelegraphs();
  cover = fadeLayer(opacity);
  telegraphs.fill(0);
}

export function drawFoeLayer(draw: () => void): void {
  holdColor();
  draw();
  markLayerChanges(telegraphs, C.telegraphSpread);
}
