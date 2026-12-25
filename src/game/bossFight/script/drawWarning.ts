import { STRIKE_HEIGHT, STRIKE_LOOK } from "../../../constants/bossScript";
import { GROUND } from "../../../constants/stage";
import { blendScreen, glowLine, line, place, toScreenX, toScreenY } from "../../../engine/frame";
import type { StrikeZone } from "../../../types/bossFight";
import type { Color } from "../../../types/color";
import { WHITE } from "../../../utils/color";
import { clamp } from "../../../utils/math";
import type { StrikeLook } from "../../enemies/abyss/strikeLook";
import type { Column, StrikeCast } from "./cast";

const L = STRIKE_LOOK;

interface Lit {
  left: number;
  right: number;
  /** 0 as the floor lights, 1 as the strike lands on this stretch */
  k: number;
  calling: boolean;
}

function litNow(cast: StrikeCast, zone: StrikeZone, columns: readonly Column[]): Lit | null {
  const waiting = columns.filter((c) => cast.t < c.at);
  if (!waiting.length) return null;
  const first = waiting[0];
  const last = waiting[waiting.length - 1];
  const step = columns.length > 1 ? Math.abs(columns[1].x - columns[0].x) / 2 : Math.abs(zone.to - zone.from) / 2;
  const left = Math.min(first.x, last.x) - step;
  const right = Math.max(first.x, last.x) + step;
  const lands = cast.wind + (zone.delay ?? 0);
  return { left, right, k: clamp(cast.t / lands), calling: first.at - cast.t <= L.lastCall };
}

const blinking = (cast: StrikeCast, lit: Lit): boolean => lit.calling && Math.floor(cast.t * L.blink) % 2 === 0;

function veil(lit: Lit, top: number, bottom: number, c: Color, strength: number, rises: boolean): void {
  for (let y = Math.round(top); y < bottom; y++) {
    const u = (y - top) / (bottom - top);
    const a = strength * (rises ? u ** 1.6 : 0.4 + 0.6 * u);
    for (let x = Math.ceil(lit.left); x < lit.right; x++) blendScreen(toScreenX(x), toScreenY(y), c, a);
  }
}

export function drawWarningBack(
  cast: StrikeCast,
  zone: StrikeZone,
  columns: readonly Column[],
  look: StrikeLook,
): void {
  const lit = litNow(cast, zone, columns);
  if (!lit || zone.shape === "low") return;
  place();
  const strength = L.veil * (0.4 + 0.6 * lit.k) + (blinking(cast, lit) ? 0.2 : 0);
  if (zone.shape === "tall") veil(lit, GROUND - STRIKE_HEIGHT.tall, GROUND, look.ramp[3], strength, true);
  else veil(lit, GROUND - STRIKE_HEIGHT.highTop, GROUND - STRIKE_HEIGHT.high, look.ramp[3], strength + 0.1, false);
}

function floorBand(lit: Lit, look: StrikeLook, hot: boolean): void {
  const { left, right, k } = lit;
  for (let y = 1; y <= L.band; y++) line(left, GROUND + y, right, GROUND + y, look.ramp[y > 1 ? 0 : 1], 0.85);
  line(left, GROUND, right, GROUND, look.ramp[2]);
  const middle = (left + right) / 2;
  const half = ((right - left) / 2) * k;
  line(middle - half, GROUND + 1, middle + half, GROUND + 1, look.ramp[3]);
  line(middle - half, GROUND, middle + half, GROUND, hot ? WHITE : look.ramp[4]);
  line(middle - half, GROUND - 1, middle + half, GROUND - 1, hot ? look.ramp[5] : look.ramp[3], 0.5 + 0.5 * k);
  glowLine(left, GROUND, right, GROUND, 6, look.ramp[3], 0.2 + 0.35 * k);
}

function posts(lit: Lit, tall: number, look: StrikeLook, hot: boolean): void {
  for (const x of [lit.left, lit.right - 1]) {
    line(x, GROUND - tall, x, GROUND, look.ramp[3]);
    line(x, GROUND - tall, x, GROUND - tall + 2, hot ? WHITE : look.ramp[5]);
  }
}

/** small arrows over a low stretch: jump this one */
function chevrons(cast: StrikeCast, lit: Lit, look: StrikeLook): void {
  const rise = (cast.t * 2) % 1;
  const y = GROUND - 6 - rise * 5;
  for (let x = lit.left + L.chevronGap / 2; x < lit.right - 3; x += L.chevronGap) {
    line(x - 3, y + 3, x, y, look.ramp[4], 1 - rise * 0.6);
    line(x, y, x + 3, y + 3, look.ramp[4], 1 - rise * 0.6);
  }
}

function overhead(lit: Lit, look: StrikeLook, hot: boolean): void {
  const y = GROUND - STRIKE_HEIGHT.high;
  line(lit.left, y, lit.right, y, hot ? WHITE : look.ramp[4], 0.6 + 0.4 * lit.k);
  line(lit.left, y - 1, lit.right, y - 1, look.ramp[3], 0.8);
  for (let x = lit.left + 5; x < lit.right; x += L.chevronGap) line(x, y, x, y + 2, look.ramp[4], 0.8);
  glowLine(lit.left, y, lit.right, y, 7, look.ramp[3], 0.25 + 0.3 * lit.k);
}

export function drawWarningFront(
  cast: StrikeCast,
  zone: StrikeZone,
  columns: readonly Column[],
  look: StrikeLook,
): void {
  const lit = litNow(cast, zone, columns);
  if (!lit) return;
  place();
  const hot = blinking(cast, lit);
  if (zone.shape === "high") {
    overhead(lit, look, hot);
    return;
  }
  floorBand(lit, look, hot);
  posts(lit, L.post[zone.shape], look, hot);
  if (zone.shape === "low") chevrons(cast, lit, look);
}
