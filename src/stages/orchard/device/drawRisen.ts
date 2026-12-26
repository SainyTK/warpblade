import { ellipseRing, glow, polygon, px } from "../../../engine/frame";
import { isRisen } from "../../../game/adventure";
import { enemyBox } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { GRAVE_RAMP } from "../colors";

const [, DEEP, GLOW, PALE, CORE] = GRAVE_RAMP;
const TONGUES = 3;
const FLAME = { tall: 9, half: 2.4 } as const;

function drawSoulFire(e: Enemy, t: number): void {
  const [left, top, right, bottom] = enemyBox(e);
  const x = (left + right) / 2;
  const half = (right - left) / 2;
  for (let i = 0; i < TONGUES; i++) {
    const at = x + (i - 1) * half * 0.55;
    const lick = Math.sin(t * 11 + i * 2.4 + e.seed) * 1.6;
    const tall = FLAME.tall * (i === 1 ? 1.25 : 0.8) + lick;
    const foot = top + 3;
    for (const [grow, c] of [
      [1, DEEP],
      [0.6, GLOW],
      [0.3, PALE],
    ] as const) {
      polygon(
        [
          [at - FLAME.half * grow, foot],
          [at + lick * 0.4, foot - tall * grow],
          [at + FLAME.half * grow, foot],
        ],
        c,
      );
    }
    px(at, foot - 1, CORE);
  }
  ellipseRing(x, bottom, half + 3, 1.6, GLOW, 0.7);
  glow(x, (top + bottom) / 2, half * 2 + 12, GLOW, 0.34);
}

export function drawRisen(t: number): void {
  for (const e of game.enemies) {
    if (e.hp > 0 && isRisen(e)) {
      drawSoulFire(e, t);
    }
  }
}
