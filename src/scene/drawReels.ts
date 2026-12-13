import { REELING } from "../constants/combat";
import { FEEDBACK_EDGE } from "../constants/effectColors";
import { SPARKS } from "../constants/palette";
import { REEL_LOOK as L } from "../constants/reelLook";
import { ellipseRing, place, px } from "../engine/frame";
import { blitRing } from "../engine/sprite";
import { enemyBox, enemyCenter } from "../game/enemies/enemy";
import { game } from "../game/state";
import type { Color } from "../types/color";
import type { Enemy } from "../types/enemy";
import { rampAt } from "../utils/color";
import { grain } from "../utils/grain";
import { foeDrawX } from "./foePlace";
import { foeSprite } from "./foeSprites";

const beat = (hz: number): boolean => Math.floor(game.t * hz * 2) % 2 === 0;

function outlineAlpha(e: Enemy): number {
  if (e.reel > 0) return e.reel > L.closing || beat(L.closingBlink) ? 1 : 0;
  const fading = e.reelLock - (REELING.lockout - L.fade);
  return fading > 0 ? fading / L.fade : 0;
}

function drawOutline(e: Enemy, alpha: number): void {
  const s = foeSprite(e);
  const x = foeDrawX(e);
  const flip = e.face < 0;
  const gold: Color = beat(L.pulse) ? L.outline[0] : L.outline[1];
  blitRing(s, x, e.y, flip, 2, () => FEEDBACK_EDGE, alpha);
  blitRing(s, x, e.y, flip, 1, () => gold, alpha);
}

function drawStrikeRing(e: Enemy, age: number): void {
  if (age >= L.ring.life) return;
  const u = age / L.ring.life;
  const r = L.ring.from + (L.ring.to - L.ring.from) * u;
  const [cx, cy] = enemyCenter(e);
  ellipseRing(cx, cy, r, r, rampAt(L.ringRamp, u));
}

function drawMotes(e: Enemy, age: number): void {
  const [left, top, right, bottom] = enemyBox(e);
  const half = (bottom - top) / 2;
  const newest = Math.floor(age / L.mote.every);
  for (let k = newest; k >= 0; k--) {
    const moteAge = age - k * L.mote.every;
    if (moteAge >= L.mote.life) break;
    const x = left + grain(e.seed * 17 + k, 3) * (right - left);
    const y = top + grain(k, e.seed * 29 + 5) * half - moteAge * L.mote.rise;
    drawMote(x, y, rampAt(SPARKS.hot, moteAge / L.mote.life));
  }
}

function drawMote(x: number, y: number, c: Color): void {
  for (let dy = 0; dy < L.mote.size; dy++) {
    for (let dx = 0; dx < L.mote.size; dx++) {
      px(x + dx, y + dy, c);
    }
  }
}

export function drawReels(): void {
  for (const e of game.enemies) {
    if (e.hp <= 0) continue;
    const alpha = outlineAlpha(e);
    if (alpha > 0) drawOutline(e, alpha);
    if (e.reel <= 0) continue;
    const age = REELING.duration - e.reel;
    place();
    drawStrikeRing(e, age);
    drawMotes(e, age);
  }
}
