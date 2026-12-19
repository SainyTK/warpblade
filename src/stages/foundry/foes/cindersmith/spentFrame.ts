import { game } from "../../../../game/state";
import type { Color } from "../../../../types/color";
import type { Enemy } from "../../../../types/enemy";
import type { SpriteBox, SpriteImage } from "../../../../types/sprite";
import { cb, cr, mix } from "../../../../utils/color";
import { clamp, ease } from "../../../../utils/math";
import { FORGE } from "../../colors";
import { SPENT_FRAME, SPENT_LOOK } from "./constants";
import { spent } from "./spent";
import { spentShares } from "./spentPose";

let shaped: SpriteImage & { box: SpriteBox } = {
  w: 0,
  h: 0,
  ox: 0,
  oy: 0,
  res: 1,
  d: new Uint32Array(0),
  box: { x0: 0, y0: 0, x1: -1, y1: -1 },
};

function canvasFor(frame: SpriteImage): SpriteImage & { box: SpriteBox } {
  if (shaped.w !== frame.w || shaped.h !== frame.h)
    shaped = { ...frame, d: new Uint32Array(frame.w * frame.h), box: { x0: 0, y0: 0, x1: -1, y1: -1 } };
  else shaped.d.fill(0);
  Object.assign(shaped, { ox: frame.ox, oy: frame.oy, res: frame.res });
  return shaped;
}

function heat(c: Color): number {
  const r = cr(c);
  return (
    clamp((r - SPENT_FRAME.hotRed) / SPENT_FRAME.hotSpan) *
    clamp((r - cb(c) - SPENT_FRAME.hotHue) / SPENT_FRAME.hotHueSpan)
  );
}

function cooled(c: Color, cool: number): Color {
  const k = heat(c);
  if (k <= 0) return c;
  return mix(c, k > SPENT_FRAME.ember ? FORGE.molten[0] : FORGE.iron[2], cool * k);
}

interface Slump {
  drop: number;
  lean: number;
  cool: number;
}

function slumpOf(e: Enemy, res: number): Slump {
  const { slump, rise } = spentShares(e);
  const down = slump * (1 - ease.outQuad(rise));
  const swell = SPENT_FRAME.swell * Math.sin(Math.PI * rise);
  const breath = Math.sin(game.t * Math.PI * 2 * SPENT_LOOK.bob) * SPENT_FRAME.bob * slump * (1 - rise);
  return { drop: (SPENT_FRAME.drop * (down - swell) + breath) * res, lean: SPENT_FRAME.lean * down, cool: down };
}

export function shapeSpent(e: Enemy, frame: SpriteImage): SpriteImage {
  if (!spent(e)) return frame;
  const { drop, lean, cool } = slumpOf(e, frame.res);
  const out = canvasFor(frame);
  const from = frame.box ?? { x0: 0, y0: 0, x1: frame.w - 1, y1: frame.h - 1 };
  const hinge = SPENT_FRAME.hinge * frame.res;
  const bend = SPENT_FRAME.bend * frame.res;
  const reach = Math.ceil(lean * (frame.oy - from.y0));
  const box = { x0: out.w, y0: out.h, x1: -1, y1: -1 };
  const top = Math.max(0, from.y0 - Math.ceil(Math.abs(drop)));
  const right = Math.min(frame.w - 1, from.x1 + reach);
  for (let j = top; j <= from.y1; j++) {
    const h = frame.oy - j;
    const above = Math.max(0, h - hinge);
    const sj = Math.round(j - drop * clamp(above / bend));
    if (sj < 0 || sj >= frame.h) continue;
    const shift = Math.round(lean * above);
    for (let i = from.x0; i <= right; i++) {
      const si = i - shift;
      if (si < 0 || si >= frame.w) continue;
      const c = frame.d[sj * frame.w + si];
      if (!c) continue;
      out.d[j * out.w + i] = cooled(c, cool);
      box.x0 = Math.min(box.x0, i);
      box.x1 = Math.max(box.x1, i);
      box.y0 = Math.min(box.y0, j);
      box.y1 = Math.max(box.y1, j);
    }
  }
  out.box = box;
  return out;
}
