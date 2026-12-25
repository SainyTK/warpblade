import { CALLOUT } from "../constants/callout";
import { REELING } from "../constants/combat";
import { NUMBER_INK } from "../constants/effectColors";
import { NUMBER_LOOK } from "../constants/effectLook";
import { GLYPH } from "../constants/font";
import { REEL_LOOK } from "../constants/reelLook";
import { RES, W } from "../constants/stage";
import { viewX } from "../engine/frame";
import { bossOpen, bossStagger } from "../game/bossFight";
import { enemyBox, enemyCenter } from "../game/enemies/enemy";
import { kindOf } from "../game/enemies/kinds";
import { REDUCED_MOTION } from "../game/world";
import type { CalloutWord } from "../types/callout";
import type { Color } from "../types/color";
import type { Enemy } from "../types/enemy";
import { clamp } from "../utils/math";
import { hudReach, watchReach } from "./hudReach";
import { fineTextWidth } from "./numberText";

export interface Callout {
  word: string;
  ink: Color;
  cell: number;
  alpha: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function calloutState(e: Enemy): CalloutWord | null {
  if (e.rank === "minion" || e.hp <= 0) return null;
  const open = bossOpen(e);
  if (open) return open;
  const stagger = bossStagger(e);
  if (stagger) return { word: "STAGGERED", ink: NUMBER_INK.break, ...stagger };
  if (e.reel > 0) return { word: "REELING", ink: REEL_LOOK.outline[0], age: REELING.duration - e.reel, left: e.reel };
  return kindOf(e.type).callout?.(e) ?? null;
}

const popCell = (age: number): number => (!REDUCED_MOTION && age < CALLOUT.pop ? 1 : 0);

function clearTop(left: number, right: number, top: number): number {
  const screenLeft = left - viewX();
  const screenRight = right - viewX();
  const reach = hudReach();
  const watch = watchReach();
  const underHud = reach > 0 ? reach + CALLOUT.hudGap : top;
  const underWatch =
    watch && screenRight > watch.left && screenLeft < watch.right ? Math.ceil(watch.bottom) + CALLOUT.hudGap : top;
  return Math.max(top, underHud, underWatch);
}

export function calloutOver(e: Enemy): Callout | null {
  const state = calloutState(e);
  if (!state) return null;
  const cell = NUMBER_LOOK.cell + popCell(state.age);
  const frame = CALLOUT.pad + CALLOUT.border;
  const width = Math.ceil(fineTextWidth(state.word, cell)) + frame * 2;
  const height = Math.ceil((GLYPH.h * cell) / RES) + frame * 2;
  const [cx] = enemyCenter(e);
  const bottom = Math.round(enemyBox(e)[1] - CALLOUT.lift);
  const view = viewX();
  const left = Math.round(clamp(cx - width / 2, view + CALLOUT.inset, view + W - CALLOUT.inset - width));
  const top = clearTop(left, left + width, bottom - height);
  return {
    word: state.word,
    ink: state.ink,
    cell,
    alpha: clamp(state.left / CALLOUT.fade),
    left,
    top,
    right: left + width,
    bottom: top + height,
  };
}
