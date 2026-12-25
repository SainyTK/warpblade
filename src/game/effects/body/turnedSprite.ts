import { BODY } from "../../../constants/kill";
import { FH, FW, RES } from "../../../constants/stage";
import { color, projectX, projectY } from "../../../engine/frame";
import type { Color } from "../../../types/color";
import type { SpriteImage } from "../../../types/sprite";
import { mix } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { clamp, TAU } from "../../../utils/math";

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
  const wide = Math.max(px - box.x0, box.x1 + 1 - px);
  const tall = Math.max(py - box.y0, box.y1 + 1 - py);
  const reach = Math.ceil(Math.hypot(wide, tall) * k);
  const cx = Math.round(projectX(x) * RES);
  const cy = Math.round(projectY(y) * RES);
  const y1 = Math.min(FH - 1, cy + reach);
  const x1 = Math.min(FW - 1, cx + reach);
  for (let iy = Math.max(0, cy - reach); iy <= y1; iy++) {
    const dy = (iy + 0.5 - cy) / k;
    for (let ix = Math.max(0, cx - reach); ix <= x1; ix++) {
      const dx = (ix + 0.5 - cx) / k;
      const u = cos * dx + sin * dy;
      const i = Math.floor(px + (flip ? -u : u));
      if (i < box.x0 || i > box.x1) continue;
      const j = Math.floor(py - sin * dx + cos * dy);
      if (j < box.y0 || j > box.y1) continue;
      const c = s.d[j * s.w + i];
      if (!c) continue;
      const left = gone > 0 ? grain(i >> 1, j >> 1) - gone : 1;
      if (left <= 0) continue;
      const glowing = gone > 0 && left < BODY.ember;
      color[iy * FW + ix] = glowing ? ember : tintAmount > 0 ? mix(c, tint, clamp(tintAmount)) : c;
    }
  }
}
