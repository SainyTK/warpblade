import { enemyBox } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import { boxHit } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";

/** every standing foe whose body lies on a line, with some width to it */
export function foesOnLine(x0: number, y0: number, x1: number, y1: number, half: number): Enemy[] {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / half));
  return game.enemies.filter((e) => {
    if (e.hp <= 0) {
      return false;
    }
    const body = enemyBox(e);
    for (let i = 0; i <= steps; i++) {
      const x = x0 + ((x1 - x0) * i) / steps;
      const y = y0 + ((y1 - y0) * i) / steps;
      if (boxHit([x - half, y - half, x + half, y + half], body)) {
        return true;
      }
    }
    return false;
  });
}
