import { PAL } from "../../../constants/palette";
import { detailCanvas, type SpriteCanvas } from "../../../engine/sprite";
import type { SpriteImage } from "../../../types/sprite";
import { mix, WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { clamp } from "../../../utils/math";
import { GATE_STONE, INNER_STONE, OUTER_STONE, type Pt, RUBBLE, type Stone, TEAR } from "./gateLook";

export interface GateLook {
  rise: number;
  open: number;
  heat: number;
  hurt: number;
  topple: number;
  t: number;
}

const canvas = detailCanvas(76, 66, 38, 60);
const S = PAL.shadow;
const SUNK = 56;
const BROKEN_FROM = 0.68;
const TOPPLE_TURN = 1.25;
const STEP = 0.5;

function turned([x, y]: Pt, [bx, by]: Pt, angle: number): Pt {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [bx + (x - bx) * c - (y - by) * s, by + (x - bx) * s + (y - by) * c];
}

function path(sheet: SpriteCanvas, points: readonly Pt[], color: number): void {
  for (let i = 0; i + 1 < points.length; i++)
    sheet.hairline(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], color);
}

function drawTear(sheet: SpriteCanvas, look: GateLook): void {
  if (look.open <= 0.02) return;
  const half = TEAR.half * look.open;
  const width = (TEAR.width + TEAR.hotter * look.heat) * look.open;
  sheet.begin();
  for (let y = -half; y <= half; y += STEP) {
    const v = y / half;
    const waver = 1 + 0.1 * Math.sin(y * 0.8 + look.t * 13);
    const reach = width * (1 - v * v) ** TEAR.point * waver;
    const sway = Math.sin(y * 0.22 + look.t * 2.2) * 0.8;
    for (let x = -reach; x <= reach; x += STEP) {
      const d = Math.abs(x) / Math.max(0.5, reach);
      const star = grain(Math.floor(x * 2), Math.floor(y * 2) + Math.floor(look.t * 9)) > 0.975 - look.heat * 0.03;
      const swirl = Math.sin(d * 7 - look.t * (9 + look.heat * 8) + v * 5);
      let c = swirl > 0.5 ? S[2] : S[0];
      if (d > 0.84 || reach < 0.8) c = S[5];
      else if (d > 0.66) c = S[4];
      else if (d > 0.5) c = S[3];
      else if (star) c = S[5];
      else if (look.heat > 0) c = mix(c, S[4], look.heat * 0.55 * (1 - d));
      sheet.set(TEAR.x + sway + x, TEAR.y + y, c);
    }
  }
  sheet.commit(false);
}

function drawStone(sheet: SpriteCanvas, stone: Stone, look: GateLook): void {
  const angle = stone.topple * look.topple * TOPPLE_TURN;
  const at = (points: readonly Pt[]): Pt[] => points.map((p) => turned(p, stone.base, angle));
  const broken = look.hurt >= BROKEN_FROM;
  sheet.begin();
  sheet.poly(at(broken ? stone.broken : stone.shape), GATE_STONE.body);
  sheet.shadeEdges(GATE_STONE.body, GATE_STONE.lit, GATE_STONE.shade, 2);
  sheet.commit();
  sheet.begin();
  sheet.poly(at(stone.facet), stone.topple < 0 ? GATE_STONE.shade : GATE_STONE.deep);
  sheet.commit(false);
  sheet.begin();
  const ember = mix(S[2], S[5], clamp(0.35 + look.heat * 0.65 + 0.12 * Math.sin(look.t * 3)));
  for (const rune of stone.runes) if (!broken) path(sheet, at(rune), ember);
  const shown = Math.ceil(look.hurt * stone.cracks.length);
  for (const crack of stone.cracks.slice(0, shown)) path(sheet, at(crack), mix(S[4], WHITE, look.hurt * 0.6));
  sheet.commit(false);
}

function drawRubble(sheet: SpriteCanvas): void {
  for (const [i, lump] of RUBBLE.entries()) {
    const body = i % 2 ? GATE_STONE.shade : GATE_STONE.body;
    sheet.begin();
    sheet.poly(lump, body);
    sheet.shadeEdges(body, i % 2 ? GATE_STONE.body : GATE_STONE.lit, GATE_STONE.deep);
    sheet.commit();
  }
}

export function gateSprite(look: GateLook): SpriteImage {
  canvas.clear();
  canvas.shift(0, (1 - look.rise) * SUNK);
  drawTear(canvas, look);
  drawStone(canvas, OUTER_STONE, look);
  drawStone(canvas, INNER_STONE, look);
  canvas.shift(0, 0);
  if (look.rise < 1) canvas.clipBelow(0);
  drawRubble(canvas);
  canvas.outline(GATE_STONE.outline);
  return canvas;
}
