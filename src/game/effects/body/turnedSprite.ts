import { BODY } from "../../../constants/kill";
import { FH, FW, RES } from "../../../constants/stage";
import { color, projectX, projectY } from "../../../engine/frame";
import type { Color } from "../../../types/color";
import type { SpriteImage } from "../../../types/sprite";
import { mix } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";

export interface TurnedLook {
  angle: number;
  flip: boolean;
  tint: Color;
  tintAmount: number;
  gone: number;
  ember: Color;
}

const STEP = TAU / BODY.turnSteps;

export function drawTurnedSprite(
  s: SpriteImage,
  pivot: readonly [number, number],
  x: number,
  y: number,
  look: TurnedLook,
): void {
  const { flip, tint, tintAmount, gone, ember } = look;
  const angle = Math.round(look.angle / STEP) * STEP;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const k = Math.max(1, Math.round(RES / s.res));
  const box = s.box ?? { x0: 0, y0: 0, x1: s.w - 1, y1: s.h - 1 };
  const [px, py] = pivot;
  const wide = Math.max(px - box.x0, box.x1 + 1 - px) * k;
  const tall = Math.max(py - box.y0, box.y1 + 1 - py) * k;
  const reachX = Math.ceil(Math.abs(cos) * wide + Math.abs(sin) * tall);
  const reachY = Math.ceil(Math.abs(sin) * wide + Math.abs(cos) * tall);
  const cx = Math.round(projectX(x) * RES);
  const cy = Math.round(projectY(y) * RES);
  const x0 = Math.max(0, cx - reachX);
  const x1 = Math.min(FW - 1, cx + reachX);
  const y1 = Math.min(FH - 1, cy + reachY);
  const side = flip ? -1 : 1;
  const acrossU = (side * cos) / k;
  const acrossV = -sin / k;
  const firstX = x0 + 0.5 - cx;
  for (let iy = Math.max(0, cy - reachY); iy <= y1; iy++) {
    const dy = (iy + 0.5 - cy) / k;
    let u = px + side * sin * dy + firstX * acrossU;
    let v = py + cos * dy + firstX * acrossV;
    for (let ix = x0; ix <= x1; ix++, u += acrossU, v += acrossV) {
      const i = Math.floor(u);
      const j = Math.floor(v);
      if (i < box.x0 || i > box.x1 || j < box.y0 || j > box.y1) continue;
      const c = s.d[j * s.w + i];
      if (!c) continue;
      const left = gone > 0 ? grain(i >> 1, j >> 1) - gone : 1;
      if (left <= 0) continue;
      const glowing = gone > 0 && left < BODY.ember;
      color[iy * FW + ix] = glowing ? ember : tintAmount > 0 ? mix(c, tint, tintAmount) : c;
    }
  }
}
