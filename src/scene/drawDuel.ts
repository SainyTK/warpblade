import { executable } from "../combat";
import { BREAK_BAR_LOOK, DUEL_INK, EXECUTE_PROMPT, RED_SHOT_LOOK, STEEL_LOOK, TELL_LOOK } from "../constants/duelLook";
import { HP_BAR } from "../constants/effectColors";
import { FH, FN, FW, W } from "../constants/stage";
import { color, fleck, glow, place, px, sparkle, viewX } from "../engine/frame";
import { blitRing } from "../engine/sprite";
import { enemyBox, enemyCenter } from "../game/enemies/enemy";
import { game } from "../game/state";
import type { Color } from "../types/color";
import type { Enemy } from "../types/enemy";
import type { SpriteImage } from "../types/sprite";
import { calloutOver } from "./callouts";
import { drawFineText } from "./numberText";

const KEY = { half: 5, tall: 9 } as const;

const beforeShots = new Uint32Array(FN);
const shotPixels = new Uint8Array(FN);

interface PixelBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function changedEnough(now: Color, was: Color): boolean {
  const change = Math.max(
    Math.abs(((now >> 16) & 255) - ((was >> 16) & 255)),
    Math.abs(((now >> 8) & 255) - ((was >> 8) & 255)),
    Math.abs((now & 255) - (was & 255)),
  );
  return change >= RED_SHOT_LOOK.change;
}

function touchesShot(x: number, y: number): boolean {
  const i = y * FW + x;
  return (
    (x > 0 && shotPixels[i - 1] === 1) ||
    (x < FW - 1 && shotPixels[i + 1] === 1) ||
    (y > 0 && shotPixels[i - FW] === 1) ||
    (y < FH - 1 && shotPixels[i + FW] === 1)
  );
}

function markShots(): PixelBox | null {
  const now = color;
  const was = beforeShots;
  const box = { left: FW, top: FH, right: -1, bottom: -1 };
  for (let y = 0, i = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++, i++) {
      if (now[i] === was[i] || !changedEnough(now[i], was[i])) {
        continue;
      }
      shotPixels[i] = 1;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = y;
    }
  }
  return box.right < 0 ? null : box;
}

export function drawRedShots(draw: () => void): void {
  beforeShots.set(color);
  draw();
  const box = markShots();
  if (!box) {
    return;
  }
  const { left, top, right, bottom } = box;
  for (let y = Math.max(0, top - 1); y <= Math.min(FH - 1, bottom + 1); y++) {
    for (let x = Math.max(0, left - 1); x <= Math.min(FW - 1, right + 1); x++) {
      if (shotPixels[y * FW + x] === 0 && touchesShot(x, y)) {
        color[y * FW + x] = DUEL_INK.red;
      }
    }
  }
  for (let y = top; y <= bottom; y++) {
    shotPixels.fill(0, y * FW + left, y * FW + right + 1);
  }
}

function ringColor(e: Enemy): { color: Color; width: number } | null {
  const { duel } = e;
  if (duel.broken > 0) {
    return { color: DUEL_INK.broken, width: 1 };
  }
  if (duel.tell) {
    const hot = Math.sin(duel.tellFor * TELL_LOOK.beat * Math.PI * 2) > 0;
    const color = duel.tell === "red" ? (hot ? DUEL_INK.redHot : DUEL_INK.red) : hot ? DUEL_INK.goldHot : DUEL_INK.gold;
    return { color, width: TELL_LOOK.ring };
  }
  return duel.steel > 0 ? { color: DUEL_INK.steel, width: STEEL_LOOK.ring } : null;
}

export function drawDuelRing(e: Enemy, s: SpriteImage, x: number): void {
  const ring = ringColor(e);
  if (!ring) {
    return;
  }
  const shine = Math.floor(game.t * STEEL_LOOK.shine);
  const steel = e.duel.steel > 0 && !e.duel.tell;
  blitRing(s, x, e.y, e.face < 0, ring.width * s.res, (ix, iy) =>
    steel && (ix + iy + shine) % 9 < 2 ? DUEL_INK.goldHot : ring.color,
  );
}

export function drawTellGlint(e: Enemy): void {
  const { tell, tellFor } = e.duel;
  if (!tell || tellFor > TELL_LOOK.glint) {
    return;
  }
  const [cx] = enemyCenter(e);
  const top = enemyBox(e)[1];
  const left = 1 - tellFor / TELL_LOOK.glint;
  const [core, tip] = tell === "red" ? [DUEL_INK.redHot, DUEL_INK.red] : [DUEL_INK.goldHot, DUEL_INK.gold];
  place();
  sparkle(Math.round(cx + e.face * 3), Math.round(top + 3), Math.round(TELL_LOOK.arm * left), core, tip, 0.7);
}

export function drawBreakBar(e: Enemy): void {
  const { breakMax, breakLeft, broken } = e.duel;
  if (e.rank !== "minion" || breakMax <= 0 || (breakLeft >= breakMax && broken <= 0)) {
    return;
  }
  const [cx] = enemyCenter(e);
  const left = Math.round(cx - BREAK_BAR_LOOK.width / 2);
  const y = Math.round(enemyBox(e)[1] - 4) + BREAK_BAR_LOOK.gap;
  const cells = BREAK_BAR_LOOK.width * 2;
  const filled = broken > 0 ? 0 : Math.ceil((breakLeft / breakMax) * cells);
  place();
  for (let i = 0; i < cells; i++) {
    fleck(left + i / 2, y, i < filled ? DUEL_INK.bar : DUEL_INK.barEmpty);
    fleck(left + i / 2, y + 0.5, HP_BAR.edge);
  }
}

function promptSpot(foe: Enemy): readonly [x: number, bottom: number] {
  const plate = calloutOver(foe);
  if (!plate) {
    return [enemyCenter(foe)[0], enemyBox(foe)[1] - EXECUTE_PROMPT.lift];
  }
  const aside = KEY.half + EXECUTE_PROMPT.beside;
  const right = plate.right + aside;
  const fits = right + KEY.half < viewX() + W;
  return [fits ? right : plate.left - aside, (plate.top + plate.bottom + KEY.tall) / 2];
}

export function drawExecutePrompt(): void {
  const foe = executable();
  if (!foe) {
    return;
  }
  const [cx, bottom] = promptSpot(foe);
  const x = Math.round(cx);
  const y = Math.round(bottom + Math.sin(game.t * EXECUTE_PROMPT.pace) * EXECUTE_PROMPT.bob);
  place();
  for (let v = 0; v < KEY.tall; v++) {
    for (let u = -KEY.half; u <= KEY.half; u++) {
      const edge = v === 0 || v === KEY.tall - 1 || Math.abs(u) === KEY.half;
      px(x + u, y - KEY.tall + v, edge ? DUEL_INK.keyEdge : DUEL_INK.keyFace);
    }
  }
  glow(x, y - KEY.tall / 2, 14, DUEL_INK.gold, 0.4);
  drawFineText("K", x, y - KEY.tall + 2, DUEL_INK.key, DUEL_INK.goldHot, DUEL_INK.keyFace, 1);
}
