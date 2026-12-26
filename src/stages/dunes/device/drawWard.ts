import { ellipseRing, fleck, glow, hairline } from "../../../engine/frame";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { NOON_RAMP } from "../colors";
import { noonPriestOf } from "../foes/noonWard";

const [, , FLAME, LIGHT, CORE] = NOON_RAMP;
const STAFF_TOP = 38;
const BEADS = 3;

function drawThread(from: Enemy, to: Enemy, t: number): void {
  const [x0, y0] = [from.x + from.face * 8, from.y - STAFF_TOP];
  const [left, top, right] = enemyBox(to);
  const [x1, y1] = [(left + right) / 2, top - 5];
  hairline(x0, y0, x1, y1, FLAME, (u) => 0.3 + 0.35 * Math.sin(u * 18 - t * 9));
  for (let i = 0; i < BEADS; i++) {
    const u = (t * 0.9 + i / BEADS) % 1;
    fleck(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, CORE);
  }
}

function drawHalo(e: Enemy, t: number): void {
  const [left, top, right] = enemyBox(e);
  const x = (left + right) / 2;
  const half = (right - left) / 2;
  ellipseRing(x, top - 5, half * 0.8 + Math.sin(t * 6) * 0.6, 1.8, LIGHT, 0.95);
  const [cx, cy] = enemyCenter(e);
  glow(cx, cy, half * 2.2, FLAME, 0.3);
}

export function drawNoonWards(t: number): void {
  for (const e of game.enemies) {
    const priest = e.hp > 0 && e.rank === "minion" ? noonPriestOf(e) : undefined;
    if (priest) {
      drawThread(priest, e, t);
      drawHalo(e, t);
    }
  }
}
