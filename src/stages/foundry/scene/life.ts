import { DEPTH, type Depth } from "../../../constants/depth";
import { GROUND } from "../../../constants/stage";
import { fleck, glow, glowLine, hairline } from "../../../engine/frame";
import type { Point } from "../../../types/world";
import { grain } from "../../../utils/grain";
import { ceilingAt } from "./cavern";
import { roofAt } from "./halls";
import { SCENE_COLORS as SC } from "./palette";
import { FALLS, FAR_CHIMNEYS, NEAR_CHIMNEYS, NEAR_HALLS } from "./structures";

const HEAT_GLOWS = [60, 160, 260, 360, 460, 560];
const FALL_DROPS = 9;
const FALL_SPEED = 70;

let windows: readonly Point[] = [];

export function setWindows(lit: readonly Point[]): void {
  windows = lit;
}

const footOf = (x: number): number => Math.min(GROUND, ...NEAR_HALLS.map((h) => roofAt(h, x) ?? GROUND));
const FALL_FEET = FALLS.map((f) => footOf(f.x));

function falls(t: number, k: number): void {
  for (const [n, f] of FALLS.entries()) {
    if (f.from > k) continue;
    const foot = FALL_FEET[n];
    const top = ceilingAt(f.x);
    glowLine(f.x, top, f.x, GROUND - 10, 7 + f.half * 2, SC.glow, 0.12);
    for (let i = 0; i < FALL_DROPS; i++) {
      const y = top + ((t * (FALL_SPEED + grain(i, f.x) * 24) + i * 23 + f.x) % (foot - top));
      const x = f.x + Math.sin(y * 0.21 + f.x) * 0.6 + (grain(i, f.x + 1) - 0.5) * f.half * 1.3;
      hairline(x, y, x, Math.min(foot, y + 4 + grain(i, 5) * 6), i % 2 ? SC.fall[3] : SC.fall[1], 0.8);
    }
  }
}

function chimneys(tops: readonly (readonly [number, number])[], t: number): void {
  tops.forEach(([x, y], i) => {
    glow(x, y, 7, SC.glow, 0.16 + Math.sin(t * 4 + i) * 0.05);
    const rise = (t * 9 + i * 5) % 14;
    fleck(x + Math.sin(t * 2 + i) * 1.5, y - rise, SC.ember[1], 1 - rise / 14);
  });
}

function flicker(t: number): void {
  windows.forEach((w, i) => {
    const beat = Math.sin(t * (2 + grain(i, 9) * 3) + i) * 0.5 + 0.5;
    glow(w.x + 0.5, w.y + 1, 4, SC.hot, 0.08 + beat * 0.1);
  });
}

export function drawForgeLight(depth: Depth, t: number, k: number): void {
  if (depth === DEPTH.far) chimneys(FAR_CHIMNEYS, t);
  if (depth !== DEPTH.mid) return;
  for (const [i, x] of HEAT_GLOWS.entries())
    glow(x, GROUND - 6, 44, SC.glow, 0.11 + k * 0.04 + Math.sin(t * 1.3 + i) * 0.03);
  falls(t, k);
  chimneys(NEAR_CHIMNEYS, t);
  flicker(t);
}
